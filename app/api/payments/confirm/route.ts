import { NextRequest, NextResponse } from "next/server";
import { savePayment, getPaymentByOrderId } from "@/lib/redis";

export async function POST(request: NextRequest) {
  const { paymentKey, orderId, amount, plan } = await request.json();

  if (!paymentKey || !orderId || !amount || !plan) {
    return NextResponse.json({ message: "필수 파라미터 누락" }, { status: 400 });
  }

  // 이미 결제 완료된 경우 바로 성공 반환
  const existingPayment = await getPaymentByOrderId(orderId);
  if (existingPayment) {
    return NextResponse.json({
      success: true,
      orderId: existingPayment.orderId,
      amount: existingPayment.amount,
      plan: existingPayment.plan,
    });
  }

  const secretKey = process.env.TOSS_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json({ message: "결제 설정 오류" }, { status: 500 });
  }

  const authHeader = `Basic ${Buffer.from(`${secretKey}:`).toString("base64")}`;

  const tossResponse = await fetch("https://api.tosspayments.com/v1/payments/confirm", {
    method: "POST",
    headers: {
      Authorization: authHeader,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ paymentKey, orderId, amount }),
  });

  const tossData = await tossResponse.json();

  if (!tossResponse.ok) {
    return NextResponse.json(
      { message: tossData.message || "결제 승인 실패" },
      { status: tossResponse.status }
    );
  }

  const approvedAt = tossData.approvedAt || new Date().toISOString();

  await savePayment({
    email: null,
    orderId,
    paymentKey,
    amount,
    plan,
    approvedAt,
    expiresAt: null,
  });

  return NextResponse.json({ success: true, orderId, amount, plan });
}
