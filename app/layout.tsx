import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { STORE_CONFIG } from "@/config/store-config";

export const metadata: Metadata = {
  title: STORE_CONFIG.name,
  description: STORE_CONFIG.subtitle,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[var(--background)] text-[var(--foreground)] antialiased pb-24">
        <Script
          src="https://telegram.org/js/telegram-web-app.js"
          strategy="beforeInteractive"
        />
        {children}
      </body>
    </html>
  );
}
