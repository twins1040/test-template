"use client";

import { useState } from "react";
import { usePayment } from "@/components/payment-provider";

function formatDate(dateString: string | null) {
  if (!dateString) return "-";
  return new Date(dateString).toLocaleString("ko-KR");
}

export default function Home() {
  const { isPremium, paymentData, startPayment } = usePayment();
  const [prompt, setPrompt] = useState("");
  const [geminiResult, setGeminiResult] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGeminiTest = async () => {
    if (!prompt) return;
    setLoading(true);
    const res = await fetch("/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });
    const data = await res.json();
    setGeminiResult(data.result || data.error);
    setLoading(false);
  };

  return (
    <main className="min-h-screen p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-8">Vercel Payment Template</h1>

      {/* 현재 상태 섹션 */}
      <section className="mb-8 p-4 border rounded bg-gray-50">
        <h2 className="text-lg font-semibold mb-4">📊 현재 상태</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">프리미엄:</span>
            <span className={isPremium ? "text-green-600 font-medium" : "text-gray-500"}>
              {isPremium ? "✅ 활성" : "❌ 비활성"}
            </span>
          </div>
          {paymentData && (
            <>
              <div className="flex justify-between">
                <span className="text-gray-600">이메일:</span>
                <span className="font-medium">{paymentData.email || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">플랜:</span>
                <span className="font-medium">{paymentData.plan}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">결제일:</span>
                <span>{formatDate(paymentData.purchasedAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">만료일:</span>
                <span>{formatDate(paymentData.expiresAt)}</span>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 결제 내역 섹션 */}
      {paymentData?.paymentHistory && paymentData.paymentHistory.length > 0 && (
        <section className="mb-8 p-4 border rounded">
          <h2 className="text-lg font-semibold mb-4">📜 결제 내역</h2>
          <div className="space-y-3">
            {paymentData.paymentHistory.map((payment, index) => (
              <div
                key={payment.orderId}
                className={`p-3 rounded-lg border ${
                  payment.refundedAt ? "bg-red-50 border-red-200" : "bg-white border-gray-200"
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="font-medium">{payment.plan}</span>
                  <span className="text-sm text-gray-500">
                    {payment.amount.toLocaleString()}원
                  </span>
                </div>
                <div className="text-xs text-gray-500 space-y-1">
                  <div>주문번호: {payment.orderId}</div>
                  <div>결제일: {formatDate(payment.approvedAt)}</div>
                  {payment.expiresAt && (
                    <div>만료일: {formatDate(payment.expiresAt)}</div>
                  )}
                  {payment.refundedAt && (
                    <div className="text-red-500">환불일: {formatDate(payment.refundedAt)}</div>
                  )}
                </div>
                {index === 0 && !payment.refundedAt && (
                  <span className="inline-block mt-2 px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded">
                    현재 활성
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 결제 테스트 섹션 */}
      <section className="mb-8 p-4 border rounded">
        <h2 className="text-lg font-semibold mb-4">💳 결제 테스트</h2>
        <button
          onClick={() => startPayment("test")}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          테스트 결제 (100원)
        </button>
      </section>

      {/* Gemini API 테스트 섹션 */}
      <section className="p-4 border rounded">
        <h2 className="text-lg font-semibold mb-4">🤖 Gemini API 테스트</h2>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="프롬프트 입력..."
          className="w-full p-2 border rounded mb-2"
          rows={3}
        />
        <button
          onClick={handleGeminiTest}
          disabled={loading}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
        >
          {loading ? "처리 중..." : "전송"}
        </button>
        {geminiResult && (
          <pre className="mt-4 p-2 bg-gray-100 rounded whitespace-pre-wrap text-sm">
            {geminiResult}
          </pre>
        )}
      </section>
    </main>
  );
}
