"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, Suspense, useRef } from "react";
import { usePayment } from "@/components/payment-provider";

function SuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { confirmPayment, updateEmail } = usePayment();
  const [status, setStatus] = useState<"loading" | "email_input" | "submitting" | "error">("loading");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const confirmedRef = useRef(false);

  const paymentKey = searchParams.get("paymentKey");
  const orderId = searchParams.get("orderId");
  const amount = searchParams.get("amount");
  const plan = searchParams.get("plan") || "test";

  useEffect(() => {
    if (!paymentKey || !orderId || !amount) {
      router.push("/");
      return;
    }

    if (confirmedRef.current) return;
    confirmedRef.current = true;

    confirmPayment(paymentKey, orderId, parseInt(amount), plan).then((success) => {
      setStatus(success ? "email_input" : "error");
    });
  }, [paymentKey, orderId, amount, plan, confirmPayment, router]);

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleSubmitEmail = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      setEmailError("올바른 이메일 형식을 입력해주세요.");
      return;
    }

    if (!orderId) return;

    setEmailError("");
    setStatus("submitting");

    const success = await updateEmail(orderId, email);
    if (success) {
      router.push("/");
    } else {
      setEmailError("이메일 등록에 실패했습니다. 다시 시도해주세요.");
      setStatus("email_input");
    }
  };

  if (status === "loading") {
    return <div className="p-8 text-center">결제 승인 중...</div>;
  }

  if (status === "error") {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500 mb-4">결제 승인 실패</p>
        <button onClick={() => router.push("/")} className="text-blue-500 underline">
          홈으로
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-6">
          <div className="text-5xl mb-4">✅</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">결제 완료!</h1>
          <p className="text-gray-600">이메일을 등록해주세요</p>
        </div>

        <form onSubmit={handleSubmitEmail} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              이메일
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              disabled={status === "submitting"}
              autoFocus
            />
            {emailError && (
              <p className="mt-1 text-sm text-red-500">{emailError}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={status === "submitting" || !email}
            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition"
          >
            {status === "submitting" ? "등록 중..." : "등록하고 시작하기"}
          </button>
        </form>

        <p className="mt-4 text-xs text-gray-500 text-center">
          결제 내역 조회 및 서비스 이용에 사용됩니다
        </p>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">로딩...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
