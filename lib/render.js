/* Monta o HTML da página a partir do content/site.json (blocos). */
import { IMG_RE } from "./schema.js";

const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/* texto com **negrito**, *itálico* e quebra de linha */
const md = (s = "") => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>").replace(/\r?\n/g, "<br>");
const arr = (a) => (Array.isArray(a) ? a : []);
/* muda a cada publicação: força o navegador a baixar o CSS/JS novos */
const V = (process.env.VERCEL_DEPLOYMENT_ID || "dev-" + Date.now().toString(36)).slice(-10);

/* imagem do bloco: vazio = sem imagem; inválida ou ausente = a padrão */
const pic = (v, def) => (v === "" ? "" : typeof v === "string" && IMG_RE.test(v) ? v : def);
const isPhoto = (src) => src.startsWith("/media/");
const heroImg = (b) => pic(b && b.image, "assets/img/bichao-1.webp") || "assets/img/bichao-1.webp";
const attrUrl = (u = "") => (/^(https?:|mailto:|tel:|#)/i.test(u.trim()) ? esc(u.trim()) : "#");

const BX = ["bx--red", "bx--orange", "bx--blue", "bx--pink"];
const boxes = (list, colors, cls = "boxtitle") =>
  `<h2 class="${cls}">${arr(list).map((t, i) => `<span class="bx ${colors[i % colors.length]}">${esc(t)}</span>`).join("")}</h2>`;
const CTA = (label, cls = "btn") => (label ? `<a href="#" class="${cls} js-cta">${esc(label)}</a>` : "");

const POWER_IMG = [["bichao-3", "Cristiane deitada na areia abraçando uma concha"], ["bichao-4", "Cristiane ajoelhada com um tecido azul nos ombros"], ["bichao-2", "Cristiane de braços abertos"]];
const POWER_COLORS = ["power--orange", "power--green", "power--red"];
const EVENT_IMG = [
  ["evento-1", "Cristiane conversando com participantes na praia", "ev--wide"],
  ["evento-4", "Cristiane deitada na grama com uma concha nas mãos", "ev--tall"],
  ["evento-3", "Cristiane sorrindo com um espelho que reflete o mar", ""],
  ["evento-2", "Cristiane sentada na areia entre coqueiros", "ev--wide"],
  ["evento-6", "Cristiane com a prancha sob a lua cheia", ""],
];
// fotos dos eventos: as 5 primeiras têm foto padrão; as outras só aparecem com foto enviada
const evImg = (it, i) => { const d = i < EVENT_IMG.length ? `assets/img/${EVENT_IMG[i][0]}.webp` : ""; return pic(it && it.image, d) || d; };
const TQ = ["tq--red", "tq--blue", "tq--orange"];
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

const R = {
  hero: (b) => `
<section class="hero" id="hero" aria-label="A Bichão do Mar">
  <div class="hero__stage">
    <div class="hero__water" data-l="water"></div>
    <img class="L L--pranchas" src="assets/img/pranchas.webp" alt="" data-l="pranchas">
    <img class="L L--coqueiro" src="assets/img/coqueiro.webp" alt="" data-l="coqueiro">
    <img class="L L--estrela" src="assets/img/estrela-laranja.webp" alt="" data-l="estrela">
    <img class="L L--cobra" src="assets/img/cobra-do-mar.webp" alt="" data-l="cobra">
    <img class="L L--bichao${isPhoto(heroImg(b)) ? " is-up" : ""}" src="${esc(heroImg(b))}" alt="${isPhoto(heroImg(b)) ? "A Bichão do Mar" : "A Bichão do Mar sentada numa cadeira de madeira, de biquíni vermelho e quimono listrado"}" data-l="bichao">
    <img class="L L--buzio" src="assets/img/buzio.webp" alt="" data-l="buzio">
    <img class="L L--peixe" src="assets/img/peixe.webp" alt="" data-l="peixe">
    <img class="L L--estrelamar" src="assets/img/estrela-do-mar.webp" alt="" data-l="estrelamar">
    <h1 class="L L--logo" data-l="logo"><img src="assets/img/logo-concha.webp" alt="A Bichão do Mar"></h1>
    ${b.tag ? `<div class="hero__claim" aria-hidden="true"><span class="tag tag--red">${esc(b.tag)}</span></div>` : ""}
    <div class="hero__reveal">
      <p class="eyebrow">${esc(b.eyebrow)}</p>
      <h2 class="jupiter">${md(b.title)}</h2>
    </div>
  </div>
  <div class="hero__scroll" aria-hidden="true"><span></span>role e mergulhe</div>
</section>`,

  marquee: (b) => {
    const row = arr(b.items).map((t) => `<span>${esc(t)}</span><i>✦</i>`).join("");
    return `
<div class="marquee" aria-hidden="true"><div class="marquee__track">${row}${row}</div></div>`;
  },

  pain: (b) => `
<section class="pain" id="${esc(b.id)}">
  <div class="pain__pin">
    <p class="eyebrow">${esc(b.eyebrow)}</p>
    <p class="pain__text js-words">${esc(b.text)}</p>
  </div>
</section>`,

  call: (b) => `
<section class="call" id="${esc(b.id)}">
  <img class="call__mermaid" src="assets/img/simbolo.webp" alt="" aria-hidden="true">
  <div class="wrap call__grid">
    <div class="call__img reveal-img">
      ${(() => { const src = pic(b.image, "assets/img/bichao-2.webp"); return src ? `<img class="${isPhoto(src) ? "is-photo" : ""}" src="${esc(src)}" alt="" loading="lazy">` : ""; })()}
      <img class="call__star float" src="assets/img/estrela-rosa.webp" alt="" aria-hidden="true" loading="lazy">
    </div>
    <div class="call__copy">
      <p class="eyebrow">${esc(b.eyebrow)}</p>
      ${boxes(b.boxes, ["bx--pink", "bx--orange", "bx--red"])}
      ${b.lead ? `<p class="lead reveal">${md(b.lead)}</p>` : ""}
      ${b.text ? `<p class="reveal">${md(b.text)}</p>` : ""}
    </div>
  </div>
</section>`,

  powers: (b) => `
<section class="powers" id="${esc(b.id)}">
  <div class="powers__pin">
    <header class="powers__head wrap">
      <p class="eyebrow">${esc(b.eyebrow)}</p>
      <h2 class="jupiter">${md(b.title)}</h2>
    </header>
    <div class="powers__stage">
    <div class="powers__track">
      ${arr(b.items).slice(0, 3).map((it, i) => `
      <article class="power ${POWER_COLORS[i]}">
        <span class="power__n">0${i + 1}</span>
        <h3 class="jupiter">${esc(it.title)}</h3>
        <p>${md(it.text)}</p>
        ${(() => { const src = pic(it.image, `assets/img/${POWER_IMG[i][0]}.webp`); return src ? `<img class="${isPhoto(src) ? "is-photo" : ""}" src="${esc(src)}" alt="" loading="lazy" draggable="false">` : ""; })()}
      </article>`).join("")}
      ${b.quote ? `<article class="power power--quote"><p class="jupiter">${esc(b.quote)}</p><span>${esc(b.quoteAuthor)}</span></article>` : ""}
    </div>
    <button class="powers__arrow powers__arrow--prev" type="button" data-dir="-1" aria-label="Cartão anterior"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    <button class="powers__arrow powers__arrow--next" type="button" data-dir="1" aria-label="Próximo cartão"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    </div>
    <div class="powers__bar" aria-hidden="true"><span></span></div>
  </div>
</section>`,

  club: (b) => `
<section class="step1" id="${esc(b.id)}">
  <img class="step1__pranchas parallax" data-speed="-0.15" src="assets/img/pranchas.webp" alt="" aria-hidden="true" loading="lazy">
  <img class="step1__coqueiro parallax" data-speed="0.12" src="assets/img/coqueiro.webp" alt="" aria-hidden="true" loading="lazy">
  <div class="wrap">
    ${b.pill ? `<p class="pill">${esc(b.pill)}</p>` : ""}
    ${b.kickerBefore ? `<p class="step1__kicker reveal">${md(b.kickerBefore)}</p>` : ""}
    ${boxes(b.boxes, ["bx--red", "bx--red", "bx--blue"], "boxtitle boxtitle--big")}
    ${b.kickerAfter ? `<p class="step1__kicker step1__kicker--after reveal">${md(b.kickerAfter)}</p>` : ""}
    ${b.lead ? `<p class="lead reveal step1__lead">${md(b.lead)}</p>` : ""}
    <div class="cards">
      ${arr(b.items).map((c) => `<div class="card reveal"><span class="card__ic">${esc(c.icon)}</span><h3>${esc(c.title)}</h3><p>${md(c.text)}</p></div>`).join("")}
    </div>
    ${b.ctaLabel ? `<div class="midcta reveal"><a href="#oferta" class="btn">${esc(b.ctaLabel)}</a><span>${esc(b.ctaNote)}</span></div>` : ""}
  </div>
</section>`,

  dive: (b) => `
<section class="dive" id="${esc(b.id)}">
  <div class="dive__pin">
    <div class="dive__bg"></div>
    <div class="dive__light"></div>
    <div class="dive__bubbles" aria-hidden="true"></div>
    <img class="dive__baleia" src="assets/img/baleia.webp" alt="" aria-hidden="true" loading="lazy">
    <img class="dive__peixe" src="assets/img/peixe.webp" alt="" aria-hidden="true" loading="lazy">
    <img class="dive__mermaid" src="assets/img/simbolo.webp" alt="" aria-hidden="true" loading="lazy">
    <div class="dive__meter" aria-hidden="true"><span class="dive__depth">0</span>m</div>
    <div class="dive__lines">
      <p class="dive__line">${esc(b.line1)}</p>
      <p class="dive__line">${esc(b.line2)}</p>
      <p class="dive__line dive__line--title"><span class="pill pill--light">${esc(b.pill)}</span><span class="bx bx--pink jupiter">${esc(b.title)}</span></p>
    </div>
  </div>
</section>`,

  ocean: (b) => `
<section class="ocean" id="${esc(b.id)}">
  <div class="wrap ocean__grid">
    <div>
      <p class="ocean__sub reveal">${md(b.sub)}</p>
      ${arr(b.paragraphs).map((p) => `<p class="reveal">${md(p)}</p>`).join("")}
      ${b.ctaLabel ? `<a href="#oferta" class="btn btn--pink reveal">${esc(b.ctaLabel)}</a>` : ""}
    </div>
    <ol class="path">
      ${arr(b.items).map((it, i) => `<li class="path__item reveal"><span>${ROMAN[i] || i + 1}</span><div><h3>${esc(it.title)}</h3><p>${md(it.text)}</p></div></li>`).join("")}
    </ol>
  </div>
  <svg class="wave wave--bottom" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0,64 C240,120 480,0 720,48 C960,96 1200,16 1440,56 L1440,120 L0,120 Z"/></svg>
</section>`,

  forwho: (b) => `
<section class="forwho" id="${esc(b.id)}">
  <div class="wrap">
    <p class="eyebrow center">${esc(b.eyebrow)}</p>
    <h2 class="jupiter center">${md(b.title)}</h2>
    <ul class="checks">${arr(b.items).map((t) => `<li class="reveal">${md(t)}</li>`).join("")}</ul>
    ${b.notText ? `<p class="forwho__not reveal">${md(b.notText)}</p>` : ""}
    ${b.ctaLabel ? `<div class="midcta midcta--center reveal"><a href="#oferta" class="btn">${esc(b.ctaLabel)}</a></div>` : ""}
  </div>
</section>`,

  author: (b, s) => `
<section class="author" id="${esc(b.id)}">
  <div class="wrap author__grid">
    <div class="author__img reveal-img">
      ${(() => { const src = pic(b.image, "assets/img/bichao-1.webp"); return src ? `<img class="${isPhoto(src) ? "is-photo" : ""}" src="${esc(src)}" alt="Cristiane Brosso" loading="lazy">` : ""; })()}
      <img class="author__star float" src="assets/img/estrela-do-mar.webp" alt="" aria-hidden="true" loading="lazy">
    </div>
    <div>
      <p class="eyebrow">${esc(b.eyebrow)}</p>
      <h2 class="jupiter">${esc(b.title)}</h2>
      ${b.lead ? `<p class="lead reveal">${md(b.lead)}</p>` : ""}
      ${arr(b.paragraphs).map((p) => `<p class="reveal">${md(p)}</p>`).join("")}
      ${arr(b.creds).length ? `<ul class="author__creds reveal">${arr(b.creds).map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}
      <div class="author__links reveal">
        ${s.instagram ? `<a class="chip chip--red" href="${attrUrl(s.instagram)}" target="_blank" rel="noopener">Instagram</a>` : ""}
        ${s.youtube ? `<a class="chip chip--orange" href="${attrUrl(s.youtube)}" target="_blank" rel="noopener">Vídeos no YouTube</a>` : ""}
      </div>
    </div>
  </div>
</section>`,

  events: (b, s) => `
<section class="events" id="${esc(b.id)}">
  <div class="wrap">
    <div class="events__head">
      <div>
        <p class="eyebrow">${esc(b.eyebrow)}</p>
        ${boxes(b.boxes, ["bx--orange", "bx--red"])}
      </div>
      <p class="events__intro reveal">${md(b.intro)}</p>
    </div>
    <div class="events__grid">
      ${arr(b.items).map((it, i) => [it, i, evImg(it, i)]).filter(([, , src]) => src).slice(0, 24).map(([it, i, src]) => `<figure class="ev ${EVENT_IMG[i % EVENT_IMG.length][2]} reveal-img"><img src="${esc(src)}" alt="${esc(it.title || "Foto de evento da Bichão do Mar")}" loading="lazy">${it.title || it.text ? `<figcaption>${it.title ? `<strong>${esc(it.title)}</strong>` : ""}${it.text ? `<span>${esc(it.text)}</span>` : ""}</figcaption>` : ""}</figure>`).join("")}
    </div>
    ${b.moreLabel && s.instagram ? `<div class="center events__more reveal"><a class="chip chip--red" href="${attrUrl(s.instagram)}" target="_blank" rel="noopener">${esc(b.moreLabel)}</a></div>` : ""}
  </div>
</section>`,

  testimonials: (b) => `
<section class="testi" id="${esc(b.id)}">
  <img class="testi__estrela float" src="assets/img/estrela-do-mar.webp" alt="" aria-hidden="true" loading="lazy">
  <div class="wrap">
    <p class="eyebrow center">${esc(b.eyebrow)}</p>
    <h2 class="jupiter center testi__title">${md(b.title)}</h2>
    <div class="testi__track">
      ${arr(b.items).map((t, i) => `
      <blockquote class="tq ${TQ[i % 3]} reveal">
        <p>${md(t.text)}</p>
        <footer><span class="tq__av">✦</span><div><strong>${esc(t.name)}</strong><small>${esc(t.detail)}</small></div></footer>
      </blockquote>`).join("")}
    </div>
    ${b.ctaLabel ? `<div class="center testi__cta reveal"><a href="#oferta" class="btn">${esc(b.ctaLabel)}</a></div>` : ""}
  </div>
</section>`,

  oracle: (b) => {
    const c = arr(b.items)[0] || { title: "", text: "", practice: "" };
    return `
<section class="oracle" id="${esc(b.id)}">
  <div class="wrap">
    <p class="pill center-block">${esc(b.pill)}</p>
    <h2 class="jupiter center">${esc(b.title)}</h2>
    <p class="center oracle__intro">${md(b.intro)}</p>
    <div class="oracle__card" aria-live="polite">
      <div class="oracle__inner">
        <div class="oracle__face oracle__back"><img src="assets/img/logo-concha.webp" alt=""><span>toque para tirar uma carta</span></div>
        <div class="oracle__face oracle__front">
          <div class="oracle__bar">Oráculo das Águas <small>carta viva</small></div>
          <h3 class="bx bx--paper jupiter oracle__title">${esc(c.title)}</h3>
          <p class="oracle__msg">“${esc(c.text)}”</p>
          <div class="oracle__practice"><strong>Prática corporal de 30 segundos:</strong><span>${esc(c.practice)}</span></div>
        </div>
      </div>
    </div>
    <div class="center"><button class="btn btn--blue oracle__btn" type="button">${esc(b.buttonLabel)}</button></div>
  </div>
</section>`;
  },

  offer: (b) => `
<section class="offer" id="oferta">
  <div class="wrap">
    <p class="eyebrow center">${esc(b.eyebrow)}</p>
    ${boxes(b.boxes, ["bx--red", "bx--blue"], "boxtitle boxtitle--center")}
    <div class="offer__grid">
      <div class="offer__card reveal">
        <h3 class="jupiter">${esc(b.listTitle)}</h3>
        <ul class="offer__list">${arr(b.items).map((t) => `<li>${md(t)}</li>`).join("")}</ul>
      </div>
      <div class="offer__price reveal">
        ${b.tag ? `<span class="offer__tag">${esc(b.tag)}</span>` : ""}
        ${b.note ? `<p class="offer__date">${md(b.note)}</p>` : ""}
        <p class="offer__label">${esc(b.priceLabel)}</p>
        <p class="offer__value jupiter">R$ <span>${esc(b.price)}</span>${b.priceSuffix ? `<small>${esc(b.priceSuffix)}</small>` : ""}</p>
        ${b.terms ? `<p class="offer__terms">${md(b.terms)}</p>` : ""}
        ${CTA(b.ctaLabel, "btn btn--big btn--block")}
        ${b.scarcity ? `<p class="offer__scarcity"><span class="dot"></span> ${esc(b.scarcity)}</p>` : ""}
      </div>
    </div>
  </div>
</section>`,

  faq: (b) => `
<section class="faq" id="${esc(b.id)}">
  <div class="wrap wrap--narrow">
    <h2 class="jupiter center">${esc(b.title)}</h2>
    ${arr(b.items).map((q) => `<details class="reveal"><summary>${esc(q.title)}</summary><p>${md(q.text)}</p></details>`).join("")}
  </div>
</section>`,

  final: (b) => `
<section class="final" id="vem">
  <img class="final__estrela float" src="assets/img/estrela-laranja.webp" alt="" aria-hidden="true" loading="lazy">
  <img class="final__estrela2 float" src="assets/img/estrela-rosa.webp" alt="" aria-hidden="true" loading="lazy">
  <div class="wrap center">
    <img class="final__logo" src="assets/img/logo-concha.webp" alt="A Bichão do Mar" loading="lazy">
    <h2 class="jupiter final__title">${md(b.title)}</h2>
    ${b.text ? `<p class="final__text">${md(b.text)}</p>` : ""}
    ${CTA(b.ctaLabel, "btn btn--big")}
    ${b.small ? `<p class="final__small">${esc(b.small)}</p>` : ""}
  </div>
</section>`,

  gaia: (b) => `
<section class="gaia" id="${esc(b.id)}">
  <div class="gaia__waves" aria-hidden="true"></div>
  <div class="wrap gaia__grid">
    ${(() => { const src = pic(b.image, "assets/img/gaia.webp"); return src ? `<div class="gaia__img reveal-img"><img src="${esc(src)}" alt="" loading="lazy"></div>` : ""; })()}
    <div class="gaia__txt">
      ${b.pill ? `<p class="pill pill--light">${esc(b.pill)}</p>` : ""}
      <h2 class="gaia__title">${esc(b.title)}</h2>
      ${b.sub ? `<p class="gaia__sub">${esc(b.sub)}</p>` : ""}
      ${b.text ? `<p class="reveal">${md(b.text)}</p>` : ""}
      ${arr(b.items).length ? `<ul class="gaia__list reveal">${arr(b.items).map((t) => `<li>${md(t)}</li>`).join("")}</ul>` : ""}
      ${b.ctaLabel ? `<a href="#" class="btn btn--big gaia__btn js-whats-gaia">${esc(b.ctaLabel)}</a>` : ""}
    </div>
  </div>
</section>`,

  text: (b) => {
    let link = "";
    if (b.ctaLabel) {
      if (b.ctaLink === "url") link = `<a href="${attrUrl(b.ctaUrl)}" class="btn" target="_blank" rel="noopener">${esc(b.ctaLabel)}</a>`;
      else if (b.ctaLink === "whatsapp") link = `<a href="#" class="btn js-whats">${esc(b.ctaLabel)}</a>`;
      else if (b.ctaLink === "#oferta") link = `<a href="#oferta" class="btn">${esc(b.ctaLabel)}</a>`;
      else link = CTA(b.ctaLabel);
    }
    const theme = ["areia", "branca", "vermelho", "azul", "verde"].includes(b.theme) ? b.theme : "areia";
    return `
<section class="tblock tblock--${theme}" id="${esc(b.id)}">
  <div class="wrap wrap--narrow center">
    ${b.eyebrow ? `<p class="eyebrow">${esc(b.eyebrow)}</p>` : ""}
    ${b.title ? `<h2 class="jupiter tblock__title reveal">${md(b.title)}</h2>` : ""}
    ${b.text ? `<p class="tblock__text reveal">${md(b.text)}</p>` : ""}
    ${pic(b.image, "") ? `<img class="tblock__img reveal${isPhoto(b.image) ? " is-photo" : ""}" src="${esc(b.image)}" alt="" loading="lazy">` : ""}
    ${link ? `<div class="reveal">${link}</div>` : ""}
  </div>
</section>`;
  },
};

export function renderPage(content) {
  const s = content.settings || {};
  const blocks = arr(content.blocks);
  const body = blocks.map((b) => (R[b.type] ? R[b.type](b, s) : "")).join("\n");
  const oracle = blocks.find((b) => b.type === "oracle");
  const site = {
    whatsapp: s.whatsapp, whatsMsg: s.whatsMsg, checkoutUrl: s.checkoutUrl,
    gaiaWhatsapp: s.gaiaWhatsapp || s.whatsapp, gaiaMsg: s.gaiaMsg,
    cards: oracle ? arr(oracle.items).map((c) => ({ t: c.title, m: c.text, p: c.practice })) : [],
  };
  const json = JSON.stringify(site).replace(/</g, "\\u003c");
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(s.title)}</title>
<meta name="description" content="${esc(s.description)}">
<link rel="canonical" href="https://saberesdasaguas.com.br/">
<meta property="og:title" content="${esc(s.title)}">
<meta property="og:description" content="${esc(s.description)}">
<meta property="og:url" content="https://saberesdasaguas.com.br/">
<meta property="og:type" content="website">
<meta property="og:image" content="https://saberesdasaguas.com.br/assets/img/og.jpg">
<meta name="theme-color" content="#C62E2A">
<link rel="icon" href="assets/img/simbolo.webp">
<link rel="preload" href="assets/fonts/QTJupiter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/img/logo-concha.webp" as="image">
<link rel="preload" href="${esc(heroImg(blocks.find((x) => x.type === "hero")))}" as="image">
<link rel="stylesheet" href="assets/css/style.css?v=${V}">
</head>
<body>

<header class="nav">
  <a href="#topo" class="nav__brand" aria-label="A Bichão do Mar — início">
    <img src="assets/img/simbolo.webp" alt="" width="60" height="33">
    <span>Centro de Saberes das Águas</span>
  </a>
  <a href="#oferta" class="btn btn--small">${esc(s.navCta || "Entrar no clube")}</a>
</header>

<main id="topo">
${body}
</main>

<footer class="footer">
  <div class="wrap footer__grid">
    <div>
      <p class="footer__name">${esc(s.footerName)}</p>
      <p>Espalhando a Magia do Mar${s.instagram ? ` · <a href="${attrUrl(s.instagram)}" target="_blank" rel="noopener">Instagram</a>` : ""}</p>
    </div>
    <p class="footer__copy">${esc(s.footerCopy)}</p>
  </div>
</footer>

<a class="whats-float js-whats" href="#" aria-label="${esc(s.floatCta)}">
  <span class="whats-float__txt">${esc(s.floatCta)}</span>
  <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1.1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z"/></svg>
</a>

<script>window.SITE = ${json};</script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js"></script>
<script src="assets/js/main.js?v=${V}"></script>
</body>
</html>`;
}
