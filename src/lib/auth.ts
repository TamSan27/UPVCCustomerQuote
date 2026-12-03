// Single-user sign in. The defaults can be replaced in .env.local with APP_USER, APP_PASSWORD and APP_SECRET.
import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "upvc_session";
export const SESSION_SECONDS = 12 * 60 * 60;

const user = () => process.env.APP_USER || "owner";
const password = () => process.env.APP_PASSWORD || "owner1234";
const sign = (text: string) => createHmac("sha256", process.env.APP_SECRET || `${user()}:${password()}`).update(text).digest("hex");
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export const checkLogin = (name: unknown, pass: unknown) =>
  typeof name === "string" && typeof pass === "string" && same(sign(`${name}\n${pass}`), sign(`${user()}\n${password()}`));

// "<expiry>.<signature>", so the cookie cannot be extended or made up without the secret
export const createSession = (now = Date.now()) => {
  const expires = String(now + SESSION_SECONDS * 1000);
  return `${expires}.${sign(expires)}`;
};

export function validSession(value: string | undefined, now = Date.now()) {
  const [expires, signature] = (value ?? "").split(".");
  return !!signature && Number(expires) > now && same(signature, sign(expires));
}
