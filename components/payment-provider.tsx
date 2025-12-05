"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { loadTossPayments } from "@tosspayments/tosspayments-sdk";

interface PaymentRecord {
  orderId: string;
  plan: string;
  amount: number;
  approvedAt: string;
  expiresAt: string | null;
  refundedAt?: string;
}

interface PaymentData {
  isPremium: boolean;
  email: string;
  plan: string;
  purchasedAt: string;
  expiresAt: string | null;
  currentOrderId?: string;
  paymentHistory: PaymentRecord[];
}

interface PaymentContextType {
  paymentData: PaymentData | null;
  isPremium: boolean;
  startPayment: (planId: string) => Promise<void>;
  restorePayment: (email: string) => Promise<boolean>;
  confirmPayment: (paymentKey: string, orderId: string, amount: number, plan: string) => Promise<boolean>;
  updateEmail: (orderId: string, email: string) => Promise<boolean>;
  pendingOrderId: string | null;
}

const PaymentContext = createContext<PaymentContextType | undefined>(undefined);

const STORAGE_KEY = "template_premium";
const PENDING_ORDER_KEY = "template_pending_order";

const plans: Record<string, { name: string; price: number }> = {
  test: { name: "테스트 상품", price: 100 },
};

function generateOrderId() {
  return `ORDER_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 8)}`.toUpperCase();
}

export function PaymentProvider({ children }: { children: ReactNode }) {
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // localStorage에서 초기값 로드 (hydration 문제 방지)
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setPaymentData(JSON.parse(stored));
    }
    const pending = localStorage.getItem(PENDING_ORDER_KEY);
    if (pending) {
      setPendingOrderId(pending);
    }
    setMounted(true);
  }, []);

  // paymentData 변경 시 localStorage 동기화
  useEffect(() => {
    if (!mounted) return;
    if (paymentData) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(paymentData));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [paymentData, mounted]);

  // pendingOrderId 변경 시 localStorage 동기화
  useEffect(() => {
    if (!mounted) return;
    if (pendingOrderId) {
      localStorage.setItem(PENDING_ORDER_KEY, pendingOrderId);
    } else {
      localStorage.removeItem(PENDING_ORDER_KEY);
    }
  }, [pendingOrderId, mounted]);

  const startPayment = async (planId: string) => {
    const plan = plans[planId];
    if (!plan) {
      alert("플랜을 찾을 수 없습니다.");
      return;
    }

    const clientKey = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY;
    if (!clientKey) {
      alert("결제 설정이 필요합니다.");
      return;
    }

    const tossPayments = await loadTossPayments(clientKey);
    const payment = tossPayments.payment({ customerKey: `customer_${Date.now()}` });
    const orderId = generateOrderId();

    await payment.requestPayment({
      method: "CARD",
      amount: { currency: "KRW", value: plan.price },
      orderId,
      orderName: plan.name,
      successUrl: `${window.location.origin}/checkout/success?orderId=${orderId}&amount=${plan.price}&plan=${planId}`,
      failUrl: `${window.location.origin}/checkout/fail`,
    });
  };

  const restorePayment = async (email: string): Promise<boolean> => {
    const response = await fetch(`/api/payments/check?email=${encodeURIComponent(email)}`);
    const data = await response.json();

    if (data.isPaid && data.isValid && data.payments?.length > 0) {
      const latestPayment = data.payments[0];
      const restored: PaymentData = {
        isPremium: true,
        email,
        plan: latestPayment.plan,
        purchasedAt: latestPayment.approvedAt,
        expiresAt: latestPayment.expiresAt,
        currentOrderId: latestPayment.orderId,
        paymentHistory: data.payments,
      };
      setPaymentData(restored);
      return true;
    }
    return false;
  };

  const confirmPayment = async (
    paymentKey: string,
    orderId: string,
    amount: number,
    plan: string
  ): Promise<boolean> => {
    const response = await fetch("/api/payments/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentKey, orderId, amount, plan }),
    });

    if (!response.ok) return false;

    // 결제 완료 후 orderId 저장 (이메일 입력 대기)
    setPendingOrderId(orderId);
    return true;
  };

  const updateEmail = async (orderId: string, email: string): Promise<boolean> => {
    const response = await fetch("/api/payments/update-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, email }),
    });

    if (!response.ok) return false;

    const data = await response.json();
    const newPaymentData: PaymentData = {
      isPremium: true,
      email,
      plan: data.payment.plan,
      purchasedAt: data.payment.approvedAt,
      expiresAt: data.payment.expiresAt,
      currentOrderId: orderId,
      paymentHistory: data.allPayments,
    };
    setPaymentData(newPaymentData);
    setPendingOrderId(null);
    return true;
  };

  return (
    <PaymentContext.Provider
      value={{
        paymentData,
        isPremium: paymentData?.isPremium ?? false,
        startPayment,
        restorePayment,
        confirmPayment,
        updateEmail,
        pendingOrderId,
      }}
    >
      {children}
    </PaymentContext.Provider>
  );
}

export function usePayment() {
  const context = useContext(PaymentContext);
  if (!context) {
    throw new Error("usePayment must be used within PaymentProvider");
  }
  return context;
}
