"use client";

import * as amplitude from "@amplitude/analytics-browser";

let isInitialized = false;

export function initAmplitude() {
  if (typeof window === "undefined" || isInitialized) return;

  const apiKey = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY;
  if (!apiKey) {
    console.warn("NEXT_PUBLIC_AMPLITUDE_API_KEY not set");
    return;
  }

  amplitude.init(apiKey, { defaultTracking: { sessions: true, pageViews: false } });
  isInitialized = true;
}

export function trackEvent(eventName: string, properties?: Record<string, unknown>) {
  if (!isInitialized) initAmplitude();
  amplitude.track(eventName, properties);
}
