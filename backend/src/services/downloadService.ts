import { orderRepository } from "../repositories/orderRepository";
import crypto from "crypto";

export interface DownloadToken {
    token: string;
    purchaseId: string;
    itemType: string;
    itemId: string;
    expiresAt: Date;
    downloadUrl: string;
}

export class DownloadService {
    private tokenExpiryHours = 24; // Download tokens expire after 24 hours

    async generateDownloadToken(
        userId: string,
        itemType: string,
        itemId: string
    ): Promise<DownloadToken | null> {
        // Check if user has purchased this item
        const hasPurchase = await orderRepository.hasPurchase(userId, itemType, itemId);
        if (!hasPurchase) {
            return null;
        }

        // Get the purchase record
        const purchases = await orderRepository.getUserPurchases(userId);
        const purchase = purchases.find(
            (p) => p.itemType === itemType && p.itemId === itemId
        );

        if (!purchase) {
            return null;
        }

        // Generate download token
        const token = crypto.randomBytes(32).toString("hex");
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + this.tokenExpiryHours);

        // In a real implementation, you would store this token in a database
        // For now, we'll just return it
        const downloadUrl = `http://localhost:4000/api/download/${token}`;

        return {
            token,
            purchaseId: purchase.id,
            itemType,
            itemId,
            expiresAt,
            downloadUrl,
        };
    }

    async validateDownloadToken(token: string): Promise<{
        valid: boolean;
        purchaseId?: string;
        itemType?: string;
        itemId?: string;
        error?: string;
    }> {
        // In a real implementation, you would:
        // 1. Look up the token in a database
        // 2. Check if it's expired
        // 3. Check if it's been used too many times
        // 4. Return the associated purchase info

        // For now, we'll simulate token validation
        // In production, you should store tokens in a database with expiry and usage limits
        try {
            // Parse token (in real implementation, this would be a database lookup)
            // For demo purposes, we'll assume the token contains purchase info in a specific format
            const decoded = Buffer.from(token, "hex");

            // This is a simplified validation - in production, use a proper token system
            // with database storage and validation
            if (decoded.length !== 32) {
                return { valid: false, error: "Invalid token format" };
            }

            // Simulate token expiry check
            // In production, check against stored expiry time
            const tokenAge = 0; // Would be calculated from stored data
            if (tokenAge > this.tokenExpiryHours * 60 * 60 * 1000) {
                return { valid: false, error: "Token expired" };
            }

            // For demo, we'll extract purchase ID from first part of token
            const purchaseId = `purchase-${token.substring(0, 8)}`;

            return {
                valid: true,
                purchaseId,
                itemType: "album", // Would be looked up from database
                itemId: "demo-item-id", // Would be looked up from database
            };
        } catch (error) {
            return { valid: false, error: "Token validation failed" };
        }
    }

    async recordDownload(purchaseId: string): Promise<void> {
        await orderRepository.incrementDownloadCount(purchaseId);
    }

    async getDownloadStats(userId: string): Promise<{
        totalDownloads: number;
        downloadsByItem: Record<string, number>;
    }> {
        const purchases = await orderRepository.getUserPurchases(userId);

        const totalDownloads = purchases.reduce(
            (sum, purchase) => sum + (purchase.downloadCount || 0),
            0
        );

        const downloadsByItem: Record<string, number> = {};
        purchases.forEach((purchase) => {
            const key = `${purchase.itemType}:${purchase.itemId}`;
            downloadsByItem[key] = purchase.downloadCount || 0;
        });

        return { totalDownloads, downloadsByItem };
    }

    async canDownload(userId: string, itemType: string, itemId: string): Promise<{
        allowed: boolean;
        reason?: string;
        purchase?: any;
    }> {
        const hasPurchase = await orderRepository.hasPurchase(userId, itemType, itemId);

        if (!hasPurchase) {
            return { allowed: false, reason: "Item not purchased" };
        }

        const purchases = await orderRepository.getUserPurchases(userId);
        const purchase = purchases.find(
            (p) => p.itemType === itemType && p.itemId === itemId
        );

        if (!purchase) {
            return { allowed: false, reason: "Purchase record not found" };
        }

        // Check if download has expired
        if (purchase.expiresAt && new Date() > purchase.expiresAt) {
            return { allowed: false, reason: "Download license expired", purchase };
        }

        // Check download limits (if any)
        const maxDownloads = 10; // Example limit
        if (purchase.downloadCount && purchase.downloadCount >= maxDownloads) {
            return { allowed: false, reason: "Download limit reached", purchase };
        }

        return { allowed: true, purchase };
    }
}

export const downloadService = new DownloadService();