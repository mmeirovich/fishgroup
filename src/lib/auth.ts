import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getAppEnv } from "@/lib/cf-env";

const COOKIE_NAME = "fishgroup_seller_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 14; // 14 days

async function getSecret(): Promise<string> {
  const env = await getAppEnv();
  return (
    env.SESSION_SECRET ||
    process.env.SESSION_SECRET ||
    "fishgroup-dev-session-secret"
  );
}

async function getExpectedPassword(): Promise<string> {
  const env = await getAppEnv();
  return (
    env.SELLER_PASSWORD ||
    env.SELLER_PIN ||
    process.env.SELLER_PASSWORD ||
    process.env.SELLER_PIN ||
    "1234"
  );
}

function signToken(payload: string, secret: string): string {
  const hmac = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return `${payload}.${hmac}`;
}

function verifyToken(token: string, secret: string): boolean {
  const lastDot = token.lastIndexOf(".");
  if (lastDot === -1) return false;
  const payload = token.slice(0, lastDot);
  const sig = token.slice(lastDot + 1);
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  const [, expStr] = payload.split(":");
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  return true;
}

export async function verifySellerPassword(inputPassword: string): Promise<boolean> {
  const expected = await getExpectedPassword();
  const a = crypto.createHash("sha256").update(inputPassword.trim()).digest();
  const b = crypto.createHash("sha256").update(expected.trim()).digest();
  return crypto.timingSafeEqual(a, b);
}

export async function createSellerSession(): Promise<void> {
  const secret = await getSecret();
  const expiresAt = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
  const payload = `seller:${expiresAt}`;
  const token = signToken(payload, secret);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSellerSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function isSellerAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;
  const secret = await getSecret();
  return verifyToken(token, secret);
}
