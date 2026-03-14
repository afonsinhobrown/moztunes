import { paySuiteService, type PaySuitePaymentRequest } from "./paySuiteService";
import { orderRepository, type CreateOrderData } from "../repositories/orderRepository";

export interface CreatePaymentRequest {
    userId: string;
    paymentMethod: "mpesa" | "emola";
    items: Array<{
        itemType: "album" | "track" | "video" | "podcast";
        itemId: string;
        unitPrice: number;
        quantity: number;
    }>;
}

export interface CreatePaymentResponse {
    orderId: string;
    checkoutUrl: string;
    paySuiteReference: string;
    expiresAt: Date;
    paymentInstructions: string;
}

export class PaymentService {
    async createPayment(request: CreatePaymentRequest): Promise<CreatePaymentResponse> {
        // 1. Create order in database
        const order = await orderRepository.createOrder(request);

        // 2. Generate Pay Suite reference
        const paySuiteReference = paySuiteService.generateOrderReference(order.id);

        // 3. Prepare Pay Suite payment request
        const paySuiteRequest: PaySuitePaymentRequest = {
            amount: order.totalAmount,
            reference: paySuiteReference,
            description: `MozTunes purchase - ${request.items.length} item(s)`,
            method: request.paymentMethod,
            return_url: process.env.PAY_SUITE_RETURN_URL || "http://localhost:5173/payment/success",
            callback_url: process.env.PAY_SUITE_CALLBACK_URL || "http://localhost:4000/api/payments/paysuite/webhook",
            metadata: {
                orderId: order.id,
                userId: request.userId,
                items: request.items,
            },
        };

        // 4. Call Pay Suite API
        const paySuiteResponse = await paySuiteService.createPayment(paySuiteRequest);

        // 5. Update order with Pay Suite details
        const expiresAt = new Date(paySuiteResponse.data.expires_at);
        await orderRepository.updateOrder(order.id, {
            paySuitePaymentId: paySuiteResponse.data.id,
            paySuiteReference: paySuiteResponse.data.reference,
            checkoutUrl: paySuiteResponse.data.checkout_url,
            expiresAt,
        });

        // 6. Return payment response
        return {
            orderId: order.id,
            checkoutUrl: paySuiteResponse.data.checkout_url,
            paySuiteReference: paySuiteResponse.data.reference,
            expiresAt,
            paymentInstructions: paySuiteService.getPaymentInstructions(request.paymentMethod),
        };
    }

    async handleWebhookEvent(payload: any, signature: string): Promise<boolean> {
        // 1. Verify webhook signature
        if (!paySuiteService.verifyWebhookSignature(payload, signature)) {
            throw new Error("Invalid webhook signature");
        }

        // 2. Parse webhook payload
        const webhook = paySuiteService.parseWebhookPayload(payload);
        const { event, data } = webhook;

        // 3. Find order by Pay Suite reference
        const order = await orderRepository.getOrderByPaySuiteReference(data.reference);
        if (!order) {
            throw new Error(`Order not found for reference: ${data.reference}`);
        }

        // 4. Handle different events
        switch (event) {
            case "payment.success":
                await this.handlePaymentSuccess(order.id, data);
                break;

            case "payment.failed":
                await orderRepository.updateOrder(order.id, { status: "failed" });
                break;

            case "payment.cancelled":
                await orderRepository.updateOrder(order.id, { status: "cancelled" });
                break;

            default:
                console.warn(`Unhandled webhook event: ${event}`);
                return false;
        }

        return true;
    }

    private async handlePaymentSuccess(orderId: string, data: any): Promise<void> {
        // 1. Update order status
        await orderRepository.updateOrder(orderId, { status: "paid" });

        // 2. Get order items
        const orderItems = await orderRepository.getOrderItems(orderId);

        // 3. Create purchase records for each item
        const order = await orderRepository.getOrderById(orderId);
        if (!order) return;

        for (const item of orderItems) {
            // Check if purchase already exists
            const hasPurchase = await orderRepository.hasPurchase(
                order.userId,
                item.itemType,
                item.itemId
            );

            if (!hasPurchase) {
                // Create purchase record
                await orderRepository.createPurchase({
                    userId: order.userId,
                    orderId: order.id,
                    itemType: item.itemType,
                    itemId: item.itemId,
                });
            }
        }
    }

    async getUserPurchases(userId: string) {
        return orderRepository.getUserPurchases(userId);
    }

    async hasPurchase(userId: string, itemType: string, itemId: string): Promise<boolean> {
        return orderRepository.hasPurchase(userId, itemType, itemId);
    }

    async getOrderDetails(orderId: string) {
        const order = await orderRepository.getOrderById(orderId);
        if (!order) return null;

        const items = await orderRepository.getOrderItems(orderId);
        return { order, items };
    }
}

export const paymentService = new PaymentService();