import { query } from "../lib/db";
import { stringToUuid } from "../lib/idUtils";
import type { Order, OrderItem, Purchase } from "../models/orders";

export interface CreateOrderData {
    userId: string;
    paymentMethod: "mpesa" | "emola";
    items: Array<{
        itemType: "album" | "track" | "video" | "podcast";
        itemId: string;
        unitPrice: number;
        quantity: number;
    }>;
}

export interface UpdateOrderData {
    status?: "pending" | "paid" | "failed" | "cancelled";
    paySuitePaymentId?: string;
    paySuiteReference?: string;
    checkoutUrl?: string;
    expiresAt?: Date;
}

export class OrderRepository {
    async createOrder(data: CreateOrderData): Promise<Order> {
        const { userId, paymentMethod, items } = data;
        const totalAmount = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

        // Convert string IDs to UUID format for database compatibility
        const userIdUuid = stringToUuid(userId);

        const result = await query(
            `INSERT INTO orders (
        user_id, total_amount, currency, status, payment_method
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING *`,
            [userIdUuid, totalAmount, "MZN", "pending", paymentMethod]
        );

        const order = result.rows[0];

        // Create order items
        for (const item of items) {
            const itemIdUuid = stringToUuid(item.itemId);
            await query(
                `INSERT INTO order_items (
          order_id, item_type, item_id, unit_price, quantity
        ) VALUES ($1, $2, $3, $4, $5)`,
                [order.id, item.itemType, itemIdUuid, item.unitPrice, item.quantity]
            );
        }

        return this.mapOrderFromDb(order);
    }

    async getOrderById(id: string): Promise<Order | null> {
        const result = await query("SELECT * FROM orders WHERE id = $1", [id]);
        if (result.rows.length === 0) return null;
        return this.mapOrderFromDb(result.rows[0]);
    }

    async getOrderByPaySuiteReference(reference: string): Promise<Order | null> {
        const result = await query("SELECT * FROM orders WHERE pay_suite_reference = $1", [reference]);
        if (result.rows.length === 0) return null;
        return this.mapOrderFromDb(result.rows[0]);
    }

    async updateOrder(id: string, data: UpdateOrderData): Promise<Order | null> {
        const updates: string[] = [];
        const values: any[] = [];
        let paramCount = 1;

        if (data.status !== undefined) {
            updates.push(`status = $${paramCount}`);
            values.push(data.status);
            paramCount++;
        }

        if (data.paySuitePaymentId !== undefined) {
            updates.push(`pay_suite_payment_id = $${paramCount}`);
            values.push(data.paySuitePaymentId);
            paramCount++;
        }

        if (data.paySuiteReference !== undefined) {
            updates.push(`pay_suite_reference = $${paramCount}`);
            values.push(data.paySuiteReference);
            paramCount++;
        }

        if (data.checkoutUrl !== undefined) {
            updates.push(`checkout_url = $${paramCount}`);
            values.push(data.checkoutUrl);
            paramCount++;
        }

        if (data.expiresAt !== undefined) {
            updates.push(`expires_at = $${paramCount}`);
            values.push(data.expiresAt);
            paramCount++;
        }

        if (updates.length === 0) {
            return this.getOrderById(id);
        }

        updates.push(`updated_at = NOW()`);
        values.push(id);

        const queryStr = `
      UPDATE orders 
      SET ${updates.join(", ")}
      WHERE id = $${paramCount}
      RETURNING *
    `;

        const result = await query(queryStr, values);
        if (result.rows.length === 0) return null;
        return this.mapOrderFromDb(result.rows[0]);
    }

    async getOrderItems(orderId: string): Promise<OrderItem[]> {
        const result = await query(
            "SELECT * FROM order_items WHERE order_id = $1 ORDER BY created_at",
            [orderId]
        );
        return result.rows.map(row => this.mapOrderItemFromDb(row));
    }

    async getUserOrders(userId: string): Promise<Order[]> {
        const userIdUuid = stringToUuid(userId);
        const result = await query(
            "SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC",
            [userIdUuid]
        );
        return result.rows.map(row => this.mapOrderFromDb(row));
    }

    async createPurchase(purchase: Omit<Purchase, "id" | "createdAt">): Promise<Purchase> {
        const licenseKey = crypto.randomUUID();
        const userIdUuid = stringToUuid(purchase.userId);
        const itemIdUuid = stringToUuid(purchase.itemId);

        const result = await query(
            `INSERT INTO purchases (
        user_id, order_id, item_type, item_id, license_key
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING *`,
            [userIdUuid, purchase.orderId, purchase.itemType, itemIdUuid, licenseKey]
        );

        return this.mapPurchaseFromDb(result.rows[0]);
    }

    async getUserPurchases(userId: string): Promise<Purchase[]> {
        const userIdUuid = stringToUuid(userId);
        const result = await query(
            "SELECT * FROM purchases WHERE user_id = $1 ORDER BY created_at DESC",
            [userIdUuid]
        );
        return result.rows.map(row => this.mapPurchaseFromDb(row));
    }

    async hasPurchase(userId: string, itemType: string, itemId: string): Promise<boolean> {
        const userIdUuid = stringToUuid(userId);
        const itemIdUuid = stringToUuid(itemId);
        const result = await query(
            "SELECT 1 FROM purchases WHERE user_id = $1 AND item_type = $2 AND item_id = $3 LIMIT 1",
            [userIdUuid, itemType, itemIdUuid]
        );
        return result.rows.length > 0;
    }

    async incrementDownloadCount(purchaseId: string): Promise<void> {
        await query(
            "UPDATE purchases SET download_count = download_count + 1, updated_at = NOW() WHERE id = $1",
            [purchaseId]
        );
    }

    async getPurchaseByLicenseKey(licenseKey: string): Promise<Purchase | null> {
        const result = await query("SELECT * FROM purchases WHERE license_key = $1", [licenseKey]);
        if (result.rows.length === 0) return null;
        return this.mapPurchaseFromDb(result.rows[0]);
    }

    private mapOrderFromDb(row: any): Order {
        return {
            id: row.id,
            userId: row.user_id,
            totalAmount: parseFloat(row.total_amount),
            currency: row.currency,
            status: row.status,
            paymentMethod: row.payment_method,
            paySuiteReference: row.pay_suite_reference,
            paySuitePaymentId: row.pay_suite_payment_id,
            createdAt: new Date(row.created_at),
        };
    }

    private mapOrderItemFromDb(row: any): OrderItem {
        return {
            id: row.id,
            orderId: row.order_id,
            itemType: row.item_type,
            itemId: row.item_id,
            unitPrice: parseFloat(row.unit_price),
            quantity: row.quantity,
        };
    }

    private mapPurchaseFromDb(row: any): Purchase {
        return {
            id: row.id,
            userId: row.user_id,
            orderId: row.order_id,
            itemType: row.item_type,
            itemId: row.item_id,
            licenseKey: row.license_key,
            downloadCount: row.download_count,
            expiresAt: row.expires_at ? new Date(row.expires_at) : undefined,
            createdAt: new Date(row.created_at),
        };
    }
}

export const orderRepository = new OrderRepository();