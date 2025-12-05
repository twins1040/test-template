import { Redis } from "@upstash/redis";

export const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
});

export interface PaymentData {
  email: string | null;
  orderId: string;
  paymentKey: string;
  amount: number;
  plan: string;
  approvedAt: string;
  expiresAt: string | null;
  refundedAt?: string;
}

export async function getPaymentByOrderId(orderId: string): Promise<PaymentData | null> {
  return redis.get<PaymentData>(`payment:order:${orderId}`);
}

export async function getPaymentsByEmail(email: string): Promise<PaymentData[]> {
  const orderIds = await redis.smembers(`payment:${email}:orders`);
  if (!orderIds || orderIds.length === 0) return [];

  const payments = await Promise.all(
    orderIds.map((orderId) => redis.get<PaymentData>(`payment:order:${orderId}`))
  );
  return payments
    .filter((p): p is PaymentData => p !== null)
    .sort((a, b) => new Date(b.approvedAt).getTime() - new Date(a.approvedAt).getTime());
}

export async function savePayment(data: PaymentData): Promise<void> {
  await redis.set(`payment:order:${data.orderId}`, data);
  if (data.email) {
    await redis.sadd(`payment:${data.email}:orders`, data.orderId);
  }
}

export async function updatePaymentEmail(orderId: string, email: string): Promise<PaymentData | null> {
  const payment = await getPaymentByOrderId(orderId);
  if (!payment) return null;

  const updatedPayment: PaymentData = {
    ...payment,
    email,
  };

  await redis.set(`payment:order:${orderId}`, updatedPayment);
  await redis.sadd(`payment:${email}:orders`, orderId);

  return updatedPayment;
}
