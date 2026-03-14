import { Router } from "express";
import { z } from "zod";
import { paymentService } from "../services/paymentService";
import { requireAuth } from "../lib/jwt";

export const ordersRouter = Router();

const createOrderSchema = z.object({
  paymentMethod: z.enum(["mpesa", "emola"]),
  items: z
    .array(
      z.object({
        itemType: z.enum(["album", "track", "video", "podcast"]),
        itemId: z.string().min(1),
        unitPrice: z.number().positive(),
        quantity: z.number().int().positive().default(1),
      })
    )
    .min(1),
});

// Create new order and payment
ordersRouter.post("/", requireAuth, async (req, res) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.format() });
  }

  const userId = req.user?.sub;
  if (!userId) {
    return res.status(401).json({ error: "Usuário não autenticado" });
  }

  const { paymentMethod, items } = parsed.data;

  try {
    const paymentResponse = await paymentService.createPayment({
      userId,
      paymentMethod,
      items,
    });

    return res.status(201).json({
      success: true,
      data: paymentResponse,
    });
  } catch (error: any) {
    console.error("Error creating payment:", error);

    if (error.message.includes("PaySuite API token")) {
      return res.status(500).json({ error: "PaySuite API token não configurado" });
    } else if (error.message.includes("unreachable") || error.message.includes("timed out")) {
      return res.status(502).json({ error: "Serviço de pagamento indisponível" });
    } else if (error.message.includes("Invalid payment request")) {
      return res.status(400).json({ error: "Pedido de pagamento inválido" });
    }

    return res.status(500).json({ error: "Erro ao processar pagamento" });
  }
});

// Get user orders
ordersRouter.get("/me", requireAuth, async (req, res) => {
  const userId = req.user?.sub;
  if (!userId) {
    return res.status(401).json({ error: "Usuário não autenticado" });
  }

  try {
    const orders = await paymentService.getUserPurchases(userId);
    return res.json({ success: true, data: orders });
  } catch (error) {
    console.error("Error fetching user orders:", error);
    return res.status(500).json({ error: "Erro ao buscar pedidos" });
  }
});

// Get order details
ordersRouter.get("/:orderId", requireAuth, async (req, res) => {
  const userId = req.user?.sub;
  const { orderId } = req.params;

  if (!userId) {
    return res.status(401).json({ error: "Usuário não autenticado" });
  }

  try {
    const orderDetails = await paymentService.getOrderDetails(orderId);

    if (!orderDetails) {
      return res.status(404).json({ error: "Pedido não encontrado" });
    }

    // Check if order belongs to user
    if (orderDetails.order.userId !== userId) {
      return res.status(403).json({ error: "Acesso negado" });
    }

    return res.json({ success: true, data: orderDetails });
  } catch (error) {
    console.error("Error fetching order details:", error);
    return res.status(500).json({ error: "Erro ao buscar detalhes do pedido" });
  }
});

// Pay Suite webhook handler
ordersRouter.post("/paysuite/webhook", async (req, res) => {
  const signature = req.header("X-Webhook-Signature") || req.header("x-webhook-signature");

  if (!signature) {
    return res.status(401).json({ error: "Assinatura ausente" });
  }

  try {
    const success = await paymentService.handleWebhookEvent(req.body, signature);

    if (success) {
      return res.status(200).json({ received: true });
    } else {
      return res.status(400).json({ error: "Evento não processado" });
    }
  } catch (error: any) {
    console.error("Error processing webhook:", error);

    if (error.message.includes("Invalid webhook signature")) {
      return res.status(401).json({ error: "Assinatura inválida" });
    } else if (error.message.includes("Order not found")) {
      return res.status(404).json({ error: "Pedido não encontrado" });
    }

    return res.status(500).json({ error: "Erro ao processar webhook" });
  }
});

// Check if user has purchased an item
ordersRouter.get("/has-purchase/:itemType/:itemId", requireAuth, async (req, res) => {
  const userId = req.user?.sub;
  const { itemType, itemId } = req.params;

  if (!userId) {
    return res.status(401).json({ error: "Usuário não autenticado" });
  }

  try {
    const hasPurchase = await paymentService.hasPurchase(userId, itemType, itemId);
    return res.json({ success: true, data: { hasPurchase } });
  } catch (error) {
    console.error("Error checking purchase:", error);
    return res.status(500).json({ error: "Erro ao verificar compra" });
  }
});
