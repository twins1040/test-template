import { NextRequest, NextResponse } from "next/server";
import { updatePaymentEmail, getPaymentsByEmail } from "@/lib/redis";

export async function POST(request: NextRequest) {
  const { orderId, email } = await request.json();

  if (!orderId || !email) {
    return NextResponse.json({ message: "orderId와 email 필요" }, { status: 400 });
  }

  const updatedPayment = await updatePaymentEmail(orderId, email);

  if (!updatedPayment) {
    return NextResponse.json({ message: "결제 정보를 찾을 수 없습니다" }, { status: 404 });
  }

  const allPayments = await getPaymentsByEmail(email);

  return NextResponse.json({
    success: true,
    payment: {
      orderId: updatedPayment.orderId,
      email: updatedPayment.email,
      plan: updatedPayment.plan,
      amount: updatedPayment.amount,
      approvedAt: updatedPayment.approvedAt,
      expiresAt: updatedPayment.expiresAt,
    },
    allPayments: allPayments.map((p) => ({
      orderId: p.orderId,
      plan: p.plan,
      amount: p.amount,
      approvedAt: p.approvedAt,
      expiresAt: p.expiresAt,
      refundedAt: p.refundedAt,
    })),
  });
}
