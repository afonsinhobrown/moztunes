export type OrderStatus = "pending" | "paid" | "failed" | "cancelled";

export type PaymentMethod = "mpesa" | "emola";

export type PurchasableItemType = "album" | "track" | "video" | "podcast";

export interface OrderItem {
  id: string;
  orderId: string;
  itemType: PurchasableItemType;
  itemId: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  totalAmount: number;
  currency: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paySuiteReference?: string;
  paySuitePaymentId?: string;
  createdAt: Date;
}

export interface Purchase {
  id: string;
  userId: string;
  itemType: PurchasableItemType;
  itemId: string;
  orderId: string;
  licenseKey?: string;
  downloadCount?: number;
  expiresAt?: Date;
  createdAt: Date;
}

