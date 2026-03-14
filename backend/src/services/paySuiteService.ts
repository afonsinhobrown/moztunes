import axios from "axios";
import crypto from "crypto";

export interface PaySuitePaymentRequest {
    amount: number;
    reference: string;
    description: string;
    method: "mpesa" | "emola";
    return_url: string;
    callback_url: string;
    metadata?: Record<string, any>;
}

export interface PaySuitePaymentResponse {
    status: "success" | "error";
    data: {
        id: string;
        reference: string;
        checkout_url: string;
        expires_at: string;
    };
}

export interface PaySuiteWebhookPayload {
    event: string;
    data: {
        id: string;
        reference: string;
        amount: number;
        currency: string;
        status: "success" | "failed" | "cancelled";
        method: string;
        metadata?: Record<string, any>;
    };
}

export class PaySuiteService {
    private apiUrl: string;
    private apiToken: string;
    private webhookSecret: string;

    constructor() {
        this.apiUrl = process.env.PAY_SUITE_API_URL || "http://localhost:8000/api/v1";
        this.apiToken = process.env.PAY_SUITE_API_TOKEN || "";
        this.webhookSecret = process.env.PAY_SUITE_WEBHOOK_SECRET || "";
    }

    async createPayment(paymentRequest: PaySuitePaymentRequest): Promise<PaySuitePaymentResponse> {
        if (!this.apiToken) {
            throw new Error("PaySuite API token not configured");
        }

        try {
            const response = await axios.post(
                `${this.apiUrl}/payments`,
                paymentRequest,
                {
                    headers: {
                        Authorization: `Bearer ${this.apiToken}`,
                        "Content-Type": "application/json",
                        Accept: "application/json",
                    },
                    timeout: 10000, // 10 second timeout
                }
            );

            const data = response.data;

            if (data.status !== "success") {
                throw new Error(`PaySuite API error: ${data.message || "Unknown error"}`);
            }

            return data;
        } catch (error: any) {
            console.error("PaySuite API error:", error.response?.data || error.message);

            if (error.response?.status === 401) {
                throw new Error("Invalid PaySuite API token");
            } else if (error.response?.status === 400) {
                throw new Error(`Invalid payment request: ${error.response.data?.message || "Bad request"}`);
            } else if (error.code === "ECONNREFUSED") {
                throw new Error("PaySuite API is unreachable");
            } else if (error.code === "ETIMEDOUT") {
                throw new Error("PaySuite API request timed out");
            }

            throw new Error(`PaySuite service error: ${error.message}`);
        }
    }

    verifyWebhookSignature(payload: any, signature: string): boolean {
        if (!this.webhookSecret) {
            console.warn("Webhook secret not configured, skipping signature verification");
            return true;
        }

        const payloadString = typeof payload === "string" ? payload : JSON.stringify(payload);
        const calculatedSignature = crypto
            .createHmac("sha256", this.webhookSecret)
            .update(payloadString)
            .digest("hex");

        return crypto.timingSafeEqual(
            Buffer.from(signature),
            Buffer.from(calculatedSignature)
        );
    }

    parseWebhookPayload(payload: any): PaySuiteWebhookPayload {
        const event = payload.event;
        const data = payload.data;

        if (!event || !data || !data.reference) {
            throw new Error("Invalid webhook payload: missing required fields");
        }

        return {
            event,
            data: {
                id: data.id,
                reference: data.reference,
                amount: data.amount,
                currency: data.currency || "MZN",
                status: data.status,
                method: data.method,
                metadata: data.metadata,
            },
        };
    }

    generateOrderReference(orderId: string): string {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substring(2, 8);
        return `MOZTUNES-${orderId}-${timestamp}-${random}`.toUpperCase();
    }

    getPaymentMethodDisplayName(method: string): string {
        switch (method) {
            case "mpesa":
                return "M-Pesa";
            case "emola":
                return "E-Mola";
            default:
                return method;
        }
    }

    getPaymentInstructions(method: string): string {
        switch (method) {
            case "mpesa":
                return "1. Abra a aplicação M-Pesa\n2. Selecione 'Pagamentos'\n3. Escolha 'Pagar com QR Code' ou insira o número fornecido\n4. Confirme o pagamento";
            case "emola":
                return "1. Abra a aplicação E-Mola\n2. Selecione 'Pagar'\n3. Escaneie o QR Code ou insira os dados fornecidos\n4. Confirme o pagamento";
            default:
                return "Siga as instruções na página de pagamento";
        }
    }
}

// Singleton instance
export const paySuiteService = new PaySuiteService();