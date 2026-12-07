import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";

const { mockCheckAdminSessionFromRequest, mockSupabaseGetUser } = vi.hoisted(() => ({
  mockCheckAdminSessionFromRequest: vi.fn(),
  mockSupabaseGetUser: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  checkAdminSessionFromRequest: mockCheckAdminSessionFromRequest,
}));

vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({
    auth: {
      getUser: mockSupabaseGetUser,
    },
  }),
}));

import { middleware } from "../middleware";

describe("middleware.ts — Proteção de Rotas /admin", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...originalEnv };
    delete process.env.ADMIN_SECRET_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("redireciona /admin não autenticado para /admin/login", async () => {
    mockCheckAdminSessionFromRequest.mockResolvedValueOnce(false);
    const req = new NextRequest("http://localhost:3000/admin");
    const res = await middleware(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/admin/login");
  });

  it("redireciona /admin/login já autenticado para /admin", async () => {
    mockCheckAdminSessionFromRequest.mockResolvedValueOnce(true);
    const req = new NextRequest("http://localhost:3000/admin/login");
    const res = await middleware(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/admin");
  });

  it("permite acesso a /admin quando autenticado", async () => {
    mockCheckAdminSessionFromRequest.mockResolvedValueOnce(true);
    const req = new NextRequest("http://localhost:3000/admin");
    const res = await middleware(req);

    expect(res.status).toBe(200);
  });

  it("gatekeeper redireciona para / quando ADMIN_SECRET_KEY não é informado", async () => {
    process.env.ADMIN_SECRET_KEY = "chave-secreta";
    mockCheckAdminSessionFromRequest.mockResolvedValueOnce(false);

    const req = new NextRequest("http://localhost:3000/admin/login");
    const res = await middleware(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/");
  });

  it("gatekeeper grava cookie HttpOnly e permite /admin/login quando ?key= é válido", async () => {
    process.env.ADMIN_SECRET_KEY = "chave-secreta";
    mockCheckAdminSessionFromRequest.mockResolvedValueOnce(false);

    const req = new NextRequest("http://localhost:3000/admin/login?key=chave-secreta");
    const res = await middleware(req);

    expect(res.status).toBe(200);
    const cookie = res.cookies.get("atelie_croche_gate_access");
    expect(cookie?.value).toBe("chave-secreta");
  });

  it("gatekeeper redireciona /admin?key=válido para /admin/login?key=válido gravando cookie", async () => {
    process.env.ADMIN_SECRET_KEY = "chave-secreta";
    mockCheckAdminSessionFromRequest.mockResolvedValueOnce(false);

    const req = new NextRequest("http://localhost:3000/admin?key=chave-secreta");
    const res = await middleware(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/admin/login?key=chave-secreta");
    expect(res.cookies.get("atelie_croche_gate_access")?.value).toBe("chave-secreta");
  });

  it("permite /admin quando cookie está ausente mas Supabase retorna usuário autenticado", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://demo.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
    mockCheckAdminSessionFromRequest.mockResolvedValueOnce(false);
    mockSupabaseGetUser.mockResolvedValueOnce({ data: { user: { id: "u1" } } });

    const req = new NextRequest("http://localhost:3000/admin");
    const res = await middleware(req);

    expect(res.status).toBe(200);
  });
});
