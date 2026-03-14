import { Router } from "express";
import { downloadService } from "../services/downloadService";
import { requireAuth } from "../lib/jwt";
import { z } from "zod";

export const downloadRouter = Router();

const generateTokenSchema = z.object({
    itemType: z.enum(["album", "track", "video", "podcast"]),
    itemId: z.string().min(1),
});

// Generate download token for purchased item
downloadRouter.post("/token", requireAuth, async (req, res) => {
    const parsed = generateTokenSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.format() });
    }

    const userId = req.user?.sub;
    if (!userId) {
        return res.status(401).json({ error: "Usuário não autenticado" });
    }

    const { itemType, itemId } = parsed.data;

    try {
        // Check if user can download this item
        const canDownload = await downloadService.canDownload(userId, itemType, itemId);

        if (!canDownload.allowed) {
            return res.status(403).json({
                error: "Download não autorizado",
                reason: canDownload.reason,
            });
        }

        // Generate download token
        const token = await downloadService.generateDownloadToken(userId, itemType, itemId);

        if (!token) {
            return res.status(404).json({ error: "Item não encontrado ou não comprado" });
        }

        return res.json({
            success: true,
            data: {
                token: token.token,
                downloadUrl: token.downloadUrl,
                expiresAt: token.expiresAt.toISOString(),
                itemType,
                itemId,
            },
        });
    } catch (error) {
        console.error("Error generating download token:", error);
        return res.status(500).json({ error: "Erro ao gerar token de download" });
    }
});

// Download file using token (public endpoint)
downloadRouter.get("/:token", async (req, res) => {
    const { token } = req.params;

    try {
        // Validate token
        const validation = await downloadService.validateDownloadToken(token);

        if (!validation.valid) {
            return res.status(401).json({
                error: "Token inválido ou expirado",
                details: validation.error,
            });
        }

        // Record the download
        if (validation.purchaseId) {
            await downloadService.recordDownload(validation.purchaseId);
        }

        // In a real implementation, you would:
        // 1. Get the actual file path from storage
        // 2. Stream the file to the response
        // 3. Set appropriate headers for download

        // For now, return a mock response with download info
        return res.json({
            success: true,
            data: {
                message: "Download autorizado",
                itemType: validation.itemType,
                itemId: validation.itemId,
                downloadUrl: `https://storage.moztunes.com/${validation.itemType}s/${validation.itemId}.zip`,
                // In production, you would use res.download() or res.sendFile()
            },
        });
    } catch (error) {
        console.error("Error processing download:", error);
        return res.status(500).json({ error: "Erro ao processar download" });
    }
});

// Get user download stats
downloadRouter.get("/stats", requireAuth, async (req, res) => {
    const userId = req.user?.sub;
    if (!userId) {
        return res.status(401).json({ error: "Usuário não autenticado" });
    }

    try {
        const stats = await downloadService.getDownloadStats(userId);
        return res.json({ success: true, data: stats });
    } catch (error) {
        console.error("Error fetching download stats:", error);
        return res.status(500).json({ error: "Erro ao buscar estatísticas de download" });
    }
});

// Check download permission
downloadRouter.post("/check", requireAuth, async (req, res) => {
    const parsed = generateTokenSchema.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.format() });
    }

    const userId = req.user?.sub;
    if (!userId) {
        return res.status(401).json({ error: "Usuário não autenticado" });
    }

    const { itemType, itemId } = parsed.data;

    try {
        const canDownload = await downloadService.canDownload(userId, itemType, itemId);

        return res.json({
            success: true,
            data: {
                allowed: canDownload.allowed,
                reason: canDownload.reason,
                purchase: canDownload.purchase,
            },
        });
    } catch (error) {
        console.error("Error checking download permission:", error);
        return res.status(500).json({ error: "Erro ao verificar permissão de download" });
    }
});