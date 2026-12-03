/* Evolar Aqua4 landingspagina
   Hero: scroll-gestuurde canvas-animatie volgens "How to Build $8K Website Scroll Animations":
   genummerde frames, alles vooraf laden, ScrollTrigger pin + scrub, mobiel/reduced motion = statisch frame. */

// ---------- Instellingen (makkelijk aan te passen) ----------
const FRAME_DIR = "assets/frames/";
const FRAME_NAME = (i) => `f_${String(i).padStart(4, "0")}.webp`;
const FRAME_COUNT_FALLBACK = 145;
const SCROLL_LENGTH = "+=380%";          // hoe lang de hero gepind blijft
const PRODUCT_X = 0.67;                 // horizontale positie van het product op desktop (0..1)
const PRODUCT_SCALE = 0.9;              // framehoogte t.o.v. schermhoogte op desktop
const PRODUCT_URL = "https://www.evolarshop.nl/evolar-aqua4-waterdispenser";
const UTM = "utm_source=aqua4-landing&utm_medium=referral&utm_campaign=schoolopdracht";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobile = () => window.innerWidth < 768;
const staticHero = reduced || isMobile();
document.documentElement.classList.toggle("reduced", reduced);

gsap.registerPlugin(ScrollTrigger);

// ---------- CTA-links met UTM ----------
document.querySelectorAll(".js-cta").forEach((a) => {
  a.href = `${PRODUCT_URL}?${UTM}&utm_content=${a.dataset.cta || "cta"}`;
});

// ---------- Smooth scroll (alleen desktop, geen reduced motion) ----------
let lenis = null;
if (!staticHero && window.Lenis) {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: -70 });
    })
  );
}

// ---------- Loader ----------
const loader = document.getElementById("loader");
const loaderFill = document.getElementById("loaderFill");
const loaderPct = document.getElementById("loaderPct");
function setLoad(p) {
  loaderPct.textContent = Math.round(p * 100);
  loaderFill.setAttribute("y", String(130 - 130 * p));
}
function hideLoader() {
  setLoad(1);
  loader.classList.add("is-done");
  document.body.classList.remove("is-loading");
  ScrollTrigger.refresh();
}

// ---------- Hero sequentie ----------
const canvas = document.getElementById("seqCanvas");
const ctx = canvas.getContext("2d");
const frames = [];
let frameCount = FRAME_COUNT_FALLBACK;
let current = -1;

function sizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(canvas.clientWidth * dpr);
  canvas.height = Math.round(canvas.clientHeight * dpr);
  const keep = current; current = -1; draw(Math.max(keep, 0));
}

function draw(i) {
  i = Math.max(0, Math.min(frameCount - 1, i));
  if (i === current) return;
  const img = frames[i];
  if (!img || !img.complete || !img.naturalWidth) return;
  current = i;
  const cw = canvas.width, ch = canvas.height;
  const iw = img.naturalWidth, ih = img.naturalHeight;
  // Product iets kleiner dan schermhoogte en rechts van het midden, zodat links ruimte is voor de tekst.
  const wide = cw / ch > 1.2;
  const h = ch * (wide ? PRODUCT_SCALE : 1.02), w = h * (iw / ih);
  const cx = cw * (wide ? PRODUCT_X : 0.5);
  const x = Math.round(cx - w / 2), y = Math.round((ch - h) / 2 + ch * (wide ? 0.03 : 0));
  // Randen buiten het frame vullen door de buitenste pixels uit te rekken: naadloze studio-achtergrond.
  const e = 2;
  if (y > 0) ctx.drawImage(img, 0, 0, iw, e, x, 0, w, y + 1);
  if (y + h < ch) ctx.drawImage(img, 0, ih - e, iw, e, x, y + h - 1, w, ch - y - h + 1);
  if (x > 0) {
    ctx.drawImage(img, 0, 0, e, ih, 0, y, x + 1, h);
    if (y > 0) ctx.drawImage(img, 0, 0, e, e, 0, 0, x + 1, y + 1);
    if (y + h < ch) ctx.drawImage(img, 0, ih - e, e, e, 0, y + h - 1, x + 1, ch - y - h + 1);
  }
  if (x + w < cw) {
    const rx = x + w - 1, rw = cw - rx;
    ctx.drawImage(img, iw - e, 0, e, ih, rx, y, rw, h);
    if (y > 0) ctx.drawImage(img, iw - e, 0, e, e, rx, 0, rw, y + 1);
    if (y + h < ch) ctx.drawImage(img, iw - e, ih - e, e, e, rx, y + h - 1, rw, ch - y - h + 1);
  }
  ctx.drawImage(img, x, y, w, h);
}

// Scroll (0..1) naar frame. Iets meer scroll voor het moment waarop het scherm aangaat en het glas vult.
function frameFor(p) {
  return Math.round(p * (frameCount - 1));
}

async function getFrameCount() {
  try {
    const r = await fetch(FRAME_DIR + "count.txt", { cache: "no-store" });
    if (r.ok) { const n = parseInt(await r.text(), 10); if (n > 0) return n; }
  } catch (e) { /* fallback */ }
  return FRAME_COUNT_FALLBACK;
}

function preload() {
  return new Promise((resolve) => {
    let done = 0;
    const tick = () => { done++; setLoad(done / frameCount); if (done === frameCount) resolve(); };
    for (let i = 1; i <= frameCount; i++) {
      const img = new Image();
      img.decoding = "async";
      img.onload = tick;
      img.onerror = tick;
      img.src = FRAME_DIR + FRAME_NAME(i);
      frames.push(img);
    }
  });
}

function initSequence() {
  sizeCanvas();
  draw(0);
  const copies = gsap.utils.toArray(".seq__copy");
  const types = gsap.utils.toArray(".seq__types span");
  const bar = document.getElementById("seqBar");
  const frameLabel = document.getElementById("seqFrame");
  // yPercent neemt de CSS translateY(-50%) over, zodat GSAP er netjes y bovenop kan animeren
  gsap.set(copies, { yPercent: -50 });

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: "#seqStage",
      start: "top top",
      end: SCROLL_LENGTH,
      pin: true,
      scrub: true,
      anticipatePin: 1,
      refreshPriority: 10,
      onUpdate(self) {
        const p = self.progress;
        const f = frameFor(p);
        draw(f);
        bar.style.transform = `scaleX(${p})`;
        frameLabel.textContent = String(f + 1).padStart(3, "0");
        const t = Math.min(3, Math.floor(p * 4));
        types.forEach((el, k) => el.classList.toggle("is-on", k === t));
      },
    },
  });
  // tekstblokken: in en uit op vaste momenten van de scroll
  tl.to(copies[0], { autoAlpha: 0, y: -60, duration: 0.12 }, 0.06)
    .fromTo(copies[1], { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.2)
    .to(copies[1], { autoAlpha: 0, y: -60, duration: 0.08 }, 0.4)
    .fromTo(copies[2], { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.5)
    .to(copies[2], { autoAlpha: 0, y: -60, duration: 0.08 }, 0.68)
    .fromTo(copies[3], { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.1 }, 0.78)
    .to({}, { duration: 0.12 }, 0.88);

  window.addEventListener("resize", () => { if (!isMobile()) sizeCanvas(); });
}

(async function boot() {
  if (staticHero) {
    loader.remove();
    document.body.classList.remove("is-loading");
    return;
  }
  document.body.classList.add("is-loading");
  frameCount = await getFrameCount();
  await preload();
  initSequence();
  ScrollTrigger.sort();
  hideLoader();
})();

// ---------- Navigatie + koopbalk ----------
const nav = document.getElementById("nav");
const buybar = document.getElementById("buybar");
ScrollTrigger.create({
  trigger: ".usps",
  start: "top 70px",
  onEnter: () => nav.classList.add("is-solid"),
  onLeaveBack: () => nav.classList.remove("is-solid"),
});
ScrollTrigger.create({
  trigger: ".usps",
  start: "top bottom",
  endTrigger: "#bestel",
  end: "top 80%",
  onToggle: (self) => buybar.classList.toggle("is-on", self.isActive),
});
if (staticHero) nav.classList.add("is-solid");

// ---------- Reveal ----------
if (!reduced) {
  ScrollTrigger.batch(".reveal", {
    start: "top 88%",
    once: true,
    onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08 }),
  });
}

// ---------- Tellers ----------
const nf = new Intl.NumberFormat("nl-NL");
document.querySelectorAll(".count").forEach((el) => {
  const to = parseFloat(el.dataset.to);
  const dec = parseInt(el.dataset.dec || "0", 10);
  const fmt = (v) => (dec ? v.toFixed(dec).replace(".", ",") : el.dataset.sep ? nf.format(Math.round(v)) : Math.round(v));
  if (reduced) { el.textContent = fmt(to); return; }
  const o = { v: 0 };
  ScrollTrigger.create({
    trigger: el, start: "top 90%", once: true,
    onEnter: () => gsap.to(o, { v: to, duration: 1.6, ease: "power2.out", onUpdate: () => (el.textContent = fmt(o.v)) }),
  });
});

// ---------- Tap-configurator ----------
const TEMPS = [
  [45, "Lauw, direct drinkbaar"],
  [50, "Lauwwarm, met citroen"],
  [60, "Warm drinkwater"],
  [70, "Milde groene thee"],
  [80, "Groene thee"],
  [85, "Oolong en witte thee"],
  [95, "Zwarte thee en kruidenthee"],
];
const LEVEL = { 150: 30, 300: 56, 500: 84, 1000: 96 };
const state = { type: "koud", fizz: "laag", temp: 4, ml: 300 };
const $ = (s) => document.querySelector(s);
const glass = $("#glass"), liquid = $("#liquid"), stream = $("#stream"), bubbles = $("#bubbles");
const outL = $("#outL"), outR = $("#outR");

function pressed(group, btn) {
  group.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
}
function label() {
  if (state.type === "warm") return `${TEMPS[state.temp][0]} °C`;
  if (state.type === "bruisend") return `Bruis ${state.fizz}`;
  if (state.type === "stil") return "Kamertemp.";
  return "Gekoeld";
}
function makeBubbles(n) {
  bubbles.innerHTML = "";
  for (let i = 0; i < n; i++) {
    const b = document.createElement("i");
    b.style.setProperty("--x", `${8 + Math.random() * 84}%`);
    b.style.setProperty("--s", `${3 + Math.random() * 5}px`);
    b.style.setProperty("--d", `${1.4 + Math.random() * 2}s`);
    b.style.setProperty("--dl", `${-Math.random() * 3}s`);
    b.style.setProperty("--w", `${-6 + Math.random() * 12}px`);
    bubbles.appendChild(b);
  }
}
function render() {
  const cold = state.type === "koud" || state.type === "bruisend";
  glass.className = `glass is-${state.type}`;
  glass.style.left = cold ? "35%" : "65%";
  stream.style.left = cold ? "35%" : "65%";
  document.querySelectorAll(".opt").forEach((o) => (o.hidden = o.dataset.for !== state.type));
  const b1000 = document.querySelector('#mlSeg [data-ml="1000"]');
  b1000.hidden = state.type !== "stil";
  if (state.type !== "stil" && state.ml === 1000) { state.ml = 500; pressed($("#mlSeg"), $('#mlSeg [data-ml="500"]')); }
  makeBubbles(state.type === "bruisend" ? (state.fizz === "hoog" ? 34 : 14) : 0);
  $("#screenType").textContent = state.type[0].toUpperCase() + state.type.slice(1);
  $("#screenVal").textContent = `${label()} · ${state.ml} ml`;
  const t = TEMPS[state.temp];
  $("#tempOut").textContent = `${t[0]} °C`;
  $("#tempUse").textContent = t[1];
  $("#tempRange").setAttribute("aria-valuetext", `${t[0]} °C, ${t[1].toLowerCase()}`);
  $("#tapCaption").textContent = cold
    ? `Blauw lampje links: ${state.type} water, ${state.ml} ml.`
    : `Rood lampje rechts: ${state.type === "warm" ? `${t[0]} °C` : "stil water op kamertemperatuur"}, ${state.ml} ml.`;
  outL.className = "outlet outlet--l";
  outR.className = "outlet outlet--r";
}
let pourTl = null;
function pour() {
  const cold = state.type === "koud" || state.type === "bruisend";
  const out = cold ? outL : outR;
  if (pourTl) pourTl.kill();
  const glassRect = glass.getBoundingClientRect();
  const machineRect = glass.parentElement.getBoundingClientRect();
  const streamTop = stream.offsetTop;
  const fall = glassRect.top - machineRect.top - streamTop + glassRect.height * (1 - LEVEL[state.ml] / 100) + 4;
  const dur = reduced ? 0.01 : 0.6 + state.ml / 600;
  pourTl = gsap.timeline()
    .add(() => out.classList.add(cold ? "is-on-cold" : "is-on-hot"))
    .set(liquid, { height: "0%" })
    .fromTo(stream, { height: 0, opacity: 1 }, { height: Math.max(fall, 40), duration: 0.25, ease: "power1.in" })
    .to(liquid, { height: `${LEVEL[state.ml]}%`, duration: dur, ease: "power1.inOut" }, "<0.15")
    .to(stream, { opacity: 0, duration: 0.2 })
    .add(() => out.classList.remove("is-on-cold", "is-on-hot"));
}
$("#typeSeg").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  state.type = b.dataset.type; pressed(e.currentTarget, b); render(); pour();
});
$("#fizzSeg").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  state.fizz = b.dataset.fizz; pressed(e.currentTarget, b); render();
});
$("#mlSeg").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  state.ml = parseInt(b.dataset.ml, 10); pressed(e.currentTarget, b); render(); pour();
});
$("#tempRange").addEventListener("input", (e) => { state.temp = parseInt(e.target.value, 10); render(); });
$("#tempRange").addEventListener("change", pour);
$("#pourBtn").addEventListener("click", pour);
render();
ScrollTrigger.create({ trigger: "#tap", start: "top 55%", once: true, onEnter: pour });

// ---------- Vervangt vier apparaten ----------
const mmq = gsap.matchMedia();
mmq.add("(min-width: 861px) and (prefers-reduced-motion: no-preference)", () => {
  const cards = gsap.utils.toArray(".rcard");
  const tl = gsap.timeline({
    scrollTrigger: { trigger: "#vervangt", start: "top top", end: "+=140%", pin: true, scrub: 0.6 },
  });
  cards.forEach((c, i) => tl.to(c, { "--strike": 1, duration: 0.3, ease: "power2.out" }, i * 0.22));
  tl.to(cards, {
    x: (i) => [1.5, 0.5, -0.5, -1.5][i] * (cards[0].offsetWidth + 18),
    scale: 0.4, autoAlpha: 0, duration: 0.6, ease: "power2.in", stagger: 0.04,
  }, ">0.1")
    .fromTo(".replace__result", { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(1.6)" }, "<0.35");
});
mmq.add("(max-width: 860px)", () => {
  gsap.utils.toArray(".rcard").forEach((c) =>
    ScrollTrigger.create({ trigger: c, start: "top 70%", once: true, onEnter: () => gsap.to(c, { "--strike": 1, duration: 0.5 }) })
  );
});

// ---------- Filter-visualisatie (deeltjes stoppen bij het membraan) ----------
(function filterViz() {
  const cv = document.getElementById("filterCanvas");
  const c = cv.getContext("2d");
  const COLORS = ["#c9a26b", "#8fa3b3", "#d36d6d", "#e8871e"];
  let W = 0, H = 0, dpr = 1, parts = [], running = false, raf = 0;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function spawn(init) {
    const dirt = Math.random() < 0.35;
    return {
      x: Math.random() * W, y: init ? Math.random() * H * 0.45 : -10,
      vy: 0.6 + Math.random() * 1.1, r: dirt ? 2 + Math.random() * 2.5 : 1.4 + Math.random() * 1.6,
      dirt, col: dirt ? COLORS[(Math.random() * 4) | 0] : "rgba(150,210,255,.85)", life: 1, wob: Math.random() * 6.28,
    };
  }
  function step() {
    c.clearRect(0, 0, W, H);
    const mem = H * 0.48;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      p.wob += 0.04;
      p.x += Math.sin(p.wob) * 0.3;
      if (p.dirt && p.y > mem - 6) { p.y = mem - 6 + Math.sin(p.wob * 3); p.life -= 0.012; }
      else p.y += p.vy * (p.y > mem ? 1.4 : 1);
      if (p.y > H + 10 || p.life <= 0) parts[i] = spawn(false);
      c.globalAlpha = Math.max(p.life, 0);
      c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.283); c.fillStyle = p.col; c.fill();
      if (p.dirt) { c.shadowBlur = 0; }
    }
    c.globalAlpha = 1;
    if (running) raf = requestAnimationFrame(step);
  }
  function start() { if (running) return; running = true; step(); }
  function stop() { running = false; cancelAnimationFrame(raf); }
  resize();
  parts = Array.from({ length: Math.round((W * H) / 2600) }, () => spawn(true));
  window.addEventListener("resize", resize);
  if (reduced) { step(); return; }
  new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(cv);
})();

// ---------- Reservoir / vaste aansluiting ----------
(function supplyTabs() {
  const wrap = document.querySelector(".supply__toggle");
  const tabs = [...wrap.querySelectorAll('[role="tab"]')];
  function select(tab, focus) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      panel.hidden = !on;
      if (on && !reduced) gsap.fromTo(panel.children, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power3.out" });
    });
    wrap.classList.toggle("is-right", tab === tabs[1]);
    if (focus) tab.focus();
    ScrollTrigger.refresh();
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); select(tabs[(i + 1) % 2], true); }
    });
  });
})();

// ---------- Afmetingen: maatlijnen tekenen ----------
ScrollTrigger.create({
  trigger: ".dims__viz", start: "top 70%", once: true,
  onEnter: () => {
    gsap.to(".dl", { strokeDashoffset: 0, duration: reduced ? 0 : 1.2, ease: "power2.inOut", stagger: 0.2 });
    gsap.to(".dims__tag", { autoAlpha: 1, duration: 0.4, delay: reduced ? 0 : 1, stagger: 0.15 });
  },
});

// ---------- Slot: lichte parallax ----------
if (!reduced) {
  gsap.to(".final__bg img", { yPercent: 8, scale: 1.02, ease: "none", scrollTrigger: { trigger: ".final", start: "top bottom", end: "bottom top", scrub: true } });
}

window.addEventListener("load", () => ScrollTrigger.refresh());

// ---------- Sfeerband parallax ----------
if (!reduced) {
  gsap.fromTo(".band__img", { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: ".band", start: "top bottom", end: "bottom top", scrub: true } });
}
