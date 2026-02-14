import type { Metadata } from "next";
import { Manrope, Sora } from "next/font/google";
import type { ReactNode } from "react";
import { ThemeScript } from "@/components/theme/ThemeScript";
import { ToastProvider } from "@/components/ui/ToastProvider";
import "./globals.css";

const displayFont = Sora({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display-family"
});

const bodyFont = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body-family"
});

export const metadata: Metadata = {
  title: "Equator Dashboard",
  description: "Multi-tenant SMB command center"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="light" suppressHydrationWarning>
      <body className={`${displayFont.variable} ${bodyFont.variable} min-h-screen overflow-x-hidden antialiased`}>
        <ThemeScript />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
