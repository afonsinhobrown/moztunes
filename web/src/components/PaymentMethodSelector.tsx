import { useState } from "react";

export type PaymentMethod = "mpesa" | "emola";

interface PaymentMethodSelectorProps {
    selectedMethod: PaymentMethod | null;
    onSelectMethod: (method: PaymentMethod) => void;
    price: number;
    currency?: string;
}

export function PaymentMethodSelector({
    selectedMethod,
    onSelectMethod,
    price,
    currency = "MZN",
}: PaymentMethodSelectorProps) {
    const paymentMethods: Array<{
        id: PaymentMethod;
        name: string;
        icon: string;
        description: string;
        instructions: string[];
    }> = [
            {
                id: "mpesa",
                name: "M-Pesa",
                icon: "📱",
                description: "Pagamento via M-Pesa Moçambique",
                instructions: [
                    "Abra a aplicação M-Pesa",
                    "Selecione 'Pagamentos' ou 'Pagar'",
                    "Escaneie o QR Code ou insira os dados",
                    "Confirme o pagamento",
                ],
            },
            {
                id: "emola",
                name: "E-Mola",
                icon: "💳",
                description: "Pagamento via E-Mola",
                instructions: [
                    "Abra a aplicação E-Mola",
                    "Selecione 'Pagar'",
                    "Escaneie o QR Code fornecido",
                    "Confirme o pagamento",
                ],
            },
        ];

    return (
        <div className="payment-method-selector">
            <div className="payment-header">
                <h3 className="payment-title">Selecione o método de pagamento</h3>
                <div className="payment-total">
                    Total: <span className="payment-amount">{price.toFixed(2)} {currency}</span>
                </div>
            </div>

            <div className="payment-methods-grid">
                {paymentMethods.map((method) => (
                    <div
                        key={method.id}
                        className={`payment-method-card ${selectedMethod === method.id ? "selected" : ""
                            }`}
                        onClick={() => onSelectMethod(method.id)}
                    >
                        <div className="payment-method-icon">{method.icon}</div>
                        <div className="payment-method-content">
                            <h4 className="payment-method-name">{method.name}</h4>
                            <p className="payment-method-desc">{method.description}</p>
                            {selectedMethod === method.id && (
                                <div className="payment-instructions">
                                    <h5>Instruções:</h5>
                                    <ol>
                                        {method.instructions.map((instruction, idx) => (
                                            <li key={idx}>{instruction}</li>
                                        ))}
                                    </ol>
                                </div>
                            )}
                        </div>
                        <div className="payment-method-radio">
                            <div className={`radio-circle ${selectedMethod === method.id ? "checked" : ""}`}>
                                {selectedMethod === method.id && <div className="radio-dot" />}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {selectedMethod && (
                <div className="payment-selection-info">
                    <p>
                        Selecionado: <strong>{paymentMethods.find(m => m.id === selectedMethod)?.name}</strong>
                    </p>
                    <p className="payment-note">
                        Será redirecionado para a página de pagamento seguro após confirmar a compra.
                    </p>
                </div>
            )}
        </div>
    );
}