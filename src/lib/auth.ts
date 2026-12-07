import { cookies } from "next/headers";
import { type NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "atelie_croche_admin_token";

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 dias
const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

let devEphemeralSecret: string | null = null;

function getSessionSecret(): string {
  const envSecret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "ADMIN_SESSION_SECRET deve estar configurado com no mínimo 16 caracteres em produção."
    );
  }

  if (!devEphemeralSecret) {
    devEphemeralSecret = `${crypto.randomUUID()}-${crypto.randomUUID()}`;
  }
  return devEphemeralSecret;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(base64url: string): Uint8Array {
  const base64 = base64url.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function importHmacKey(secret: string, usage: KeyUsage[]): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    usage
  );
}

async function computeHmacSignature(payload: string): Promise<string> {
  const key = await importHmacKey(getSessionSecret(), ["sign"]);
  const signatureBuffer = await crypto.subtle.sign("HMAC", key, textEncoder.encode(payload));
  return toBase64Url(new Uint8Array(signatureBuffer));
}

async function verifyHmacSignature(payload: string, signature: string): Promise<boolean> {
  try {
    const expectedSignature = await computeHmacSignature(payload);
    return constantTimeEqual(expectedSignature, signature);
  } catch {
    return false;
  }
}

function constantTimeEqual(a: string, b: string): boolean {
  const aBytes = textEncoder.encode(a);
  const bBytes = textEncoder.encode(b);
  if (aBytes.length !== bBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < aBytes.length; i++) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

export function verifyEnvAdminCredentials(email: string, password: string): boolean {
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const configuredPassword = process.env.ADMIN_PASSWORD;

  if (!configuredEmail || !configuredPassword) {
    return false;
  }

  return (
    constantTimeEqual(email.trim().toLowerCase(), configuredEmail) &&
    constantTimeEqual(password, configuredPassword)
  );
}

/**
 * Gera token de sessão administrativo assinado com HMAC-SHA256 (Edge-safe).
 */
export async function generateSessionToken(email: string): Promise<string> {
  const payload = JSON.stringify({
    email,
    timestamp: Date.now(),
    role: "admin",
  });
  const b64Payload = toBase64Url(textEncoder.encode(payload));
  const signature = await computeHmacSignature(b64Payload);
  return `${b64Payload}.${signature}`;
}

/**
 * Valida assinatura HMAC-SHA256 e expiração (7 dias) do token de sessão.
 */
export async function validateSessionToken(token: string | undefined): Promise<boolean> {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [b64Payload, signature] = parts;
  if (!b64Payload || !signature) return false;

  const isSignatureValid = await verifyHmacSignature(b64Payload, signature);
  if (!isSignatureValid) {
    return false;
  }

  try {
    const decoded = textDecoder.decode(fromBase64Url(b64Payload));
    const parsed = JSON.parse(decoded);
    if (
      parsed?.role !== "admin" ||
      typeof parsed?.email !== "string" ||
      typeof parsed?.timestamp !== "number"
    ) {
      return false;
    }

    const age = Date.now() - parsed.timestamp;
    return age >= 0 && age < SESSION_TTL_MS;
  } catch {
    return false;
  }
}

export async function checkAdminSessionFromRequest(request: NextRequest): Promise<boolean> {
  const cookie = request.cookies.get(ADMIN_COOKIE_NAME);
  return validateSessionToken(cookie?.value);
}

export async function setAdminSessionCookie(email: string): Promise<void> {
  const token = await generateSessionToken(email);
  const cookieStore = cookies();

  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 dias
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export type AdminSessionResult =
  | { authorized: true; email?: string }
  | { authorized: false; error: string };

/**
 * Valida se o chamador da Server Action possui sessão administrativa ativa
 * via cookie HttpOnly assinado (HMAC-SHA256) ou sessão autenticada do Supabase.
 */
export async function requireAdminSession(): Promise<AdminSessionResult> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (await validateSessionToken(token)) {
      return { authorized: true };
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseAnonKey && !supabaseUrl.includes("placeholder")) {
      const { createClient } = await import("@/lib/supabase/server");
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        return { authorized: true, email: user.email ?? undefined };
      }
    }
  } catch {
    return { authorized: false, error: "Não autorizado" };
  }

  return { authorized: false, error: "Não autorizado" };
}
