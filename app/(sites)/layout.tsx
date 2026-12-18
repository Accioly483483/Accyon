import Link from "next/link";
import { Inter } from "next/font/google";
import { ForaDaExperiencia } from "@/components/sites/ForaDaExperiencia";

/* LP de criação de sites (sites.accyon.com.br). Layout próprio: cabeçalho enxuto,
   sem o menu do site principal, um só CTA. O middleware serve esta rota no subdomínio.
   Fonte da página inteira: Inter (a do CTA-004 da Biblioteca), só nesta LP. Ela assume
   as variáveis --font-display e --font-mono, então tudo aqui dentro passa a usar Inter. */
const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

export default function SitesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${inter.variable} font-display`}
      style={{ "--font-mono": "var(--font-display)" } as React.CSSProperties}
    >
      <ForaDaExperiencia>
      {/* no celular a foto do topo ocupa a tela inteira: sem cabeçalho. No computador o
          cabeçalho fica solto, sem faixa, por cima da foto do topo: só o logo (2026-12-17). */}
      <header className="absolute inset-x-0 top-0 z-20 hidden lg:block">
        <div className="container-accyon flex h-16 items-center justify-between md:h-20 lg:!max-w-none lg:!px-[4vw]">
          <Link href="#topo" className="flex items-center" aria-label="Accyon, início">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/accyon-lockup.png" alt="Accyon" className="h-6 w-auto md:h-7" />
          </Link>
        </div>
      </header>
      </ForaDaExperiencia>
      <main id="topo">{children}</main>
      <ForaDaExperiencia>
      <footer className="border-t border-line py-8">
        <div className="container-accyon flex flex-col gap-2 text-legenda text-ink-2 md:flex-row md:justify-between">
          <span>Accyon · Criação de sites sob medida</span>
          <a
            href="https://www.accyon.com.br/privacidade"
            className="underline underline-offset-4 hover:text-ink"
          >
            Política de privacidade
          </a>
        </div>
      </footer>
      </ForaDaExperiencia>
    </div>
  );
}
