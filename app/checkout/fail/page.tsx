"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";

function FailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const message = searchParams.get("message") || "결제가 취소되었습니다.";

  return (
    <div className="p-8 text-center">
      <p className="text-red-500 text-xl mb-4">❌ 결제 실패</p>
      <p className="text-gray-600 mb-4">{message}</p>
      <button onClick={() => router.push("/")} className="text-blue-500 underline">
        홈으로
      </button>
    </div>
  );
}

export default function FailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">로딩...</div>}>
      <FailContent />
    </Suspense>
  );
}
