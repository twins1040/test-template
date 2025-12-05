import { NextRequest, NextResponse } from "next/server";
import { getPaymentsByEmail } from "@/lib/redis";

export async function GET(request: NextRequest) {
  const email = request.nextUrl.searchParams.get("email");

  if (!email) {
    return NextResponse.json({ message: "이메일 필요" }, { status: 400 });
  }

  const payments = await getPaymentsByEmail(email);

  if (payments.length === 0) {
    return NextResponse.json({ isPaid: false, isValid: false, payments: [] });
  }

  const validPayments = payments.filter((p) => !p.refundedAt);

  return NextResponse.json({
    isPaid: true,
    isValid: validPayments.length > 0,
    payments: payments.map((p) => ({
      orderId: p.orderId,
      plan: p.plan,
      amount: p.amount,
      approvedAt: p.approvedAt,
      expiresAt: p.expiresAt,
      refundedAt: p.refundedAt,
    })),
  });
}
