"use client";

import { usePathname } from "next/navigation";

/* Cabeçalho e rodapé do layout da LP ficam fora da /sua-experiencia (pedido do Matheus).
   O aviso de privacidade continua no formulário. endsWith cobre o subdomínio e o www/sites. */
export function ForaDaExperiencia({ children }: { children: React.ReactNode }) {
  return usePathname()?.endsWith("/sua-experiencia") ? null : <>{children}</>;
}
