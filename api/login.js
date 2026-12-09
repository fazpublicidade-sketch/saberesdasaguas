import { checkPassword, issueToken } from "../lib/auth.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Método não permitido" });
  if (!process.env.ADMIN_PASSWORD) return res.status(500).json({ error: "ADMIN_PASSWORD não configurada na Vercel" });
  if (!checkPassword(req.body?.password)) {
    await new Promise((r) => setTimeout(r, 1200)); // freia tentativas
    return res.status(401).json({ error: "Senha incorreta" });
  }
  res.status(200).json({ token: issueToken() });
}
