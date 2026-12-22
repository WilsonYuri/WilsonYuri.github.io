const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const save = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
let lang = detectLanguage(), filter = "all", group = "challenge", parts = [];
const t = k => TEXT[lang][k] ?? TEXT.en[k];

/* ---------- 3D part ---------- */
const main = new Part($("#part"), { interactive: true });
const fmt = (n, d = 0) => new Intl.NumberFormat(lang, { maximumFractionDigits: d }).format(n);
function readout() {
  for (const id of ["hub", "bore", "hole"]) {
    const i = $("#" + id); main.size[id] = +i.value;
    i.previousElementSibling.textContent = (id === "hub" ? "" : "Ø ") + i.value + " mm";
    i.style.setProperty("--p", (i.value - i.min) / (i.max - i.min) * 100 + "%");
  }
  $("#mass").textContent = fmt(main.mass()) + " g";
}
$$(".controls input").forEach(i => i.addEventListener("input", readout));
$("#mode").addEventListener("click", () => { main.wantDrawing = !main.wantDrawing; modeLabel(); });
function modeLabel() { const b = $("#mode"); b.setAttribute("aria-pressed", main.wantDrawing); b.dataset.i18n = main.wantDrawing ? "toSolid" : "toDrawing"; b.textContent = t(b.dataset.i18n); }

/* ---------- Projects ---------- */
function filters() {
  $("#filters").innerHTML = ["all", "it", "code", "cad"].map(f => `<button type="button" data-f="${f}" aria-pressed="${f === filter}">${t(f)}</button>`).join("");
  groups();
}
/* Clicking CAD opens a second row: challenges or personal projects. */
function groups() {
  $("#groups").classList.toggle("open", filter === "cad"); $("#groups").inert = filter !== "cad";
  $("#groups div").innerHTML = ["challenge", "personal"].map(g => `<button type="button" data-g="${g}" aria-pressed="${g === group}">${t(g)}</button>`).join("");
}
const swap = () => document.startViewTransition && !REDUCED.matches ? document.startViewTransition(cards) : cards();
$("#groups").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; group = b.dataset.g;
  $$("#groups button").forEach(x => x.setAttribute("aria-pressed", x === b)); swap();
});
$("#filters").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; filter = b.dataset.f;
  $$("#filters button").forEach(x => x.setAttribute("aria-pressed", x === b));
  groups(); swap();
});
/* The exported CAD parts: one viewer, one button per part. */
let viewer = null, chosen = 3, measuring = false;
function gallery(p) {
  viewer ||= new Viewer();
  const a = document.createElement("article"); a.className = "gallery"; a.dataset.type = p.type; a.style.viewTransitionName = "card-" + PROJECTS.indexOf(p);
  a.innerHTML = `<div class="view"><div class="view-stage"></div><div class="view-tools"><div role="group" aria-label="${t("views")}">${["iso", "front", "side", "top"].map(v => `<button type="button" data-v="${v}">${t(v)}</button>`).join("")}<button type="button" data-v="measure">${t("measure")}</button></div><div class="zoom" role="group" aria-label="Zoom"><button type="button" data-z="0.8" aria-label="${t("zoomOut")}">−</button><button type="button" data-z="1.25" aria-label="${t("zoomIn")}">+</button></div></div></div>
    <div class="gallery-text"><span class="tag">${t(p.type)}</span><h3></h3><p></p><div class="picks" role="group" aria-label="${t("parts")}"></div><dl class="spec" aria-live="polite"></dl></div>`;
  a.querySelector("h3").textContent = p.title[lang] || p.title.en; a.querySelector(".gallery-text p").textContent = p.text[lang] || p.text.en;
  if (p.link) { const l = document.createElement("a"); l.className = "source"; l.href = p.link; l.target = "_blank"; l.rel = "noopener"; l.textContent = t("source"); a.querySelector(".gallery-text p").after(l); }
  const stage = a.querySelector(".view-stage");
  if (viewer.ok) { viewer.c.setAttribute("aria-label", t("partLabel")); stage.append(viewer.c); } else { stage.textContent = t("noWebgl"); a.querySelector(".view-tools").remove(); }
  /* Measurements: the drawing of the chosen part takes the place of the 3D view. */
  const sheet = document.createElement("div"); sheet.className = "sheet"; stage.append(sheet);
  const units = document.createElement("div"); units.className = "units"; units.setAttribute("role", "group"); units.setAttribute("aria-label", t("units")); stage.append(units);
  units.innerHTML = ["mm", "inch"].map(u => `<button type="button" data-u="${u}">${t(u)}</button>`).join("");
  units.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; Design.inch = b.dataset.u === "inch"; measure(false); specs(); });
  let drawnAt = 0;
  const measure = (replay = true) => {
    units.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", (b.dataset.u === "inch") === Design.inch));
    a.classList.toggle("measuring", measuring); a.querySelector("[data-v=measure]")?.setAttribute("aria-pressed", measuring);
    drawnAt = stage.clientWidth; if (!measuring || !drawnAt) return;
    if (replay) sheet.classList.remove("drawn"); sheet.classList.toggle("stack", drawnAt < 640); sheet.innerHTML = Design.sheet(MODELS[chosen], drawnAt, 520, false); sheet.getBoundingClientRect(); sheet.classList.add("drawn");
  };
  new ResizeObserver(() => { if (stage.clientWidth !== drawnAt) measure(); }).observe(stage);
  const picks = a.querySelector(".picks");
  picks.innerHTML = MODELS.map((m, i) => `<button type="button" data-i="${i}">${m.code}<small>${t("tier")} ${m.tier}</small></button>`).join("");
  /* Size and volume follow the chosen unit. */
  const specs = () => {
    const m = MODELS[chosen], n = v => new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(v), time = (p.minutes || {})[m.code];
    const rows = [[t("size"), m.size.map(v => Design.num(v)).join(" × ") + (Design.inch ? " in" : " mm")], [t("volume"), Design.inch ? n(m.volume / 16.387) + " in³" : n(m.volume) + " cm³"]]; if (time) rows.push([t("time"), time + " min"]);
    a.querySelector(".spec").innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
  };
  const pick = i => {
    chosen = i;
    picks.querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-pressed", j === i)); viewer.show(MODELS[i]); measure(); specs();
  };
  picks.addEventListener("click", e => { const b = e.target.closest("button"); if (b) pick(+b.dataset.i); });
  a.querySelector(".view-tools")?.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.z) return viewer.zoomBy(+b.dataset.z);
    const on = b.dataset.v === "measure"; if (on !== measuring) { measuring = on; measure(); } if (!on) viewer.view(b.dataset.v); });
  pick(chosen); return a;
}
function cards() {
  const list = PROJECTS.filter(p => filter === "all" || p.type === filter && (filter !== "cad" || (p.group || "personal") === group)), box = $("#cards");
  box.textContent = ""; parts = [];
  if (!list.length) { const p = document.createElement("p"); p.className = "empty"; p.textContent = t(filter === "it" ? "emptyIt" : filter === "cad" && group === "personal" ? "emptyPersonal" : "empty"); box.append(p); return; }
  for (const p of list) {
    if (p.visual === "models") { box.append(gallery(p)); continue; }
    const a = document.createElement("article"); a.className = "card"; a.dataset.type = p.type;
    a.style.viewTransitionName = "card-" + PROJECTS.indexOf(p);
    a.innerHTML = `<div class="shot"></div><div class="card-text"><span class="tag">${t(p.type)}</span><h3></h3><p></p></div>`;
    a.querySelector("h3").textContent = p.title[lang] || p.title.en;
    a.querySelector("p").textContent = p.text[lang] || p.text.en;
    const shot = a.querySelector(".shot");
    if (p.image) { const i = new Image(); i.src = p.image; i.alt = p.title[lang] || p.title.en; i.loading = "lazy"; shot.append(i); }
    else if (p.visual === "part") {
      const c = document.createElement("canvas"); c.setAttribute("aria-hidden", "true"); shot.append(c);
      const m = new Part(c); m.size = { hub: 18, bore: 44, hole: 12 }; m.shown = { ...m.size }; m.wantDrawing = true; m.drawing = 1; parts.push(m);
      a.addEventListener("pointerenter", () => m.wantDrawing = false); a.addEventListener("pointerleave", () => m.wantDrawing = true);
    } else if (p.visual === "tiles") {
      const u = document.createElement("ul"); u.className = "tiles"; for (const x of p.tiles[lang] || p.tiles.en) { const l = document.createElement("li"); l.textContent = x; u.append(l); } shot.append(u);
    } else if (p.visual === "snippet") { const c = document.createElement("pre"); c.textContent = p.snippet; shot.append(c); }
    else shot.innerHTML = `<b aria-hidden="true">${[..."</>"].map(l => `<i>${l.replace("<", "&lt;")}</i>`).join("")}</b>`;
    if (p.link) { const l = document.createElement("a"); l.className = "btn small"; l.href = p.link; l.textContent = t("open"); a.querySelector(".card-text").append(l); }
    a.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse" || REDUCED.matches) return; const r = a.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      a.style.setProperty("--rx", (0.5 - y) * 5 + "deg"); a.style.setProperty("--ry", (x - 0.5) * 5 + "deg"); a.style.setProperty("--x", x);
    });
    a.addEventListener("pointerleave", () => { a.style.setProperty("--rx", "0deg"); a.style.setProperty("--ry", "0deg"); a.style.setProperty("--x", .5); });
    box.append(a);
  }
}

/* ---------- Contact ---------- */
function links() {
  $("#links").innerHTML = "";
  for (const [k, v] of Object.entries(LINKS)) {
    const li = document.createElement("li"), a = document.createElement(v ? "a" : "div"), s = document.createElement("span"), d = document.createElement("small");
    s.textContent = k === "email" ? t("email") : { linkedin: "LinkedIn", github: "GitHub" }[k];
    d.textContent = v ? v.replace(/^https?:\/\/(www\.)?/, "") : t("missing");
    if (v) { a.href = k === "email" ? "mailto:" + v : v; if (k !== "email") { a.target = "_blank"; a.rel = "noopener"; } }
    a.append(s, d); li.append(a); $("#links").append(li);
  }
}

/* ---------- Language ---------- */
function applyLanguage() {
  root.lang = lang === "pt" ? "pt-BR" : lang;
  $$("[data-i18n]").forEach(e => e.textContent = t(e.dataset.i18n));
  $$("[data-i18n-label]").forEach(e => e.setAttribute("aria-label", t(e.dataset.i18nLabel)));
  $("#langs").innerHTML = Object.keys(TEXT).map(l => `<button type="button" data-l="${l}" aria-pressed="${l === lang}">${l.toUpperCase()}</button>`).join("");
  $("#statement").innerHTML = t("statement").split(" ").map(w => `<span>${w}</span>`).join(" ");
  for (const id of ["facts", "skills"]) {
    $("#" + id).innerHTML = t(id).map(([k, v, w]) => `<div><dt>${k}</dt><dd>${v}${w ? `<small>${w}</small>` : ""}</dd></div>`).join("");
  }
  filters(); cards(); links(); readout(); onScroll();
}
$("#langs").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || b.dataset.l === lang) return;
  lang = b.dataset.l; save("lang", lang); applyLanguage(); $(`#langs [data-l="${lang}"]`).focus();
});

/* ---------- Theme: follows the device until the visitor picks the other one ---------- */
const light = matchMedia("(prefers-color-scheme: light)"), system = () => light.matches ? "light" : "dark";
function setTheme(v) {
  root.dataset.theme = v; $('meta[name="theme-color"]').content = v === "dark" ? "#0e2b49" : "#ecd9b9";
  [main, ...parts, viewer].forEach(p => { if (p) { p.theme(); p.render(); } });
}
$("#theme").addEventListener("click", e => {
  const v = root.dataset.theme === "dark" ? "light" : "dark"; save("theme", v === system() ? null : v);
  if (!document.startViewTransition || REDUCED.matches) return setTheme(v);
  const r = e.currentTarget.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  root.classList.add("wipe");
  const vt = document.startViewTransition(() => setTheme(v));
  vt.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(Math.max(x, innerWidth - x), innerHeight)}px at ${x}px ${y}px)`] },
    { duration: 650, easing: "cubic-bezier(.65,0,.2,1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
  vt.finished.finally(() => root.classList.remove("wipe"));
});
light.addEventListener("change", () => { let s; try { s = localStorage.getItem("theme"); } catch (e) {} if (!s) setTheme(system()); });

/* ---------- Name: letters widen near the pointer ---------- */
const REST = 84, name = $("#name");
$$(".word").forEach(w => w.innerHTML = [...w.textContent].map(c => `<span>${c}</span>`).join(""));
const letters = $$(".word span").map((el, i) => ({ el, w: REDUCED.matches ? REST : 62, i }));
let pointer = null, nameRaf = 0, born = performance.now();
function nameTick() {
  nameRaf = 0; let moving = false; const age = performance.now() - born, size = parseFloat(getComputedStyle(name).fontSize);
  const goals = letters.map(o => {
    if (pointer) { const r = o.el.getBoundingClientRect(), d = Math.hypot(pointer[0] - r.left - r.width / 2, (pointer[1] - r.top - r.height / 2) * .8); return 66 + 59 * Math.exp(-((d / (size * .85)) ** 2)); }
    return age < 200 + o.i * 45 ? 62 : REST;
  });
  letters.forEach((o, i) => { const d = goals[i] - o.w; if (Math.abs(d) > .1) { o.w += d * .13; moving = true; } o.el.style.fontVariationSettings = `"wdth" ${o.w.toFixed(2)}`; });
  if (moving || age < 1000) wake();
}
const wake = () => { if (!nameRaf) nameRaf = requestAnimationFrame(nameTick); };
if (!REDUCED.matches) {
  name.addEventListener("pointermove", e => { pointer = [e.clientX, e.clientY]; wake(); });
  ["pointerleave", "pointercancel"].forEach(n => name.addEventListener(n, () => { pointer = null; wake(); }));
}
addEventListener("resize", wake); document.fonts?.ready.then(wake); wake();

/* ---------- Scroll ---------- */
function onScroll() {
  const max = root.scrollHeight - innerHeight; $("#progress").style.transform = `scaleX(${max > 0 ? clamp(scrollY / max, 0, 1) : 0})`;
  const s = $("#statement"), r = s.getBoundingClientRect(), p = clamp((innerHeight * .92 - r.top) / (innerHeight * .5), 0, 1), w = s.children;
  for (let i = 0; i < w.length; i++) w[i].classList.toggle("on", REDUCED.matches || p * w.length > i);
}
let ticking = false;
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); } }, { passive: true });
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" });
$$(".reveal").forEach(e => seen.observe(e));

/* ---------- Buttons lean toward the pointer ---------- */
$$("[data-magnet]").forEach(b => {
  b.addEventListener("pointermove", e => { if (e.pointerType !== "mouse" || REDUCED.matches) return; const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .16}px ${(e.clientY - r.top - r.height / 2) * .25}px`; });
  b.addEventListener("pointerleave", () => b.style.translate = "");
});
applyLanguage();
