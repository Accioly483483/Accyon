"use client";

import { createContext, useContext } from "react";
import type { PainelConfig } from "@/lib/lead-status";

const Ctx = createContext<PainelConfig>({ kanbans: [], etapas: [], etiquetas: [], campos: [] });

/** Kanbans, etapas, etiquetas e campos, lidos no layout do painel. Uma ação que muda a
 *  configuração chama revalidatePath("/admin", "layout") e o valor chega novo aqui. */
export function ConfigProvider({
  value,
  children,
}: {
  value: PainelConfig;
  children: React.ReactNode;
}) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useConfig = () => useContext(Ctx);
