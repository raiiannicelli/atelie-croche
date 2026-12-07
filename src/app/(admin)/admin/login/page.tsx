"use client";

import React, { useTransition, useState } from "react";
import Link from "next/link";
import { Scissors, Lock, ArrowRight, ShieldCheck, AlertCircle } from "lucide-react";
import { loginAdminAction } from "@/app/actions/auth";

export default function AdminLoginPage() {
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      try {
        const result = await loginAdminAction(null, formData);
        if (result?.success) {
          window.location.assign("/admin");
          return;
        }
        if (result && !result.success && result.error) {
          setErrorMsg(result.error);
        }
      } catch {
        setErrorMsg("Erro ao autenticar no servidor. Verifique as variáveis de ambiente.");
      }
    });
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-4 bg-[#E9E1D4]">
      <div className="w-full max-w-md bg-[#E9E1D4] border-4 border-[#2E2E2E] shadow-[8px_8px_0px_#2E2E2E] p-6 md:p-8 space-y-6 relative">
        {/* Tape decoration */}
        <div className="absolute -top-3 left-6 duct-tape px-3 py-0.5 text-xs font-bold text-[#2E2E2E] uppercase">
          ACESSO RESTRITO
        </div>

        {/* Logo and title */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto bg-[#2E2E2E] text-[#E9E1D4] flex items-center justify-center border-2 border-[#2E2E2E] shadow-[3px_3px_0px_#8C2727]">
            <Scissors className="w-6 h-6 text-[#B5A642]" />
          </div>
          <h1 className="text-xl md:text-2xl font-bold uppercase tracking-tight text-[#2E2E2E]">
            LOGIN DA ARTESÃ
          </h1>
          <p className="text-xs text-[#7A7A7A] uppercase font-semibold">
            [Painel de Controle e Gestão de Peças]
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3 bg-[#8C2727] text-[#E9E1D4] text-xs font-bold border-2 border-[#2E2E2E] shadow-[3px_3px_0px_#2E2E2E] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[#2E2E2E] block mb-1">
              E-mail Administrativo
            </label>
            <input
              type="email"
              name="email"
              required
              autoComplete="username"
              placeholder="seu-email@dominio.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#f2ebd9] border-2 border-[#2E2E2E] text-[#2E2E2E] placeholder:text-[#7A7A7A] focus:outline-none focus:ring-2 focus:ring-[#8C2727]"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-[#2E2E2E] block mb-1">
              Senha de Acesso
            </label>
            <input
              type="password"
              name="password"
              required
              autoComplete="current-password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#f2ebd9] border-2 border-[#2E2E2E] text-[#2E2E2E] placeholder:text-[#7A7A7A] focus:outline-none focus:ring-2 focus:ring-[#8C2727]"
            />
          </div>

          {/* Security Notice */}
          <div className="p-3 bg-[#f2ebd9] border border-[#2E2E2E] text-[11px] text-[#7A7A7A] space-y-1">
            <span className="font-bold text-[#2E2E2E] block uppercase tracking-wider">
              Área Restrita do Ateliê
            </span>
            <p className="text-[10px] text-[#7A7A7A] leading-relaxed">
              Acesso exclusivo para a artesã. Credenciais privadas gerenciadas no servidor e protegidas.
            </p>
          </div>

          <div className="flex items-center gap-2 text-[10px] text-[#7A7A7A]">
            <ShieldCheck className="w-4 h-4 text-[#6B8E23] flex-shrink-0" />
            <span>Sessão segura</span>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3 bg-[#2E2E2E] text-[#E9E1D4] font-bold text-sm uppercase tracking-wider border-2 border-[#2E2E2E] shadow-[4px_4px_0px_#8C2727] hover:bg-[#3d3d3d] active:translate-x-[2px] active:translate-y-[2px] flex items-center justify-center gap-2 transition-all"
          >
            {isPending ? (
              <span>Validando Acesso...</span>
            ) : (
              <>
                <Lock className="w-4 h-4 text-[#B5A642]" />
                <span>Entrar</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-dashed border-[#7A7A7A] text-center">
          <Link
            href="/"
            className="text-xs font-bold text-[#2E2E2E] hover:underline"
          >
            ← Voltar para a Vitrine
          </Link>
        </div>
      </div>
    </div>
  );
}
