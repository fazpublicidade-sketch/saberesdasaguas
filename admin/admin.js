import { TYPES, SETTINGS_FIELDS, newTextBlock, BRAND_IMAGES } from "/lib/schema.js";

const $ = (q) => document.querySelector(q);
const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "value") el.value = v ?? "";
    else if (v !== false && v != null) el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...kids.flat().filter((k) => k != null && k !== false));
  return el;
};

let token = sessionStorage.getItem("painel-token") || "";
let data = null, sha = null, sel = "settings", dirty = false;

/* ---------- API ---------- */
async function api(path, opts = {}) {
  const r = await fetch(path, { ...opts, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...(opts.headers || {}) } });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && path !== "/api/login") { logout(j.error); throw new Error(j.error); }
  if (!r.ok) throw new Error(j.error || `Erro ${r.status}`);
  return j;
}

function status(msg, cls = "") { const s = $("#status"); s.textContent = msg; s.className = "top__status " + cls; }
function markDirty() { dirty = true; $("#saveBtn").disabled = false; status("Alterações não salvas", "dirty"); }
window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

/* ---------- login ---------- */
$("#pwEye").addEventListener("click", () => {
  const show = $("#pw").type === "password";
  $("#pw").type = show ? "text" : "password";
  $("#pwEye").setAttribute("aria-pressed", String(show));
  $("#pwEye").setAttribute("aria-label", show ? "Esconder senha" : "Mostrar senha");
  $("#pw").focus();
});
$("#loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("#loginErr").textContent = ""; $("#loginErr").classList.remove("is-info");
  try {
    const j = await api("/api/login", { method: "POST", body: JSON.stringify({ password: $("#pw").value }) });
    token = j.token; sessionStorage.setItem("painel-token", token);
    $("#pw").value = ""; $("#pw").type = "password"; $("#pwEye").setAttribute("aria-pressed", "false");
    await load();
  } catch (err) { $("#loginErr").textContent = err.message; }
});
$("#logoutBtn").addEventListener("click", () => {
  if (dirty && !confirm("Você tem alterações não salvas. Sair mesmo assim?")) return;
  dirty = false; data = null;
  logout("Você saiu do painel.");
  $("#loginErr").classList.add("is-info");
});
function logout(msg) {
  token = ""; sessionStorage.removeItem("painel-token");
  $("#app").hidden = true; $("#login").hidden = false;
  if (msg) $("#loginErr").textContent = msg;
}

async function load() {
  const j = await api("/api/content");
  data = j.content; sha = j.sha; dirty = false;
  $("#login").hidden = true; $("#app").hidden = false;
  $("#saveBtn").disabled = true; status("Tudo salvo", "ok");
  render();
}

/* ---------- salvar ---------- */
$("#saveBtn").addEventListener("click", async () => {
  const b = $("#saveBtn");
  b.disabled = true; status("Salvando…");
  try {
    const j = await api("/api/content", { method: "PUT", body: JSON.stringify({ content: data, sha }) });
    sha = j.sha; dirty = false;
    status("Salvo! O site atualiza em até 1 minuto.", "ok");
  } catch (err) { b.disabled = false; status(err.message, "err"); }
});

/* ---------- lista lateral ---------- */
function renderList() {
  const list = $("#blockList");
  list.replaceChildren(...data.blocks.map((b, i) =>
    h("li", {}, h("button", { type: "button", class: "side__item" + (sel === b.id ? " is-sel" : ""), onclick: () => select(b.id) },
      h("span", { class: "side__n" }, String(i + 1)),
      h("span", {}, b.name || TYPES[b.type]?.label || b.type, h("small", {}, TYPES[b.type]?.label || ""))))));
  document.querySelector('[data-sel="settings"]').classList.toggle("is-sel", sel === "settings");
}
document.querySelector('[data-sel="settings"]').addEventListener("click", () => select("settings"));
function select(id) {
  sel = id; render();
  if (innerWidth <= 820) $("#editor").scrollIntoView({ behavior: "smooth" }); else window.scrollTo({ top: 0 });
}

$("#addBtn").addEventListener("click", () => {
  const nb = newTextBlock();
  const i = data.blocks.findIndex((b) => b.id === sel);
  data.blocks.splice(i >= 0 ? i + 1 : data.blocks.length, 0, nb);
  sel = nb.id; markDirty(); render();
});

/* ---------- campos ---------- */
const inputFor = (f, obj, key, onChange) => {
  const set = (v) => { obj[key] = v; markDirty(); onChange?.(); };
  if (f.kind === "select") return h("select", { onchange: (e) => set(e.target.value) },
    f.options.map(([v, l]) => h("option", { value: v, ...(obj[key] === v ? { selected: true } : {}) }, l)));
  if (f.kind === "text") return h("textarea", { value: obj[key], oninput: (e) => set(e.target.value) });
  return h("input", { type: "text", value: obj[key], oninput: (e) => set(e.target.value) });
};
const field = (f, obj, onChange) => f.kind === "image" ? imageField(f, obj) : h("label", { class: "f" }, h("span", {}, f.label), inputFor(f, obj, f.key, onChange));

/* ---------- imagens ---------- */
const srcUrl = (v) => (v && v.startsWith("assets/") ? "/" + v : v);

/* reduz a foto no navegador antes de enviar (máx. 1600 px) */
async function shrink(file) {
  const bmp = await createImageBitmap(file).catch(() => { throw new Error("Não consegui abrir essa foto. Use JPG ou PNG (fotos .HEIC do iPhone: exporte como JPG)."); });
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = Object.assign(document.createElement("canvas"), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  let blob = await new Promise((r) => c.toBlob(r, "image/webp", 0.85));
  if (!blob || blob.type !== "image/webp") blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
  return new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
}

function imageField(f, obj) {
  const v = obj[f.key];
  const msg = h("small", { class: "imgf__msg" });
  const input = h("input", { type: "file", accept: "image/jpeg,image/png,image/webp", hidden: true, onchange: async (e) => {
    const file = e.target.files[0]; if (!file) return;
    msg.textContent = "Enviando foto…"; msg.className = "imgf__msg";
    try {
      const data64 = await shrink(file);
      const j = await api("/api/upload", { method: "POST", body: JSON.stringify({ data: data64 }) });
      obj[f.key] = j.src; markDirty(); render();
      status("Foto enviada. Clique em Salvar alterações para publicar.", "dirty");
    } catch (err) { msg.textContent = err.message; msg.className = "imgf__msg err"; }
  } });
  return h("div", { class: "f imgf" },
    h("span", {}, f.label),
    h("div", { class: "imgf__row" },
      h("div", { class: "imgf__prev" }, v ? h("img", { src: srcUrl(v), alt: "" }) : h("em", {}, v === "" ? "Sem imagem" : "Imagem padrão")),
      h("div", { class: "imgf__btns" },
        h("button", { type: "button", class: "b b--primary b--small", onclick: () => input.click() }, "⬆ Enviar foto do computador"),
        h("button", { type: "button", class: "b b--ghost b--small", onclick: () => openGallery((src) => { obj[f.key] = src; markDirty(); render(); }) }, "Escolher da galeria"),
        f.required ? null : h("button", { type: "button", class: "b b--danger b--small", disabled: v === "", onclick: () => { obj[f.key] = ""; markDirty(); render(); } }, "Sem imagem"),
        msg)),
    input);
}

async function openGallery(onPick) {
  const close = () => dlg.remove();
  const grid = (list) => h("div", { class: "gal__grid" }, list.map((it) =>
    h("button", { type: "button", class: "gal__item", title: it.label || "", onclick: () => { onPick(it.src); close(); } },
      h("img", { src: srcUrl(it.src), alt: it.label || "", loading: "lazy" }), it.label ? h("small", {}, it.label) : null)));
  const sent = h("div", {}, h("p", { class: "gal__empty" }, "Carregando…"));
  const dlg = h("div", { class: "gal", onclick: (e) => { if (e.target === dlg) close(); } },
    h("div", { class: "gal__box", role: "dialog", "aria-modal": "true", "aria-label": "Galeria de imagens" },
      h("header", {}, h("strong", {}, "Escolha uma imagem"), h("button", { type: "button", class: "icon", onclick: close, "aria-label": "Fechar" }, "✕")),
      h("h3", {}, "Fotos enviadas pelo painel"), sent,
      h("h3", {}, "Fotos e ilustrações da marca"), grid(BRAND_IMAGES)));
  document.body.append(dlg);
  try {
    const j = await api("/api/upload");
    sent.replaceChildren(j.files.length ? grid(j.files.map((src) => ({ src }))) : h("p", { class: "gal__empty" }, "Nenhuma foto enviada ainda."));
  } catch (err) { sent.replaceChildren(h("p", { class: "gal__empty" }, err.message)); }
}

const move = (a, i, d) => { const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; markDirty(); render(); };

function listGroup(f, obj) {
  obj[f.key] = Array.isArray(obj[f.key]) ? obj[f.key] : [];
  const a = obj[f.key];
  return h("div", { class: "group" },
    h("header", {}, h("span", {}, f.label), h("button", { type: "button", class: "b b--ghost b--small", onclick: () => { a.push(""); markDirty(); render(); } }, "+ Incluir")),
    a.map((v, i) => h("div", { class: "row" },
      f.long ? h("textarea", { value: v, oninput: (e) => { a[i] = e.target.value; markDirty(); } })
             : h("input", { type: "text", value: v, oninput: (e) => { a[i] = e.target.value; markDirty(); } }),
      h("button", { type: "button", class: "icon", title: "Subir", disabled: i === 0, onclick: () => move(a, i, -1) }, "↑"),
      h("button", { type: "button", class: "icon", title: "Descer", disabled: i === a.length - 1, onclick: () => move(a, i, 1) }, "↓"),
      h("button", { type: "button", class: "icon", title: "Excluir", onclick: () => { if (confirm("Excluir este item?")) { a.splice(i, 1); markDirty(); render(); } } }, "✕"))));
}

function itemsGroup(f, obj) {
  obj[f.key] = Array.isArray(obj[f.key]) ? obj[f.key] : [];
  const a = obj[f.key];
  const full = f.max && a.length >= f.max;
  return h("div", { class: "group" },
    h("header", {}, h("span", {}, f.label + (f.max ? ` (até ${f.max})` : "")),
      full ? null : h("button", { type: "button", class: "b b--ghost b--small", onclick: () => { a.push(Object.fromEntries(f.itemFields.map((x) => [x.key, ""]))); markDirty(); render(); } }, "+ Incluir")),
    a.map((it, i) => h("div", { class: "card" },
      h("header", {}, h("span", {}, `${i + 1}. ${it[f.itemFields[0].key] || it[f.itemFields[1]?.key] || ""}`.slice(0, 60)),
        h("button", { type: "button", class: "icon", title: "Subir", disabled: i === 0, onclick: () => move(a, i, -1) }, "↑"),
        h("button", { type: "button", class: "icon", title: "Descer", disabled: i === a.length - 1, onclick: () => move(a, i, 1) }, "↓"),
        h("button", { type: "button", class: "icon", title: "Excluir", onclick: () => { if (confirm("Excluir este item?")) { a.splice(i, 1); markDirty(); render(); } } }, "✕")),
      f.itemFields.map((sf) => field(sf, it)))));
}

const TIP = h("p", { class: "tip" }, "Dica: use ", h("b", {}, "**palavra**"), " para negrito, ", h("i", {}, "*palavra*"), " para itálico e Enter para quebrar linha.");

/* ---------- editor ---------- */
function render() {
  renderList();
  const ed = $("#editor");
  if (sel === "settings") {
    ed.replaceChildren(...[
      h("div", { class: "ed__head" }, h("h2", {}, "Links e configurações")),
      h("p", { class: "tip" }, "Com o link de checkout preenchido, os botões de compra levam direto para ele. Vazio, levam para o WhatsApp."),
      SETTINGS_FIELDS.map((f) => field(f, data.settings))].flat());
    return;
  }
  const i = data.blocks.findIndex((b) => b.id === sel);
  if (i < 0) { sel = "settings"; return render(); }
  const b = data.blocks[i], t = TYPES[b.type];
  ed.replaceChildren(...[
    h("div", { class: "ed__head" },
      h("div", { style: "flex:1" }, h("h2", {}, `Bloco ${i + 1}`), h("p", { class: "ed__type" }, t.label)),
      h("div", { class: "ed__tools" },
        h("button", { type: "button", class: "b b--ghost b--small", disabled: i === 0, onclick: () => move(data.blocks, i, -1) }, "↑ Subir bloco"),
        h("button", { type: "button", class: "b b--ghost b--small", disabled: i === data.blocks.length - 1, onclick: () => move(data.blocks, i, 1) }, "↓ Descer bloco"),
        h("button", { type: "button", class: "b b--danger b--small", onclick: () => {
          if (!confirm(`Excluir o bloco “${b.name}” do site?\n\nSe salvar e se arrepender, a agência consegue recuperar pelo histórico.`)) return;
          data.blocks.splice(i, 1); sel = data.blocks[Math.min(i, data.blocks.length - 1)]?.id || "settings"; markDirty(); render();
        } }, "Excluir bloco"))),
    TIP,
    t.fields.map((f) => f.kind === "list" ? listGroup(f, b) : f.kind === "items" ? itemsGroup(f, b) : field(f, b)),
    h("details", { class: "namebox" },
      h("summary", {}, "Nome deste bloco na lista do painel (não aparece no site)"),
      field({ key: "name", label: "Nome na lista à esquerda", kind: "line" }, b, renderList))].flat());
}

/* entra direto se já tiver sessão */
if (token) load().catch(() => {});
