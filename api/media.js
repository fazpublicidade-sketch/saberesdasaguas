/* Entrega as fotos enviadas pelo painel: /media/<nome> */
import { readMedia, MEDIA_NAME, mimeOf } from "../lib/store.js";

export default async function handler(req, res) {
  const name = (req.query?.name || new URL(req.url, "http://x").searchParams.get("name") || req.url.split("?")[0].split("/").pop() || "").toLowerCase();
  if (!MEDIA_NAME.test(name)) return res.status(404).send("not found");
  const buf = await readMedia(name).catch(() => null);
  if (!buf) { res.setHeader("Cache-Control", "no-store"); return res.status(404).send("not found"); }
  res.setHeader("Content-Type", mimeOf(name));
  res.setHeader("Cache-Control", "public, max-age=31536000, s-maxage=31536000, immutable");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.status(200).send(buf);
}
