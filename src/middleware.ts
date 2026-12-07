import { NextResponse, type NextRequest } from "next/server";
import { checkAdminSessionFromRequest } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminRoute = pathname.startsWith("/admin");
  const isLoginPage = pathname === "/admin/login";

  // Verificar se possui sessão ativa de admin via cookie HttpOnly
  let isAuthenticated = await checkAdminSessionFromRequest(request);

  // Se ainda não autenticado pelo cookie, verificar via Supabase se configurado
  if (!isAuthenticated) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseAnonKey && !supabaseUrl.includes("placeholder")) {
      try {
        const { createServerClient } = await import("@supabase/ssr");
        const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
          cookies: {
            get(name: string) {
              return request.cookies.get(name)?.value;
            },
            set() {},
            remove() {},
          },
        });
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          isAuthenticated = true;
        }
      } catch {}
    }
  }

  // 0. Secret Gatekeeper (Ocultação total de rota se ADMIN_SECRET_KEY estiver configurado)
  const adminSecretKey = process.env.ADMIN_SECRET_KEY;
  const gateParam = request.nextUrl.searchParams.get("key");
  const gateCookie = request.cookies.get("atelie_croche_gate_access")?.value;

  if (adminSecretKey && isAdminRoute && !isAuthenticated) {
    const isGateAuthorized = gateParam === adminSecretKey || gateCookie === adminSecretKey;
    if (!isGateAuthorized) {
      // Disfarce total: Redireciona para a vitrine como se a rota admin sequer existisse
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // 1. Proteger rotas /admin: se não estiver autenticado e não for login -> redirecionar para /admin/login
  if (isAdminRoute && !isLoginPage && !isAuthenticated) {
    const loginUrl = new URL("/admin/login", request.url);
    if (gateParam && adminSecretKey && gateParam === adminSecretKey) {
      loginUrl.searchParams.set("key", gateParam);
    }
    const response = NextResponse.redirect(loginUrl);
    if (gateParam && adminSecretKey && gateParam === adminSecretKey) {
      response.cookies.set("atelie_croche_gate_access", adminSecretKey, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 3600, // 1 hora de autorização para logar
      });
    }
    return response;
  }

  // 2. Se já estiver autenticado e tentar acessar /admin/login -> redirecionar para /admin
  if (isLoginPage && isAuthenticated) {
    const adminUrl = new URL("/admin", request.url);
    return NextResponse.redirect(adminUrl);
  }

  const response = NextResponse.next();
  if (isLoginPage && gateParam && adminSecretKey && gateParam === adminSecretKey) {
    response.cookies.set("atelie_croche_gate_access", adminSecretKey, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 3600,
    });
  }
  return response;
}

export const config = {
  matcher: [
    "/admin/:path*",
  ],
};
