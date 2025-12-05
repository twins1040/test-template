import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { PaymentProvider } from "@/components/payment-provider";
import { AmplitudeProvider } from "@/components/amplitude-provider";
import { FacebookPixelProvider } from "@/components/facebook-pixel-provider";
import { GoogleAdsProvider } from "@/components/google-ads-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Vercel Payment Template",
  description: "토스 결제 + Gemini API 템플릿",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <PaymentProvider>
          <AmplitudeProvider />
          <FacebookPixelProvider />
          <GoogleAdsProvider />
          {children}
        </PaymentProvider>
      </body>
    </html>
  );
}
