import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const mockQueryRaw = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: {
    $queryRaw: mockQueryRaw,
  },
}));

import { GET } from "../route";

describe("GET /api/health", () => {
  const originalDbUrl = process.env.DATABASE_URL;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    process.env.DATABASE_URL = originalDbUrl;
  });

  it("retorna 200 healthy em mock-mode quando DATABASE_URL não está configurado", async () => {
    process.env.DATABASE_URL = "";
    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.status).toBe("healthy");
    expect(body.database).toBe("mock-mode (local-ready)");
  });

  it("retorna 200 healthy com database=connected quando PostgreSQL responde", async () => {
    process.env.DATABASE_URL = "postgresql://postgres:secret@db.supabase.co:5432/postgres";
    mockQueryRaw.mockResolvedValueOnce([{ "?column?": 1 }]);

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.status).toBe("healthy");
    expect(body.database).toBe("connected");
  });

  it("retorna 503 degraded quando PostgreSQL falha", async () => {
    process.env.DATABASE_URL = "postgresql://postgres:secret@db.supabase.co:5432/postgres";
    mockQueryRaw.mockRejectedValueOnce(new Error("Connection refused"));

    const res = await GET();
    const body = await res.json();

    expect(res.status).toBe(503);
    expect(body.status).toBe("degraded");
    expect(body.database).toBe("error");
  });
});

