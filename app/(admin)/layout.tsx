import type { Metadata } from "next";
import localFont from "next/font/local";
import { AdminProviders } from "@/components/admin/Providers";
import "./admin.css";

// Hanken Grotesk variável (subset latin, Google Fonts v12) hospedada no projeto:
// o build no Vercel falhava ao baixar do Google (next/font/google, 2026-12-10).
const admin = localFont({
  src: "./fonts/hanken-grotesk-latin.woff2",
  weight: "400 700",
  variable: "--font-admin",
  display: "optional",
});

export const metadata: Metadata = {
  title: { absolute: "Painel Accyon" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`admin-root ${admin.variable}`} suppressHydrationWarning>
      <AdminProviders>{children}</AdminProviders>
    </div>
  );
}
