"use client";

declare global {
  interface Window {
    fbq: (...args: unknown[]) => void;
  }
}

export function trackFacebookEvent(eventName: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined" || !window.fbq) return;
  window.fbq("track", eventName, params);
}

export function trackPageView() {
  trackFacebookEvent("PageView");
}

export function trackPurchase(planId: string, planName: string, amount: number) {
  trackFacebookEvent("Purchase", {
    content_name: planName,
    content_ids: [planId],
    value: amount,
    currency: "KRW",
  });
}

export function trackInitiateCheckout(planId: string, planName: string, price: number) {
  trackFacebookEvent("InitiateCheckout", {
    content_name: planName,
    content_ids: [planId],
    value: price,
    currency: "KRW",
  });
}
