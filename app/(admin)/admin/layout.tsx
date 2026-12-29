import { NodeMark } from "@/components/NodeMark";
import { ThemeToggle } from "@/components/admin/ThemeToggle";
import { AdminNav } from "@/components/admin/AdminNav";
import { signOut } from "@/app/(admin)/login/actions";
import { requireAdmin } from "@/lib/require-admin";
import { getConfig } from "@/lib/db-config";
import { ConfigProvider } from "@/components/admin/ConfigProvider";

export default async function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const email = await requireAdmin();
  const { error: configError, ...config } = await getConfig();

  return (
    <main className="min-h-[100dvh]">
      <header className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--surface)] px-6 py-3">
        <div className="flex items-center gap-2.5">
          <NodeMark size={20} />
          <span className="text-[0.9rem] font-semibold tracking-[0.14em] text-[var(--ink)]">
            PAINEL ACCYON
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden text-[0.8rem] text-[var(--ink-2)] sm:inline">
            {email}
          </span>
          <ThemeToggle />
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-[10px] border border-[var(--line-2)] px-3 py-1.5 text-[0.78rem] text-[var(--ink-2)] transition-colors hover:text-[var(--ink)]"
            >
              Sair
            </button>
          </form>
        </div>
      </header>

      <div className="md:flex">
        <AdminNav />
        <div className="min-w-0 flex-1 px-6 py-6">
          {configError && (
            <p className="mb-4 rounded-[10px] bg-[var(--danger-bg)] px-4 py-3 text-[0.85rem] text-[var(--danger)]">
              Configuração do painel indisponível ({configError}). As migrations até a 0006 já foram rodadas no Supabase?
            </p>
          )}
          <ConfigProvider value={config}>{children}</ConfigProvider>
        </div>
      </div>
    </main>
  );
}
