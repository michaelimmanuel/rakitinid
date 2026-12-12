import { createHash, createHmac, timingSafeEqual } from "crypto";

export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // seconds

function secret() {
  const s = process.env.ADMIN_SECRET;
  if (!s) throw new Error("ADMIN_SECRET is not set");
  return s;
}

const sign = (exp: string) => createHmac("sha256", secret()).update(exp).digest("hex");

// Hash both sides so lengths match and comparison is constant-time.
export function safeEqual(a: string, b: string) {
  const h = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(h(a), h(b));
}

// Token format: "<expiry ms>.<hmac(expiry)>"
export function createSessionToken() {
  const exp = String(Date.now() + SESSION_MAX_AGE * 1000);
  return `${exp}.${sign(exp)}`;
}

export function isValidSessionToken(token: string | undefined) {
  if (!token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || !(Number(exp) > Date.now())) return false;
  return safeEqual(sig, sign(exp));
}
