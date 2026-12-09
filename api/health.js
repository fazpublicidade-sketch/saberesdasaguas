/* Diagnóstico sem revelar segredos: diz só se as variáveis existem e se o GitHub aceita a chave. */
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const repo = process.env.GITHUB_REPO || "fazpublicidade-sketch/saberesdasaguas";
  let github = "sem chave";
  if (process.env.GITHUB_TOKEN) {
    const r = await fetch(`https://api.github.com/repos/${repo}`, { headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "User-Agent": "saberesdasaguas-painel", Accept: "application/vnd.github+json" } });
    const j = r.ok ? await r.json() : {};
    github = r.ok ? (j.permissions?.push ? "ok, pode salvar" : "ok, mas sem permissão de escrita") : `recusada (${r.status})`;
  }
  res.status(200).json({ senha: Boolean(process.env.ADMIN_PASSWORD), github });
}
