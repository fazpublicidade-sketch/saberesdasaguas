/* Login simples por senha (ADMIN_PASSWORD na Vercel). Gera um passe assinado válido por 12h. */
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const key = () => createHash("sha256").update(`${process.env.ADMIN_PASSWORD || ""}|${process.env.GITHUB_TOKEN || ""}|bichao`).digest();
const sign = (p) => createHmac("sha256", key()).update(p).digest("base64url");
const same = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };

export function checkPassword(pw) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || typeof pw !== "string") return false;
  return same(createHash("sha256").update(pw).digest("hex"), createHash("sha256").update(real).digest("hex"));
}
export function issueToken() {
  const p = Buffer.from(JSON.stringify({ exp: Date.now() + 12 * 3600e3 })).toString("base64url");
  return `${p}.${sign(p)}`;
}
export function isAuthed(req) {
  if (!process.env.ADMIN_PASSWORD) return false;
  const t = (req.headers.authorization || "").replace(/^Bearer /, "");
  const [p, s] = t.split(".");
  if (!p || !s || !same(s, sign(p))) return false;
  try { return JSON.parse(Buffer.from(p, "base64url").toString()).exp > Date.now(); } catch { return false; }
}
