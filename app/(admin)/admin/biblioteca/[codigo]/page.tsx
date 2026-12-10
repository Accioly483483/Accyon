import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";
import { getPadrao, rotuloSite, siteDe } from "@/lib/db-biblioteca";
import { BriefingMarkdown } from "@/components/admin/BriefingMarkdown";
import { DemoFrame } from "@/components/admin/DemoFrame";

export const dynamic = "force-dynamic";

export default async function PadraoPage({ params }: { params: Promise<{ codigo: string }> }) {
  await requireAdmin();
  const { codigo } = await params;
  const { padrao, error } = await getPadrao(decodeURIComponent(codigo));
  if (error) throw new Error(error.message);
  if (!padrao) notFound();
  const origem = rotuloSite(siteDe(padrao.paginas[0]));

  return (
    <article className="max-w-[860px]">
      <Link href="/admin/biblioteca" className="text-[0.8rem] text-[var(--ink-2)] hover:text-[var(--ink)]">
        ← Biblioteca
      </Link>
      <p className="mt-4 font-mono text-[0.78rem] text-[var(--ink-2)]">
        {padrao.codigo} · {padrao.categoria} · {origem}
      </p>
      <h1 className="mt-1 text-[1.4rem] font-bold tracking-[-0.01em] text-[var(--ink)]">
        {origem} · {padrao.nome}
      </h1>
      {padrao.demo && <DemoFrame html={padrao.demo} titulo={padrao.nome} />}
      <div className="mt-6">
        <BriefingMarkdown text={padrao.conteudo} size="lg" />
      </div>
    </article>
  );
}
