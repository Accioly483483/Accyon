import type { Metadata } from "next";
import { HeroExperiencia } from "@/components/sites/HeroExperiencia";
import { Popup } from "@/components/sites/Popup";
import { SitesLeadForm } from "@/components/sites/SitesLeadForm";

/* sites.accyon.com.br/sua-experiencia (o middleware reescreve para esta rota).
   Destino do botão abaixo do vídeo da LP. Por enquanto só o hero (HERO-015 em azul);
   o resto da página o Matheus vai definir. */
export const metadata: Metadata = {
  metadataBase: new URL("https://sites.accyon.com.br"), // ver sites/page.tsx
  title: { absolute: "Sua experiência | Accyon" },
  robots: { index: false, follow: false }, // noindex até o lançamento
};

export default function SuaExperiencia() {
  return (
    <>
      <HeroExperiencia />
      <Popup id="form" titulo="Conte um pouco sobre você">
        <SitesLeadForm />
      </Popup>
    </>
  );
}
