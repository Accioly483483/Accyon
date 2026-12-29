"use client";

import { useConfig } from "./ConfigProvider";

/** <option>s das etapas, agrupadas por Kanban. Com `kanban`, só as dele. */
export function EtapaOptions({ kanban }: { kanban?: string }) {
  const { kanbans, etapas } = useConfig();
  const opcoes = (slug: string) =>
    etapas
      .filter((e) => e.kanban === slug)
      .map((e) => (
        <option key={e.slug} value={e.slug}>{e.nome}</option>
      ));
  if (kanban) return <>{opcoes(kanban)}</>;
  return (
    <>
      {kanbans.map((k) => (
        <optgroup key={k.slug} label={k.nome}>{opcoes(k.slug)}</optgroup>
      ))}
    </>
  );
}
