/* A página do site: monta o HTML com os textos mais recentes do GitHub. */
import { renderPage } from "../lib/render.js";
import { readContent, readBundled } from "../lib/store.js";

export default async function handler(req, res) {
  let content;
  try { ({ content } = await readContent()); }
  catch { content = await readBundled(); } // se o GitHub falhar, usa a cópia publicada junto do site
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=30, stale-while-revalidate=600");
  res.status(200).send(renderPage(content));
}
