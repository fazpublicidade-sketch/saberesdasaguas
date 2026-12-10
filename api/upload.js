/* Envio de fotos pelo painel (POST) e lista das fotos já enviadas (GET). */
import { isAuthed } from "../lib/auth.js";
import { saveMedia, listMedia, sniff } from "../lib/store.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!isAuthed(req)) return res.status(401).json({ error: "Sessão expirada. Entre de novo." });
  try {
    if (req.method === "GET") return res.status(200).json({ files: (await listMedia()).map((n) => `/media/${n}`) });
    if (req.method !== "POST") return res.status(405).json({ error: "Método não permitido" });
    const b64 = String(req.body?.data || "").replace(/^data:[^,]+,/, "");
    const buf = Buffer.from(b64, "base64");
    if (!buf.length) return res.status(400).json({ error: "Arquivo vazio" });
    if (buf.length > 3_000_000) return res.status(413).json({ error: "Foto grande demais (máx. 3 MB)" });
    const ext = sniff(buf);
    if (!ext) return res.status(400).json({ error: "Formato não aceito. Use JPG, PNG ou WEBP." });
    const name = `${new Date().toISOString().slice(0, 10)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    await saveMedia(name, buf);
    res.status(200).json({ src: `/media/${name}` });
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message || "Erro ao enviar a foto" });
  }
}
