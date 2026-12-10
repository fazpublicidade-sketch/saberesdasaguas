/* Servidor local que imita a Vercel (páginas estáticas + /api). Uso:
   LOCAL_CONTENT=1 ADMIN_PASSWORD=teste node scripts/dev.js  → http://localhost:5174 */
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg" };
const PORT = process.env.PORT || 5174;

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  let p = url.pathname;
  if (p === "/") p = "/api/page";
  if (p.startsWith("/media/")) { req.query = { name: p.slice(7) }; p = "/api/media"; }
  if (p.startsWith("/api/")) {
    let body = "";
    for await (const c of req) body += c;
    try { req.body = body ? JSON.parse(body) : undefined; } catch { req.body = undefined; }
    res.status = (c) => { res.statusCode = c; return res; };
    res.json = (o) => { res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(o)); };
    res.send = (s) => res.end(s);
    const mod = await import(`../api/${p.slice(5)}.js?t=${Date.now()}`).catch(() => null);
    if (!mod) { res.statusCode = 404; return res.end("not found"); }
    return mod.default(req, res);
  }
  if (p.endsWith("/")) p += "index.html";
  else if (!extname(p)) p += "/index.html";
  const file = normalize(join(root, decodeURIComponent(p)));
  if (!file.startsWith(normalize(root))) { res.statusCode = 403; return res.end(); }
  try {
    const data = await readFile(file);
    res.setHeader("Content-Type", types[extname(file)] || "application/octet-stream");
    res.end(data);
  } catch { res.statusCode = 404; res.end("not found"); }
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
