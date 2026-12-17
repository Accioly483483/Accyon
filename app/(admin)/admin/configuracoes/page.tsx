import { Configuracoes } from "@/components/admin/Configuracoes";
import { requireAdmin } from "@/lib/require-admin";

export const dynamic = "force-dynamic";

export default async function ConfiguracoesPage() {
  await requireAdmin();
  return (
    <>
      <h1 className="text-[1.4rem] font-bold tracking-[-0.01em] text-[var(--ink)]">
        Configurações
      </h1>
      <p className="mt-1 text-[0.85rem] text-[var(--ink-2)]">
        Etiquetas e campos das leads. As etapas do funil se editam direto no Kanban.
      </p>
      <Configuracoes />
    </>
  );
}
