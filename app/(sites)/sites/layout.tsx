import type { Metadata } from "next";

// Endereço próprio para a imagem do link (opengraph-image.png desta pasta) e das páginas filhas:
// o NEXT_PUBLIC_SITE_URL (accyon.vercel.app) não tem essa imagem.
export const metadata: Metadata = { metadataBase: new URL("https://sites.accyon.com.br") };

export default function SitesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
