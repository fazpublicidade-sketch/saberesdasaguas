/* Onde os textos ficam guardados: no próprio repositório do GitHub (content/site.json).
   Sem banco de dados: cada "Salvar" do painel vira um commit, com histórico. */
import { readFile, writeFile } from "node:fs/promises";
import { TYPES } from "./schema.js";

const REPO = process.env.GITHUB_REPO || "fazpublicidade-sketch/saberesdasaguas";
const BRANCH = process.env.GITHUB_BRANCH || "main";
const PATH = "content/site.json";
const LOCAL = new URL("../content/site.json", import.meta.url);
const useLocal = () => process.env.LOCAL_CONTENT === "1"; // só para testar no computador

const gh = (path, init = {}) =>
  fetch(`https://api.github.com/repos/${REPO}/${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "saberesdasaguas-painel",
      ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
      ...(init.headers || {}),
    },
  });

export async function readBundled() {
  return JSON.parse(await readFile(LOCAL, "utf8"));
}

/* lê a versão mais recente: { content, sha } */
export async function readContent() {
  if (useLocal()) return { content: await readBundled(), sha: "local" };
  const r = await gh(`contents/${PATH}?ref=${BRANCH}`, { cache: "no-store" });
  if (!r.ok) throw new Error(`GitHub respondeu ${r.status}`);
  const j = await r.json();
  return { content: JSON.parse(Buffer.from(j.content, "base64").toString("utf8")), sha: j.sha };
}

export async function saveContent(content, sha) {
  const text = JSON.stringify(content, null, 2) + "\n";
  if (useLocal()) { await writeFile(LOCAL, text, "utf8"); return { sha: "local" }; }
  if (!process.env.GITHUB_TOKEN) throw Object.assign(new Error("GITHUB_TOKEN não configurado na Vercel"), { status: 500 });
  const r = await gh(`contents/${PATH}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: "Painel: textos do site atualizados", content: Buffer.from(text, "utf8").toString("base64"), sha, branch: BRANCH }),
  });
  if (r.status === 409 || r.status === 422) throw Object.assign(new Error("O conteúdo mudou em outro lugar. Recarregue o painel."), { status: 409 });
  if (!r.ok) throw Object.assign(new Error(`GitHub respondeu ${r.status}`), { status: 502 });
  const j = await r.json();
  return { sha: j.content.sha };
}

/* confere o formato antes de salvar */
export function validate(c) {
  if (!c || typeof c !== "object" || !c.settings || !Array.isArray(c.blocks)) return "Formato inválido";
  if (c.blocks.length > 60) return "Blocos demais";
  if (JSON.stringify(c).length > 400_000) return "Conteúdo grande demais";
  const ids = new Set();
  for (const b of c.blocks) {
    if (!b || !TYPES[b.type]) return "Tipo de bloco desconhecido";
    if (typeof b.id !== "string" || !/^[a-z0-9-]{1,40}$/.test(b.id) || ids.has(b.id)) return "Identificador de bloco inválido";
    ids.add(b.id);
  }
  for (const k of ["checkoutUrl", "instagram", "youtube"]) {
    const v = c.settings[k];
    if (v && !/^https:\/\/[^\s"'<>]+$/i.test(v)) return `O link “${k}” precisa começar com https://`;
  }
  for (const k of ["whatsapp", "gaiaWhatsapp"]) {
    if (c.settings[k] && !/^\d{10,15}$/.test(c.settings[k])) return "O WhatsApp deve ter só números, com 55 e DDD";
  }
  return null;
}

/* ---------- fotos enviadas pelo painel: ficam em media/ no repositório ---------- */
const MEDIA_DIR = new URL("../media/", import.meta.url);
export const MEDIA_NAME = /^[a-z0-9-]{1,60}\.(webp|jpg|png)$/;
const MIME = { webp: "image/webp", jpg: "image/jpeg", png: "image/png" };
export const mimeOf = (name) => MIME[name.split(".").pop()];

/* confere pelos primeiros bytes que é mesmo uma imagem */
export function sniff(buf) {
  if (buf.length > 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf[0] === 0x89 && buf.toString("ascii", 1, 4) === "PNG") return "png";
  return null;
}

export async function saveMedia(name, buf) {
  if (useLocal()) {
    const { mkdir } = await import("node:fs/promises");
    await mkdir(MEDIA_DIR, { recursive: true });
    await writeFile(new URL(name, MEDIA_DIR), buf);
    return;
  }
  if (!process.env.GITHUB_TOKEN) throw Object.assign(new Error("GITHUB_TOKEN não configurado na Vercel"), { status: 500 });
  const r = await gh(`contents/media/${name}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: `Painel: foto ${name}`, content: buf.toString("base64"), branch: BRANCH }),
  });
  if (!r.ok) throw Object.assign(new Error(`GitHub respondeu ${r.status} ao guardar a foto`), { status: 502 });
}

export async function readMedia(name) {
  if (useLocal()) return readFile(new URL(name, MEDIA_DIR));
  const r = await gh(`contents/media/${name}?ref=${BRANCH}`, { headers: { Accept: "application/vnd.github.raw" } });
  if (!r.ok) return null;
  return Buffer.from(await r.arrayBuffer());
}

export async function listMedia() {
  if (useLocal()) {
    const { readdir } = await import("node:fs/promises");
    return (await readdir(MEDIA_DIR).catch(() => [])).filter((n) => MEDIA_NAME.test(n)).sort().reverse();
  }
  const r = await gh(`contents/media?ref=${BRANCH}`);
  if (r.status === 404) return [];
  if (!r.ok) throw new Error(`GitHub respondeu ${r.status}`);
  return (await r.json()).map((f) => f.name).filter((n) => MEDIA_NAME.test(n)).sort().reverse();
}
