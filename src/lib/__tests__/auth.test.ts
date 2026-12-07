import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";

const mockCookieGet = vi.fn();
const mockCookieSet = vi.fn();
const mockGetUser = vi.fn();

vi.mock("next/headers", () => ({
  cookies: () => ({
    get: mockCookieGet,
    set: mockCookieSet,
  }),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
    },
  }),
}));

import {
  ADMIN_COOKIE_NAME,
  generateSessionToken,
  validateSessionToken,
  checkAdminSessionFromRequest,
  setAdminSessionCookie,
  clearAdminSessionCookie,
  verifyEnvAdminCredentials,
  requireAdminSession,
} from "../auth";

describe("auth.ts — HMAC-SHA256 & Controle de Sessão", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = {
      ...originalEnv,
      NODE_ENV: "test",
      ADMIN_SESSION_SECRET: "test-super-secret-hmac-key-2026-xyz",
      ADMIN_EMAIL: "artesa@atelie.com.br",
      ADMIN_PASSWORD: "strong-password-123",
    };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("gera e valida token HMAC-SHA256 válido", async () => {
    const token = await generateSessionToken("artesa@atelie.com.br");
    expect(token).toContain(".");
    const isValid = await validateSessionToken(token);
    expect(isValid).toBe(true);
  });

  it("rejeita token adulterado no payload ou assinatura", async () => {
    const token = await generateSessionToken("artesa@atelie.com.br");
    const [payload, sig] = token.split(".");
    expect(await validateSessionToken(`${payload}.tampered-sig`)).toBe(false);
    expect(await validateSessionToken(`tampered.${sig}`)).toBe(false);
    expect(await validateSessionToken("malformed-token")).toBe(false);
    expect(await validateSessionToken(undefined)).toBe(false);
  });

  it("rejeita token assinado com o fallback legado FNV-1a", async () => {
    const legacyPayload = btoa(
      JSON.stringify({ email: "admin@ateliecroche.com.br", timestamp: Date.now(), role: "admin" })
    )
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    // Simula assinatura FNV-1a antiga
    const fakeLegacyToken = `${legacyPayload}.1a2b3c4d`;
    expect(await validateSessionToken(fakeLegacyToken)).toBe(false);
  });

  it("rejeita token expirado (> 7 dias)", async () => {
    const eightDaysAgo = Date.now() - 8 * 24 * 60 * 60 * 1000;
    const dateSpy = vi.spyOn(Date, "now").mockReturnValueOnce(eightDaysAgo);
    const expiredToken = await generateSessionToken("artesa@atelie.com.br");
    dateSpy.mockRestore();

    expect(await validateSessionToken(expiredToken)).toBe(false);
  });

  it("valida sessão a partir de NextRequest", async () => {
    const token = await generateSessionToken("artesa@atelie.com.br");
    const req = new NextRequest("http://localhost:3000/admin", {
      headers: { cookie: `${ADMIN_COOKIE_NAME}=${token}` },
    });
    expect(await checkAdminSessionFromRequest(req)).toBe(true);

    const anonReq = new NextRequest("http://localhost:3000/admin");
    expect(await checkAdminSessionFromRequest(anonReq)).toBe(false);
  });

  it("grava e limpa cookie HttpOnly de sessão", async () => {
    await setAdminSessionCookie("artesa@atelie.com.br");
    expect(mockCookieSet).toHaveBeenCalledWith(
      ADMIN_COOKIE_NAME,
      expect.any(String),
      expect.objectContaining({
        httpOnly: true,
        sameSite: "lax",
        path: "/",
      })
    );

    await clearAdminSessionCookie();
    expect(mockCookieSet).toHaveBeenLastCalledWith(
      ADMIN_COOKIE_NAME,
      "",
      expect.objectContaining({ maxAge: 0 })
    );
  });

  it("rejeita senha padrão hardcoded 'croche2026' e valida credenciais do env", () => {
    expect(verifyEnvAdminCredentials("artesa@atelie.com.br", "croche2026")).toBe(false);
    expect(verifyEnvAdminCredentials("artesa@atelie.com.br", "strong-password-123")).toBe(true);
    expect(verifyEnvAdminCredentials("ARTESA@ATELIE.COM.BR", "strong-password-123")).toBe(true);

    delete process.env.ADMIN_PASSWORD;
    expect(verifyEnvAdminCredentials("artesa@atelie.com.br", "strong-password-123")).toBe(false);
  });

  it("requireAdminSession autoriza com cookie válido e bloqueia anônimo", async () => {
    const token = await generateSessionToken("artesa@atelie.com.br");
    mockCookieGet.mockReturnValueOnce({ value: token });
    expect(await requireAdminSession()).toEqual({ authorized: true });

    mockCookieGet.mockReturnValueOnce(undefined);
    expect(await requireAdminSession()).toEqual({
      authorized: false,
      error: "Não autorizado",
    });
  });

  it("requireAdminSession aceita fallback de usuário autenticado no Supabase", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://demo.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
    mockCookieGet.mockReturnValueOnce(undefined);
    mockGetUser.mockResolvedValueOnce({ data: { user: { email: "artesa@supabase.co" } } });

    expect(await requireAdminSession()).toEqual({
      authorized: true,
      email: "artesa@supabase.co",
    });
  });

  it("falha fechado (fail-closed) em produção quando ADMIN_SESSION_SECRET está ausente", async () => {
    process.env = { ...process.env, NODE_ENV: "production" };
    delete process.env.ADMIN_SESSION_SECRET;
    await expect(generateSessionToken("artesa@atelie.com.br")).rejects.toThrow(
      "ADMIN_SESSION_SECRET"
    );
  });
});

