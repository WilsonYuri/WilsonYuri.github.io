/* A parametric flange, 100 x 100 x 12 mm, drawn on a 2D canvas.
   The view always stays above the part, so a fixed bottom-to-top draw order is correct. */
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)");
class Part {
  constructor(canvas, { interactive = false } = {}) {
    this.c = canvas; this.g = canvas.getContext("2d");
    this.size = { hub: 34, bore: 36, hole: 10 };
    this.shown = { ...this.size };
    this.yaw = 0.5; this.pitch = 0.62; this.vel = 0;
    this.drawing = 0; this.wantDrawing = false; this.drag = null; this.dirty = true;
    new ResizeObserver(() => this.resize()).observe(canvas);
    new IntersectionObserver(es => { this.visible = es[es.length - 1].isIntersecting; if (this.visible) this.start(); }).observe(canvas);
    if (interactive) this.listen();
  }
  resize() {
    const d = Math.min(devicePixelRatio || 1, 2), r = this.c.getBoundingClientRect();
    this.w = this.c.clientWidth; this.h = this.c.clientHeight;
    this.c.width = this.w * d; this.c.height = this.h * d;
    this.g.setTransform(d, 0, 0, d, 0, 0); this.theme(); this.render();
  }
  theme() {
    const s = getComputedStyle(this.c), v = n => s.getPropertyValue(n).trim();
    const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    this.bg = rgb(v("--stage")); this.fg = rgb(v("--fg")); this.base = rgb(v("--part")); this.note = rgb(v("--cad")); this.edge = rgb(v("--edge")); this.dirty = true;
  }
  listen() {
    const c = this.c;
    c.addEventListener("pointerdown", e => { c.setPointerCapture(e.pointerId); this.drag = [e.clientX, e.clientY]; this.vel = 0; });
    c.addEventListener("pointermove", e => {
      if (!this.drag) return;
      const dx = e.clientX - this.drag[0], dy = e.clientY - this.drag[1];
      this.drag = [e.clientX, e.clientY]; this.vel = -dx * 0.009; this.yaw += this.vel; this.tilt(dy * 0.006);
    });
    const end = () => { this.drag = null; };
    c.addEventListener("pointerup", end); c.addEventListener("pointercancel", end);
    c.addEventListener("keydown", e => {
      const k = { ArrowLeft: [.12, 0], ArrowRight: [-.12, 0], ArrowUp: [0, -.08], ArrowDown: [0, .08] }[e.key];
      if (!k) return; e.preventDefault(); this.yaw += k[0]; this.tilt(k[1]);
    });
  }
  tilt(d) { this.pitch = Math.max(.28, Math.min(1.35, this.pitch + d)); this.dirty = true; }
  start() { if (!this.raf) this.raf = requestAnimationFrame(() => this.tick()); }
  tick() {
    this.raf = 0; if (!this.visible) return;
    const still = REDUCED.matches;
    for (const k in this.size) this.ease(this.shown, k, this.size[k], still ? 1 : .16);
    this.ease(this, "drawing", this.wantDrawing ? 1 : 0, still ? 1 : .08);
    if (!this.drag) {
      if (!still && !this.wantDrawing) { this.vel += (-.0025 - this.vel) * .04; this.yaw += this.vel; this.dirty = true; }
    }
    if (this.dirty) { this.dirty = false; this.render(); }
    this.start();
  }
  ease(o, k, to, f) { const d = to - o[k]; if (!d) return; o[k] = Math.abs(d) < .002 ? to : o[k] + d * f; this.dirty = true; }
  mass() {
    const { hub, bore, hole } = this.size, a = d => Math.PI * d * d / 4;
    const plate = 1e4 - (4 - Math.PI) * 256 - 4 * a(hole) - a(bore);
    return (plate * 12 + (a(64) - a(bore)) * hub) / 1000 * 2.7;
  }
  mix(a, b, t) { return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`; }
  render() {
    if (!this.w || !this.bg) return;
    const g = this.g, t = this.drawing, S = this.shown, quarter = Math.PI / 2;
    const near = Math.round(this.yaw / quarter) * quarter;
    const yaw = this.yaw + (near - this.yaw) * t, pitch = this.pitch + (quarter - this.pitch) * t;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
    const fit = Math.min(this.w / 165, this.h / 142), k = fit + (Math.min(fit, (this.w / 2 - 80) / 55) - fit) * t, ox = this.w / 2, oy = this.h / 2 + 18 * cp * k;
    const P = (x, y, z) => [ox + (x * cy - y * sy) * k, oy + ((x * sy + y * cy) * sp - z * cp) * k];
    const shade = l => this.mix(this.base.map(v => Math.min(255, v * l)), this.bg, t);
    const bg = `rgb(${this.bg.join()})`, line = this.mix(this.edge, this.fg, t);
    const circle = (x, y, r, n = 72) => Array.from({ length: n }, (_, i) => {
      const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [x + r * c, y + r * s, c, s];
    });
    const plate = [];
    [[34, 34], [-34, 34], [-34, -34], [34, -34]].forEach(([x, y], q) => {
      for (let i = 0; i <= 14; i++) { const a = (q + i / 14) * quarter, c = Math.cos(a), s = Math.sin(a); plate.push([x + 16 * c, y + 16 * s, c, s]); }
    });
    const trace = (pts, z) => { g.beginPath(); pts.forEach(([x, y], i) => { const p = P(x, y, z); i ? g.lineTo(...p) : g.moveTo(...p); }); g.closePath(); };
    const walls = (pts, z0, z1, inner) => pts.forEach((a, i) => {
      const b = pts[(i + 1) % pts.length]; let nx = a[2] + b[2], ny = a[3] + b[3]; const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m;
      const f = inner ? -1 : 1, X = (nx * cy - ny * sy) * f, Y = (nx * sy + ny * cy) * f;
      if (Y <= -.02) return;
      g.fillStyle = g.strokeStyle = shade((inner ? .3 : .4) + .42 * Math.max(0, -X * .75 + Y * .5)); g.lineWidth = .8;
      g.beginPath(); g.moveTo(...P(a[0], a[1], z0)); g.lineTo(...P(b[0], b[1], z0)); g.lineTo(...P(b[0], b[1], z1)); g.lineTo(...P(a[0], a[1], z1)); g.closePath(); g.fill(); g.stroke();
    });
    const outline = () => { g.strokeStyle = line; g.lineWidth = 1.25; g.stroke(); };
    const top = (pts, z, l) => { trace(pts, z); g.fillStyle = shade(l); g.fill(); outline(); };
    const cut = (pts, z) => { g.save(); trace(pts, z); g.clip(); g.fillStyle = bg; g.fill(); walls(pts, 0, z, true); g.restore(); trace(pts, z); outline(); };
    g.clearRect(0, 0, this.w, this.h); g.lineJoin = "round";
    const zt = 12 + S.hub, hub = circle(0, 0, 32), bolts = [[36, 36], [-36, 36], [-36, -36], [36, -36]];
    walls(plate, 0, 12); top(plate, 12, .96);
    bolts.forEach(([x, y]) => cut(circle(x, y, S.hole / 2, 36), 12));
    walls(hub, 12, zt); top(hub, zt, 1.06); cut(circle(0, 0, S.bore / 2), zt);
    if (t > .6) this.dimensions(k, ox, oy, (t - .6) / .4);
  }
  dimensions(k, ox, oy, a) {
    const g = this.g, S = this.size; g.save(); g.globalAlpha = a;
    g.strokeStyle = g.fillStyle = `rgb(${this.note.join()})`; g.lineWidth = 1; g.font = "600 13px Archivo, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    const L = (...p) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); };
    const y = oy + 60 * k, x0 = ox - 50 * k, x1 = ox + 50 * k;
    L([x0, y - 7 * k], [x0, y + 5]); L([x1, y - 7 * k], [x1, y + 5]); L([x0, y], [ox - 22, y]); L([ox + 22, y], [x1, y]); g.fillText("100", ox, y);
    const lead = (px, py, tx, ty, s) => { L([px, py], [tx, ty], [tx + 10, ty]); g.textAlign = "left"; g.fillText(s, tx + 14, ty); };
    const r = S.bore / 2 * .707 * k, h = S.hole / 2 * .707 * k;
    lead(ox + r, oy + r * -1, ox + 55 * k, oy - 6 * k, "Ø" + S.bore);
    lead(ox + 36 * k + h, oy - 36 * k - h, ox + 55 * k, oy - 52 * k, "4 × Ø" + S.hole);
    g.restore();
  }
}
