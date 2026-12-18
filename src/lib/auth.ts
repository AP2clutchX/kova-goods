import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "kova_admin";
const WEEK = 60 * 60 * 24 * 7;

const attempts = new Map<string, { count: number; resetAt: number }>();

export function adminPin(): string {
  return process.env.ADMIN_PIN?.trim() || "2026";
}

export function stripeLive(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

function sign(payload: string): string {
  return createHmac("sha256", adminPin()).update(payload).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) {
    timingSafeEqual(left, left);
    return false;
  }
  return timingSafeEqual(left, right);
}

export function makeToken(): string {
  const exp = String(Date.now() + WEEK * 1000);
  return `${exp}.${sign(exp)}`;
}

export function verifyToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const [exp, mac] = token.split(".");
  if (!exp || !mac) return false;
  if (!safeEqual(mac, sign(exp))) return false;
  const expires = Number(exp);
  return Number.isFinite(expires) && expires > Date.now();
}

export function pinMatches(input: string): boolean {
  return safeEqual(input.trim(), adminPin());
}

export function rateLimit(key: string): boolean {
  const now = Date.now();
  const row = attempts.get(key);
  if (!row || row.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return true;
  }
  row.count += 1;
  return row.count <= 8;
}

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  return verifyToken(jar.get(COOKIE)?.value);
}

export async function setAdminCookie(): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE, makeToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: WEEK,
  });
}

export async function clearAdminCookie(): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}

export function unauthorized(): Response {
  return Response.json({ error: "Sign in required." }, { status: 401 });
}
