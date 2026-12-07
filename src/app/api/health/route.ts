import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const startTime = Date.now();
  let dbStatus = "mock-mode (local-ready)";

  try {
    if (isDatabaseConfigured()) {
      const { prisma } = await import("@/lib/prisma");
      await prisma.$queryRaw`SELECT 1`;
      dbStatus = "connected";
    }
  } catch {
    dbStatus = "error";
  }

  const latencyMs = Date.now() - startTime;
  const isError = dbStatus === "error";

  return NextResponse.json(
    {
      status: isError ? "degraded" : "healthy",
      service: "atelie-croche-catalog",
      version: "1.0.0",
      timestamp: new Date().toISOString(),
      latencyMs,
      database: dbStatus,
      uptimeSeconds: Math.floor(process.uptime()),
    },
    {
      status: isError ? 503 : 200,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
