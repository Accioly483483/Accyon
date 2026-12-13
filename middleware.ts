import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { isAdmin } from "@/lib/admin-auth";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // sites.accyon.com.br: a raiz mostra a LP de criação de sites (/sites).
  if (req.headers.get("host")?.startsWith("sites.") && path === "/") {
    const url = req.nextUrl.clone();
    url.pathname = "/sites";
    return NextResponse.rewrite(url);
  }
  // /sua-experiencia (complemento da LP): mesmo endereço no subdomínio, no www e no local.
  if (path === "/sua-experiencia") {
    const url = req.nextUrl.clone();
    url.pathname = "/sites/sua-experiencia";
    return NextResponse.rewrite(url);
  }
  // Fora do painel, nada a checar (evita consulta ao Supabase em toda página).
  if (!path.startsWith("/admin") && path !== "/login") return NextResponse.next();

  let res = NextResponse.next({ request: req });

  const supabase = createServerClient(URL, ANON, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) =>
          res.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const admin = isAdmin(user?.email);

  if (path.startsWith("/admin") && !admin) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  if (path === "/login" && admin) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin";
    return NextResponse.redirect(url);
  }
  return res;
}

export const config = { matcher: ["/", "/sua-experiencia", "/admin/:path*", "/login"] };
