/* ==========================================================
   A Bichão do Mar · animações de scroll
   ========================================================== */

/* ---- CONFIGURAÇÃO: vem do painel (content/site.json → window.SITE) ---- */
const SITE = window.SITE || {};
const waLink = (num, msg) => `https://wa.me/${num || ""}?text=${encodeURIComponent(msg || "")}`;
const setLink = (a, href) => { a.href = href; a.target = "_blank"; a.rel = "noopener"; };
const $ = (q) => document.querySelector(q);

document.querySelectorAll(".js-whats").forEach((a) => setLink(a, waLink(SITE.whatsapp, SITE.whatsMsg)));
document.querySelectorAll(".js-whats-gaia").forEach((a) => setLink(a, waLink(SITE.gaiaWhatsapp, SITE.gaiaMsg)));
/* botões de compra: checkout se houver, senão WhatsApp */
document.querySelectorAll(".js-cta").forEach((a) => {
  setLink(a, SITE.checkoutUrl ? SITE.checkoutUrl : waLink(SITE.whatsapp, SITE.whatsMsg));
});

/* ---- Oráculo (funciona mesmo sem GSAP) ---- */
const CARDS = SITE.cards || [];
const card = $(".oracle__card");
const btn = $(".oracle__btn");
let last = -1;
function drawCard() {
  if (!CARDS.length) return;
  let i;
  do { i = Math.floor(Math.random() * CARDS.length); } while (i === last && CARDS.length > 1);
  last = i;
  const fill = () => {
    card.querySelector(".oracle__title").textContent = CARDS[i].t;
    card.querySelector(".oracle__msg").textContent = `“${CARDS[i].m}”`;
    card.querySelector(".oracle__practice span").textContent = CARDS[i].p;
  };
  if (card.classList.contains("is-open")) {
    card.classList.remove("is-open");
    setTimeout(() => { fill(); card.classList.add("is-open"); }, 650);
  } else { fill(); card.classList.add("is-open"); }
}
if (card) { card.addEventListener("click", drawCard); btn?.addEventListener("click", drawCard); }

/* ---- bolhas do mergulho ---- */
const bubbles = $(".dive__bubbles");
for (let i = 0; bubbles && i < 26; i++) {
  const b = document.createElement("i");
  const s = 4 + Math.random() * 16;
  Object.assign(b.style, { width: s + "px", height: s + "px", left: Math.random() * 100 + "%", animationDuration: 6 + Math.random() * 10 + "s", animationDelay: -Math.random() * 16 + "s" });
  bubbles.appendChild(b);
}

/* ---- texto palavra a palavra ---- */
document.querySelectorAll(".js-words").forEach((el) => {
  el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" ");
});

/* ==========================================================
   GSAP
   ========================================================== */
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!window.gsap || !window.ScrollTrigger || reduce) {
  document.querySelectorAll(".pain__text .w").forEach((w) => (w.style.opacity = 1));
  document.querySelectorAll(".dive__line").forEach((l) => (l.style.opacity = 1));
} else {
  gsap.registerPlugin(ScrollTrigger);
  /* celular: a barra de endereço some/aparece e muda a altura — não recalcular os pins por isso */
  ScrollTrigger.config({ ignoreMobileResize: true });
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  /* scroll suave (Lenis) — no toque mantém o scroll nativo do celular */
  if (window.Lenis) {
    const lenis = (window.lenis = new Lenis({ lerp: 0.09, smoothWheel: true, syncTouch: false, gestureOrientation: "both" }));
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) =>
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        if (id.length > 1 && document.querySelector(id)) { e.preventDefault(); lenis.scrollTo(id, { offset: -60 }); }
      })
    );
  }

  /* nav + botão flutuante */
  ScrollTrigger.create({
    start: "top -80",
    onUpdate: (s) => {
      const y = s.scroll();
      $(".nav")?.classList.toggle("is-solid", y > window.innerHeight * 1.6);
      // some na seção do Águas de Gaia, que tem o próprio botão
      const g = $(".gaia")?.getBoundingClientRect();
      const inGaia = g ? g.top < window.innerHeight * 0.6 && g.bottom > 0 : false;
      $(".whats-float")?.classList.toggle("is-on", y > window.innerHeight * 2 && !inGaia);
      $(".hero__scroll")?.classList.toggle("is-hidden", y > 60);
    },
  });

  if ($('.hero')) {
/* ---------- HERO: entrada da colagem ---------- */
  const L = (n) => `[data-l="${n}"]`;
  const intro = gsap.timeline({ defaults: { ease: "back.out(1.6)", duration: 1 } });
  intro
    .from(L("water"), { xPercent: 100, duration: 1.1, ease: "power3.out" })
    .from(L("bichao"), { y: 160, opacity: 0, duration: 1.2, ease: "power3.out" }, "-=.7")
    .from(L("logo"), { scale: 0, rotation: -25, transformOrigin: "50% 60%" }, "-=.8")
    .from([L("estrela"), L("buzio"), L("estrelamar")], { scale: 0, rotation: 90, stagger: 0.12 }, "-=.6")
    .from([L("coqueiro"), L("pranchas")], { y: 120, opacity: 0, stagger: 0.1, ease: "power3.out" }, "-=.8")
    .from([L("cobra"), L("peixe")], { x: 160, opacity: 0, stagger: 0.12, ease: "power3.out" }, "-=.8")
    .from(".hero__claim", { y: 30, opacity: 0, duration: 0.6 }, "-=.4");

  /* "respiração" contínua dos elementos */
  gsap.to(L("estrela"), { rotation: "+=14", duration: 5, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 2 });
  gsap.to(L("estrelamar"), { rotation: "-=18", duration: 6, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 2 });
  gsap.to(L("peixe"), { y: -12, duration: 2.4, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 2 });
  gsap.to(L("buzio"), { y: -10, rotation: 4, duration: 3.2, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 2 });

  /* parallax no mouse (desktop) */
  if (matchMedia("(pointer:fine)").matches) {
    const depth = { estrela: 26, buzio: 22, peixe: 30, estrelamar: 34, coqueiro: 12, pranchas: 8, cobra: 16, logo: 10, bichao: 5 };
    const movers = Object.entries(depth).map(([k, d]) => ({ d, x: gsap.quickTo(L(k) , "x", { duration: 1, ease: "power3" }), y: gsap.quickTo(L(k), "y", { duration: 1, ease: "power3" }) }));
    window.addEventListener("mousemove", (e) => {
      if (window.scrollY > window.innerHeight) return;
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      movers.forEach((m) => { m.x(-nx * m.d); m.y(-ny * m.d); });
    });
  }

  /* ---------- HERO: scroll desmonta a colagem e revela a promessa ---------- */
  const heroTl = gsap.timeline({
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom bottom", scrub: 1 },
    defaults: { ease: "none" },
  });
  const portrait = matchMedia("(max-aspect-ratio: 1/1)").matches;
  heroTl
    .to(L("logo"), portrait ? { yPercent: -150, rotation: -10 } : { yPercent: -70, xPercent: -40, scale: 0.6, rotation: -14 }, 0)
    .to(L("estrela"), { yPercent: -160, rotation: 220, scale: 1.4 }, 0)
    .to(L("coqueiro"), { xPercent: -140, rotation: -18 }, 0)
    .to(L("pranchas"), { xPercent: -160, yPercent: 40, rotation: -30 }, 0)
    .to(L("buzio"), { xPercent: 120, yPercent: -110, rotation: 50 }, 0)
    .to(L("cobra"), { xPercent: 160, rotation: 20 }, 0)
    .to(L("peixe"), { xPercent: 180, yPercent: -40 }, 0)
    .to(L("estrelamar"), { yPercent: 160, rotation: 260 }, 0)
    .to(L("water"), { xPercent: 100 }, 0)
    .to(L("bichao"), { scale: 1.12, yPercent: 6 }, 0)
    .to(".hero__claim", { opacity: 0, y: 40 }, 0)
    .to(".hero__stage", { "--red": 1, duration: 0.35 }, 0.55)
    .to(".hero__reveal", { opacity: 1, duration: 0.3 }, 0.7)
    .from(".hero__reveal h2", { scale: 0.7, duration: 0.3 }, 0.7);

  }

  if ($('.pain')) {
/* ---------- DOR: palavras acendem ---------- */
  gsap.to(".pain__text .w", {
    opacity: 1, stagger: 0.1, ease: "none",
    /* começa a acender quando a seção ainda está entrando, termina antes de soltar */
    scrollTrigger: { trigger: ".pain", start: "top 65%", end: "bottom 140%", scrub: true },
  });

  }

  if ($('.call')) {
/* ---------- CHAMADO: a sereia nada pela tela ---------- */
  gsap.to(".call__mermaid", {
    x: "150vw", y: 120, rotation: 8, ease: "none",
    scrollTrigger: { trigger: ".call", start: "top bottom", end: "bottom top", scrub: 1 },
  });

  }

  /* caixas de título entram uma a uma */
  gsap.utils.toArray(".boxtitle").forEach((bt) => {
    gsap.from(bt.querySelectorAll(".bx"), {
      xPercent: -30, opacity: 0, rotation: -6, stagger: 0.15, duration: 0.8, ease: "back.out(1.7)",
      scrollTrigger: { trigger: bt, start: "top 82%" },
    });
  });

  if ($('.powers')) {
/* ---------- PODERES: scroll horizontal ---------- */
  const mm = gsap.matchMedia();
  mm.add("(min-width: 701px)", () => { /* no celular os cards ficam empilhados */
    const track = document.querySelector(".powers__track");
    const dist = () => track.scrollWidth - innerWidth;
    const bar = $(".powers__bar span");
    const arrows = document.querySelectorAll(".powers__arrow");
    const tw = gsap.to(track, {
      x: () => -dist(), ease: "none",
      scrollTrigger: {
        trigger: ".powers", pin: ".powers__pin", start: "top top", end: () => "+=" + dist(), scrub: 1, invalidateOnRefresh: true,
        onUpdate: (s) => {
          if (bar) bar.style.width = (s.progress * 100).toFixed(1) + "%";
          arrows[0] && (arrows[0].disabled = s.progress < 0.01);
          arrows[1] && (arrows[1].disabled = s.progress > 0.99);
        },
      },
    });
    const st = tw.scrollTrigger;
    /* o deslocamento lateral é igual ao vertical: andar X px para o lado = rolar X px */
    const go = (y, immediate) => (window.lenis ? lenis.scrollTo(y, { immediate, duration: 0.9 }) : window.scrollTo({ top: y, behavior: immediate ? "auto" : "smooth" }));
    const clamp = (y) => Math.min(Math.max(y, st.start), st.end);
    const step = () => { const c = track.querySelector(".power"); return c ? c.offsetWidth + parseFloat(getComputedStyle(track).gap || 0) : 400; };
    const onArrow = (e) => go(clamp(st.start + st.progress * (st.end - st.start) + step() * +e.currentTarget.dataset.dir));
    arrows.forEach((a) => a.addEventListener("click", onArrow));
    /* arrastar com o mouse */
    let drag = null;
    const down = (e) => { if (e.button !== 0) return; drag = { x: e.clientX, y: window.scrollY }; track.classList.add("is-drag"); };
    const move = (e) => { if (!drag) return; go(clamp(drag.y - (e.clientX - drag.x) * 1.2), true); };
    const up = () => { drag = null; track.classList.remove("is-drag"); };
    track.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => { arrows.forEach((a) => a.removeEventListener("click", onArrow)); track.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
  });

  mm.add("(max-width: 700px)", () => {
    gsap.utils.toArray(".power").forEach((el) =>
      gsap.from(el, { y: 60, rotation: 2, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } })
    );
  });

  }

  if ($('.dive')) {
/* ---------- MERGULHO ---------- */
  const depthEl = document.querySelector(".dive__depth");
  const diveTl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: ".dive", start: "top top", end: "bottom bottom", scrub: 1,
      onUpdate: (s) => (depthEl.textContent = Math.round(s.progress * 108)),
    },
  });
  const lines = gsap.utils.toArray(".dive__line");
  diveTl
    .to(".dive__bg", { backgroundPosition: "50% 100%", duration: 1 }, 0)
    .to(".dive__light", { opacity: 1, duration: 0.25 }, 0.15)
    .to(".dive__light", { opacity: 0, duration: 0.2 }, 0.7)
    .fromTo(lines[0], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.08 }, 0.02)
    .to(lines[0], { opacity: 0, y: -40, duration: 0.08 }, 0.22)
    .fromTo(lines[1], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.08 }, 0.3)
    .to(lines[1], { opacity: 0, y: -40, duration: 0.08 }, 0.5)
    .to(".dive__mermaid", { left: "120%", top: "60%", rotation: 10, duration: 0.5 }, 0.15)
    .to(".dive__peixe", { left: "-40%", duration: 0.45 }, 0.35)
    .to(".dive__baleia", { top: "-70%", duration: 0.6 }, 0.45)
    .fromTo(lines[2], { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.12 }, 0.72);

  }

  /* ---------- reveals genéricos ---------- */
  gsap.utils.toArray(".reveal").forEach((el) => {
    gsap.from(el, { y: 50, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
  });
  gsap.utils.toArray(".reveal-img").forEach((el) => {
    gsap.from(el, { clipPath: "inset(100% 0 0 0)", duration: 1.3, ease: "power4.out", scrollTrigger: { trigger: el, start: "top 80%" } });
    gsap.from(el.querySelector("img"), { scale: 1.25, duration: 1.6, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 80%" } });
  });
  gsap.utils.toArray(".parallax").forEach((el) => {
    gsap.to(el, { yPercent: parseFloat(el.dataset.speed) * 200, ease: "none", scrollTrigger: { trigger: el.closest("section"), start: "top bottom", end: "bottom top", scrub: true } });
  });

  if ($('.final')) {
/* CTA final: logo pulsa ao entrar */
  gsap.from(".final__logo", { scale: 0.3, rotation: -30, opacity: 0, duration: 1.2, ease: "elastic.out(1,.6)", scrollTrigger: { trigger: ".final", start: "top 70%" } });

  }

  if ($('.gaia')) {
/* Águas de Gaia: título sobe como onda, círculos d'água deslizam */
  gsap.from(".gaia__title, .gaia__sub", { y: 60, opacity: 0, duration: 1, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".gaia", start: "top 70%" } });
  gsap.to(".gaia__waves", { backgroundPosition: "0 -160px", ease: "none", scrollTrigger: { trigger: ".gaia", start: "top bottom", end: "bottom top", scrub: true } });

  }

  window.addEventListener("load", () => ScrollTrigger.refresh());
}
