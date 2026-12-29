import { KanbanHub } from "@/components/admin/KanbanHub";
import { requireAdmin } from "@/lib/require-admin";
import { getConfig } from "@/lib/db-config";
import { listLeads } from "@/lib/db-leads";
import { etapaDe, valorDaLead } from "@/lib/lead-status";

export const dynamic = "force-dynamic";

export default async function KanbansPage() {
  await requireAdmin();
  const [{ leads, error }, { kanbans, etapas, campos }] = await Promise.all([listLeads(), getConfig()]);
  const resumos = kanbans.map((k) => {
    const cards = leads.filter((l) => etapaDe(etapas, l.status)?.kanban === k.slug);
    return {
      ...k,
      cards: cards.length,
      valor: cards.reduce((s, l) => s + valorDaLead(l, campos), 0),
      etapas: etapas
        .filter((e) => e.kanban === k.slug)
        .map((e) => ({
          slug: e.slug,
          nome: e.nome,
          cor: e.cor,
          n: cards.filter((l) => etapaDe(etapas, l.status)?.slug === e.slug).length,
        })),
    };
  });

  return error ? (
    <p className="rounded-[10px] bg-[var(--danger-bg)] px-4 py-3 text-[0.85rem] text-[var(--danger)]">
      Não foi possível carregar os cards: {error.message}
    </p>
  ) : (
    <KanbanHub kanbans={resumos} />
  );
}
