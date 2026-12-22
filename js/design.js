/* The Design section: one measured sheet per part, drawn as SVG from drawings.js.
   Dimensions are in mm, measured on the models. y points up.
   h / v: horizontal / vertical dimension, [from, to, side, distance]. a: along two points. l: note with a leader, [x, y, right px, up px, text, optional x of the bend]. */
const DIMENSIONS = {
  "24-01-01": {
    front: { h: [[-32.5, 32.5, "bottom"], [-32.5, -2.5, "top"]], v: [[-31, 31, "left"], [-31, -16, "right"]] },
    top: { l: [[28.25, 10.25, 26, 24, "R14.5"]] }, side: { h: [[-14.5, 14.5, "bottom"]] }
  },
  "25-01-02": {
    front: { h: [[-40.5, 40.5, "bottom"], [-40.5, -20.5, "top"]], v: [[-10, 10, "left"], [-10, -3, "right", 0, -10.5]], a: [[-19.6, 13.37, -7.04, 10]], l: [[-8.6, 4.2, 30, 0, "15°"]] },
    top: { v: [[-30, 30, "left"]], l: [[38.45, 27.95, 22, 22, "R7"]] }, side: {}
  },
  "25-08-09": {
    top: { h: [[-15, 15, "top"], [-15, -13.4, "bottom"]], v: [[-27.5, 27.5, "left"]], l: [[12.65, 25.15, 26, 20, "R8"]] },
    front: { v: [[-3.5, 3.5, "left"], [-3.5, -1.9, "right"]] }, side: {}
  },
  "25-01-04": {
    top: { h: [[-140, 140, "top"]], v: [[-120, 120, "left"], [-87.5, 87.5, "right"]], l: [[-131.2, -78.7, 26, 20, "4 × Ø25", -84], [-158.1, -114.1, 30, -24, "R20"]] },
    front: { h: [[-164, 164, "bottom"]], v: [[-71, 71, "left"], [-71, -61, "right"]], l: [[63.6, 44.6, 26, 20, "R90"], [-40, 50.3, 24, -40, "R80"]] }, side: {}
  },
  "25-02-01": {
    top: { h: [[-29.6, 29.6, "top"], [0, 17, "bottom"]], v: [[-47.6, 47.6, "left"], [0, 17, "right"]], l: [[21.6, 38.6, 44, 26, "15 × Ø13"], [24.45, -42.45, 26, -20, "R17.6"]] },
    front: { v: [[-1, 1, "left"]] }, side: {}
  }
};
const Design = {
  part: 3, inch: false,
  num(v) { return new Intl.NumberFormat(lang, { maximumFractionDigits: this.inch ? 2 : 1 }).format(this.inch ? v / 25.4 : v); },
  text(s) { return s.endsWith("°") ? s : s.replace(/^(.*?[RØ])([\d.]+)$/, (_, a, b) => a + this.num(+b)); },
  /* One view. s = pixels per mm; w and h = size of the drawing area in pixels. */
  view(name, m, s, w, h) {
    const code = m.code, [mx, my, mz] = m.size, size = { top: [mx, my], front: [mx, mz], side: [my, mz], iso: [0, 0] }[name];
    const d = DRAWINGS[code][name], cx = w / 2, cy = h / 2, r = n => Math.round(n * 10) / 10;
    const paths = str => (str || "").split("M").filter(Boolean).map(p => "M" + p.split("L").map(q => { const [x, y] = q.split(" "); return r(cx + x * s) + " " + r(cy + y * s); }).join("L"));
    let o = paths(d.h).map(p => `<path class="hid" d="${p}"/>`).join("") + paths(d.v).map((p, i) => `<path class="vis" pathLength="1" style="--i:${Math.min(i, 24)}" d="${p}"/>`).join("");
    const D = name === "iso" ? {} : DIMENSIONS[code][name] || {}, [bw, bh] = size, X = x => cx + x * s, Y = y => cy - y * s, gap = 26;
    const line = (a, b, c, e) => `<path d="M${r(a)} ${r(b)}L${r(c)} ${r(e)}"/>`, label = (x, y, t, a = "middle") => `<text x="${r(x)}" y="${r(y)}" text-anchor="${a}">${t}</text>`;
    const tip = (x, y, ux, uy) => `<path class="tip" d="M${r(x)} ${r(y)}L${r(x + ux * 9 - uy * 3)} ${r(y + uy * 9 + ux * 3)}L${r(x + ux * 9 + uy * 3)} ${r(y + uy * 9 - ux * 3)}Z"/>`;
    let q = "";
    for (const [a, b, side] of D.h || []) {
      const k = side === "top" ? -1 : 1, e = cy + k * bh * s / 2, y = e + k * gap, x0 = X(a), x1 = X(b), tight = x1 - x0 < 58, t = this.num(b - a);
      q += `<g>${line(x0, e + k * 5, x0, y + k * 5)}${line(x1, e + k * 5, x1, y + k * 5)}`;
      q += tight ? line(x0 - 16, y, x0, y) + line(x0, y, x1 + 16, y) + tip(x0, y, -1, 0) + tip(x1, y, 1, 0) + label(x1 + 22, y + 6, t, "start")
        : line(x0, y, (x0 + x1) / 2 - 24, y) + line((x0 + x1) / 2 + 24, y, x1, y) + tip(x0, y, 1, 0) + tip(x1, y, -1, 0) + label((x0 + x1) / 2, y + 6, t);
      q += "</g>";
    }
    for (const [a, b, side] of D.v || []) {
      const k = side === "left" ? -1 : 1, e = cx + k * bw * s / 2, x = e + k * gap, y0 = Y(b), y1 = Y(a), tight = y1 - y0 < 50, t = this.num(b - a);
      q += `<g>${line(e + k * 5, y0, x + k * 5, y0)}${line(e + k * 5, y1, x + k * 5, y1)}`;
      q += tight ? line(x, y0 - 14, x, y0) + line(x, y0, x, y1 + 14) + tip(x, y0, 0, -1) + tip(x, y1, 0, 1) + label(x + k * 10, (y0 + y1) / 2 + 6, t, k < 0 ? "end" : "start")
        : line(x, y0, x, (y0 + y1) / 2 - 13) + line(x, (y0 + y1) / 2 + 13, x, y1) + tip(x, y0, 0, 1) + tip(x, y1, 0, -1) + label(x, (y0 + y1) / 2 + 6, t);
      q += "</g>";
    }
    for (const [ax, ay, bx, by] of D.a || []) {
      const l = Math.hypot(bx - ax, by - ay), u = [(bx - ax) / l, -(by - ay) / l], n = [u[1], -u[0]], A = [X(ax), Y(ay)], B = [X(bx), Y(by)], P = (p, k) => [p[0] + n[0] * k, p[1] + n[1] * k];
      const a = P(A, 16), b = P(B, 16), m = P([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], 28);
      q += `<g>${line(...P(A, -12), ...P(A, 21))}${line(...P(B, 4), ...P(B, 21))}${line(...a, ...b)}${tip(...a, ...u)}${tip(...b, -u[0], -u[1])}${label(m[0], m[1] + 4, this.num(l))}</g>`;
    }
    for (const [x, y, right, dy, t, bend] of D.l || []) {
      const px = X(x), py = Y(y), note = this.text(t), dx = Math.min(bend === undefined ? right : (bend - x) * s, w - 27 - note.length * 8.5 - px), m = Math.hypot(dx, dy);
      q += `<g>${line(px, py, px + dx, py - dy)}${line(px + dx, py - dy, px + dx + 10, py - dy)}${tip(px, py, dx / m, -dy / m)}${label(px + dx + 15, py - dy + 6, note, "start")}</g>`;
    }
    return `<figure class="v-${name}"><svg width="${r(w)}" height="${r(h)}" viewBox="0 0 ${r(w)} ${r(h)}" role="img" aria-label="${code}, ${t(name)}">${o}<g class="dims">${q}</g></svg><figcaption>${t(name)}</figcaption></figure>`;
  },
  /* All the views of a part, at one scale. room = height to fit in; the 3D view is left out on phones when iso is false. */
  sheet(m, W, room, iso3d = true) {
    const [x, y, z] = m.size;
    const phone = W < 640, cw = phone ? W : W / 2, mx = phone ? 72 : 64, my = phone ? 48 : 56;
    const s = Math.min((cw - 2 * mx) / Math.max(x, y), phone ? 300 / Math.max(y, z) : Math.min((room - 4 * my) / (y + z), (room - 2 * my - 150) / y)), top = y * s + 2 * my, low = Math.max(z * s + 2 * my, 150);
    const iso = Math.min(phone ? 280 : top, 340), si = Math.min((cw - 40) / Math.hypot(x, y), (iso - 40) / (Math.hypot(x, y) * .5 + z * .85));
    const v = { top: this.view("top", m, s, cw, top), iso: this.view("iso", m, si, cw, phone ? iso : top), front: this.view("front", m, s, cw, low), side: this.view("side", m, s, cw, low) };
    return (phone ? [...(iso3d ? ["iso"] : []), "front", "top", "side"] : ["top", "iso", "front", "side"]).map(k => v[k]).join("");
  },
  render(replay) {
    const box = $("#sheet"), m = MODELS[this.part], W = box.clientWidth; if (!W) return;
    this.width = W; box.innerHTML = this.sheet(m, W, 644);
    if (replay) { box.classList.remove("drawn"); box.getBoundingClientRect(); }
    if (this.seen) box.classList.add("drawn");
    const f = n => new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(n);
    $("#sheet-info").innerHTML = `<strong>${m.code}</strong><span>TooTallToby, ${t("tier").toLowerCase()} ${m.tier}</span><span>${m.size.map(n => this.num(n)).join(" × ")} ${this.inch ? "in" : "mm"}</span><span>${f(m.volume)} cm³</span>`;
    $("#sheet-picks").innerHTML = MODELS.map((p, i) => `<button type="button" data-i="${i}" aria-pressed="${i === this.part}">${p.code}</button>`).join("");
    $("#units").innerHTML = ["mm", "in"].map(u => `<button type="button" data-u="${u}" aria-pressed="${(u === "in") === this.inch}">${u}</button>`).join("");
  },
  start() {
    $("#sheet-picks").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; this.part = +b.dataset.i; this.render(true); $(`#sheet-picks [data-i="${this.part}"]`).focus({ preventScroll: true }); });
    $("#units").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; this.inch = b.dataset.u === "in"; this.render(); $(`#units [data-u="${b.dataset.u}"]`).focus({ preventScroll: true }); });
    new ResizeObserver(() => { if ($("#sheet").clientWidth !== this.width) this.render(); }).observe($("#sheet"));
    new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { this.seen = true; $("#sheet").classList.add("drawn"); o.disconnect(); } }, { rootMargin: "0px 0px -25% 0px" }).observe($("#sheet"));
  }
};
