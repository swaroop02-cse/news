import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "./db";

export type UserRole = "admin" | "editor" | "reporter" | "subscriber";

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  avatar_url: string;
  bio: string;
}

interface TokenPayload {
  userId: number;
  name?: string;
  email?: string;
  role: UserRole;
  exp: number;
}

const COOKIE_NAME = "tollyleaf_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecret(): string {
  return process.env.AUTH_SECRET || "tollyleaf-newsroom-dev-secret-change-in-prod-2026";
}

export function signSessionToken(payload: TokenPayload): string {
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string): TokenPayload | null {
  try {
    const [data, sig] = token.split(".");
    if (!data || !sig) return null;
    const expectedSig = crypto.createHmac("sha256", getSecret()).update(data).digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (!parsed || typeof parsed.userId !== "number" || typeof parsed.exp !== "number") {
      return null;
    }
    if (Date.now() / 1000 > parsed.exp) {
      return null;
    }
    return parsed as TokenPayload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(
  userId: number,
  role: UserRole,
  name = "",
  email = ""
) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const token = signSessionToken({ userId, role, name, email, exp });
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    // Only require HTTPS cookie on Vercel/HTTPS deployments so local `next start` on http://localhost works
    secure: Boolean(process.env.VERCEL || process.env.FORCE_HTTPS),
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;
    const payload = verifySessionToken(token);
    if (!payload) return null;

    const db = getDb();
    const user = db
      .prepare("SELECT id, name, email, role, avatar_url, bio, is_active FROM users WHERE id = ?")
      .get(payload.userId) as (SessionUser & { is_active: number }) | undefined;

    if (user) {
      if (!user.is_active) return null;
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar_url: user.avatar_url || "",
        bio: user.bio || "",
      };
    }

    // Fallback for stateless serverless instances where a newly registered user isn't in this instance's /tmp DB yet
    if (payload.email && payload.name) {
      return {
        id: payload.userId,
        name: payload.name,
        email: payload.email,
        role: payload.role,
        avatar_url: "",
        bio: "",
      };
    }

    return null;
  } catch {
    return null;
  }
}

export function isStaffRole(role?: UserRole | null): boolean {
  return role === "admin" || role === "editor" || role === "reporter";
}

export function canPublishRole(role?: UserRole | null): boolean {
  return role === "admin" || role === "editor";
}
