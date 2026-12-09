import { isAuthed } from "../lib/auth.js";
import { readContent, saveContent, validate } from "../lib/store.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!isAuthed(req)) return res.status(401).json({ error: "Sessão expirada. Entre de novo." });
  try {
    if (req.method === "GET") return res.status(200).json(await readContent());
    if (req.method === "PUT") {
      const { content, sha } = req.body || {};
      const err = validate(content);
      if (err) return res.status(400).json({ error: err });
      return res.status(200).json(await saveContent(content, sha));
    }
    res.status(405).json({ error: "Método não permitido" });
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message || "Erro ao salvar" });
  }
}
