import { requireAdmin } from "@/lib/require-admin";
import { getDemo } from "@/lib/db-biblioteca";

export const dynamic = "force-dynamic";

// HTML do demo para as miniaturas da galeria (iframe src, sandbox allow-scripts).
// CSP sandbox reforça o isolamento mesmo se a URL for aberta fora do iframe.
export async function GET(_req: Request, { params }: { params: Promise<{ codigo: string }> }) {
  await requireAdmin();
  const { codigo } = await params;
  const html = await getDemo(decodeURIComponent(codigo));
  if (!html) return new Response("Sem demo", { status: 404 });
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "sandbox allow-scripts",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
