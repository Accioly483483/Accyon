import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminKanban } from "@/components/admin/AdminKanban";
import { requireAdmin } from "@/lib/require-admin";
import { getConfig } from "@/lib/db-config";
import { listLeads } from "@/lib/db-leads";
import { etapaDe } from "@/lib/lead-status";

export const dynamic = "force-dynamic";

export default async function KanbanPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  const [{ leads, error }, config] = await Promise.all([listLeads(), getConfig()]);
  const kanban = config.kanbans.find((k) => k.slug === slug);
  if (!kanban) {
    // Falha de leitura não é "não existe": o aviso com o erro já aparece no layout.
    if (config.error) return null;
    notFound();
  }

  return (
    <>
      <Link
        href="/admin/kanban"
        className="inline-flex items-center gap-1 text-[0.78rem] text-[var(--ink-2)] hover:text-[var(--ink)]"
      >
        <ArrowLeft size={13} /> Todos os Kanbans
      </Link>
      <h1 className="mt-1 text-[1.4rem] font-bold tracking-[-0.01em] text-[var(--ink)]">{kanban.nome}</h1>
      <p className="mt-1 text-[0.85rem] text-[var(--ink-2)]">
        Arraste o card ou troque a etapa no seletor.
      </p>

      {error ? (
        <p className="mt-8 rounded-[10px] bg-[var(--danger-bg)] px-4 py-3 text-[0.85rem] text-[var(--danger)]">
          Não foi possível carregar os cards: {error.message}
        </p>
      ) : (
        <AdminKanban
          key={slug}
          kanban={kanban}
          leads={leads.filter((l) => etapaDe(config.etapas, l.status)?.kanban === slug)}
        />
      )}
    </>
  );
}
