"use server";

import { redirect } from "next/navigation";
import {
  setAdminSessionCookie,
  clearAdminSessionCookie,
  verifyEnvAdminCredentials,
} from "@/lib/auth";

export interface LoginActionResult {
  success: boolean;
  error?: string;
}

export async function loginAdminAction(
  _prevState: LoginActionResult | null,
  formData: FormData
): Promise<LoginActionResult> {
  const email = formData.get("email")?.toString().trim().toLowerCase();
  const password = formData.get("password")?.toString();

  if (!email || !password) {
    return { success: false, error: "Informe seu e-mail e senha." };
  }

  let authenticated = false;

  // 1. Verificar credenciais administrativas configuradas via variáveis de ambiente (rápido, sem depender de rede)
  if (verifyEnvAdminCredentials(email, password)) {
    authenticated = true;
  }

  // 2. Caso não corresponda ao admin de env, tentar autenticação via Supabase Auth
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!authenticated && supabaseUrl && supabaseAnonKey && !supabaseUrl.includes("placeholder")) {
    try {
      const { createClient } = await import("@/lib/supabase/server");
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (!error && data.user) {
        authenticated = true;
      }
    } catch {
      // Falha ao conectar ao Supabase
    }
  }

  if (!authenticated) {
    // Delay de segurança anti-força bruta (evita ataques automatizados de dicionário)
    await new Promise((resolve) => setTimeout(resolve, 800));
    return {
      success: false,
      error: "Credenciais inválidas. Verifique seu e-mail e senha.",
    };
  }

  // Criar cookie de sessão HttpOnly seguro (OWASP Top 10)
  await setAdminSessionCookie(email);

  return { success: true };
}

export async function logoutAdminAction() {
  // Limpar sessão do Supabase se aplicável
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (supabaseUrl && supabaseAnonKey && !supabaseUrl.includes("placeholder")) {
      const { createClient } = await import("@/lib/supabase/server");
      const supabase = createClient();
      await supabase.auth.signOut();
    }
  } catch {}

  await clearAdminSessionCookie();
  redirect("/admin/login");
}
