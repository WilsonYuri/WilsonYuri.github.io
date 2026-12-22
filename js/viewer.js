/* Small WebGL viewer for the exported parts. No libraries. */
class Viewer {
  constructor() {
    this.c = document.createElement("canvas"); this.c.tabIndex = 0; this.c.setAttribute("role", "img");
    const g = this.g = this.c.getContext("webgl", { antialias: true, alpha: true });
    this.ok = !!g; if (!g) return;
    this.yaw = -.65; this.pitch = .6; this.zoom = this.wantZoom = 1; this.pop = 1; this.spin = true; this.vel = 0; this.goal = null; this.touches = new Map();
    const sh = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); return s; };
    const p = this.p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, "attribute vec3 a;attribute vec3 n;uniform mat3 r;uniform vec3 s;varying vec3 m;void main(){vec3 q=r*a;m=r*n;gl_Position=vec4(q.x*s.x,q.y*s.y,-q.z*s.z,1.);}"));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, "precision mediump float;varying vec3 m;uniform vec3 c;uniform float lit;void main(){vec3 k=normalize(m);float d=.36+.62*max(0.,dot(k,normalize(vec3(-.45,.7,.62))))+.12*max(0.,dot(k,vec3(.8,-.1,.6)));gl_FragColor=vec4(lit>.5?min(c*d*1.12,vec3(1.)):c,1.);}"));
    g.linkProgram(p); g.useProgram(p);
    this.u = Object.fromEntries(["r", "s", "c", "lit"].map(k => [k, g.getUniformLocation(p, k)]));
    this.a = g.getAttribLocation(p, "a"); this.n = g.getAttribLocation(p, "n");
    g.enable(g.DEPTH_TEST); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.5, 1.5);
    this.built = new Map(); this.listen(); this.theme();
    new ResizeObserver(() => this.resize()).observe(this.c);
    new IntersectionObserver(es => { this.visible = es[es.length - 1].isIntersecting; this.start(); }).observe(this.c);
  }
  build(m) {
    const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer, V = new Float32Array(bytes(m.v)), T = new Uint16Array(bytes(m.t));
    const F = [], at = [], edges = new Map();
    for (let i = 0; i < T.length; i += 3) {
      const [a, b, c] = [T[i] * 3, T[i + 1] * 3, T[i + 2] * 3], u = [0, 1, 2].map(k => V[b + k] - V[a + k]), w = [0, 1, 2].map(k => V[c + k] - V[a + k]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1, f = i / 3;
      F.push({ n: n.map(x => x / l), area: l });
      for (let k = 0; k < 3; k++) {
        const x = T[i + k], y = T[i + (k + 1) % 3], key = x < y ? x * 65536 + y : y * 65536 + x;
        (at[x] ||= []).push(f); edges.has(key) ? edges.get(key).push(f) : edges.set(key, [f]);
      }
    }
    const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], tri = [], line = []; let r = 0;
    F.forEach((f, i) => { for (let k = 0; k < 3; k++) {
      const x = T[i * 3 + k], n = [0, 0, 0];
      for (const j of at[x]) if (dot(F[j].n, f.n) > .82) for (let q = 0; q < 3; q++) n[q] += F[j].n[q] * F[j].area;
      const l = Math.hypot(...n) || 1; tri.push(V[x * 3], V[x * 3 + 1], V[x * 3 + 2], n[0] / l, n[1] / l, n[2] / l);
      r = Math.max(r, Math.hypot(V[x * 3], V[x * 3 + 1], V[x * 3 + 2]));
    } });
    for (const [key, fs] of edges) if (fs.length < 2 || dot(F[fs[0]].n, F[fs[1]].n) < .86) for (const x of [Math.floor(key / 65536), key % 65536]) line.push(V[x * 3], V[x * 3 + 1], V[x * 3 + 2], 0, 0, 1);
    const g = this.g, buf = d => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(d), g.STATIC_DRAW); return [b, d.length / 6]; };
    return { tri: buf(tri), line: buf(line), r };
  }
  show(m) {
    if (!this.ok || this.model === m) return;
    if (!this.built.has(m)) this.built.set(m, this.build(m));
    this.model = m; this.mesh = this.built.get(m); this.wantZoom = 1; this.goal = null; this.spin = true; this.pitch = .6;
    if (!REDUCED.matches) { this.pop = .55; this.vel = -.12; } this.dirty = true; this.start();
  }
  view(name) {
    this.goal = { iso: [-.65, .6], front: [0, 0], side: [-Math.PI / 2, 0], top: [0, Math.PI / 2] }[name]; this.spin = false; this.vel = 0;
    this.goal = [this.goal[0] + Math.round((this.yaw - this.goal[0]) / (2 * Math.PI)) * 2 * Math.PI, this.goal[1]]; this.start();
  }
  zoomBy(f) { this.wantZoom = Math.max(.7, Math.min(4, this.wantZoom * f)); this.start(); }
  turn(dx, dy) { this.goal = null; this.spin = false; this.yaw += dx; this.pitch = Math.max(-1.57, Math.min(1.57, this.pitch + dy)); this.dirty = true; }
  listen() {
    const c = this.c, T = this.touches;
    c.addEventListener("pointerdown", e => { c.setPointerCapture(e.pointerId); T.set(e.pointerId, [e.clientX, e.clientY]); this.vel = 0; });
    c.addEventListener("pointermove", e => {
      const o = T.get(e.pointerId); if (!o) return; const now = [e.clientX, e.clientY];
      if (T.size === 2) {
        const other = [...T].find(([id]) => id !== e.pointerId)[1], d = p => Math.hypot(p[0] - other[0], p[1] - other[1]); this.zoomBy(d(now) / (d(o) || 1));
      } else { this.vel = (now[0] - o[0]) * .009; this.turn(this.vel, (now[1] - o[1]) * .007); }
      T.set(e.pointerId, now);
    });
    for (const n of ["pointerup", "pointercancel"]) c.addEventListener(n, e => T.delete(e.pointerId));
    c.addEventListener("keydown", e => {
      if (e.key === "+" || e.key === "=") return this.zoomBy(1.2); if (e.key === "-") return this.zoomBy(1 / 1.2);
      const k = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.1], ArrowDown: [0, .1] }[e.key]; if (k) { e.preventDefault(); this.turn(...k); }
    });
  }
  theme() {
    if (!this.ok) return; const s = getComputedStyle(document.documentElement), v = n => { const h = s.getPropertyValue(n).trim(); return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); };
    this.color = v("--cad"); this.edge = this.color.map(x => x * .2); this.dirty = true;
  }
  resize() { const d = Math.min(devicePixelRatio || 1, 2); this.c.width = this.c.clientWidth * d; this.c.height = this.c.clientHeight * d; this.render(); }
  start() { if (!this.raf && this.visible) this.raf = requestAnimationFrame(() => this.tick()); }
  tick() {
    this.raf = 0; if (!this.visible) return; const k = REDUCED.matches ? 1 : .14;
    const ease = (o, p, to) => { const d = to - o[p]; if (!d) return; o[p] = Math.abs(d) < .001 ? to : o[p] + d * k; this.dirty = true; };
    ease(this, "zoom", this.wantZoom); ease(this, "pop", 1);
    if (this.goal) { ease(this, "yaw", this.goal[0]); ease(this, "pitch", this.goal[1]); }
    else if (!this.touches.size && !REDUCED.matches) { this.vel += ((this.spin ? .004 : 0) - this.vel) * .06; if (Math.abs(this.vel) > .0002) { this.yaw += this.vel; this.dirty = true; } }
    if (this.dirty) this.render(); this.start();
  }
  render() {
    if (!this.ok || !this.mesh || !this.c.width) return; this.dirty = false;
    const g = this.g, w = this.c.width, h = this.c.height, a = Math.cos(this.yaw), b = Math.sin(this.yaw), sp = Math.sin(this.pitch), cp = Math.cos(this.pitch);
    const f = Math.min(w, h) * .97 / this.mesh.r * this.zoom * this.pop;
    g.viewport(0, 0, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.uniformMatrix3fv(this.u.r, false, [a, b * sp, -b * cp, -b, a * sp, -a * cp, 0, cp, sp]);
    g.uniform3f(this.u.s, f / w, f / h, .24 / this.mesh.r);
    for (const [part, mode, color, lit] of [["tri", g.TRIANGLES, this.color, 1], ["line", g.LINES, this.edge, 0]]) {
      const [buf, n] = this.mesh[part]; g.bindBuffer(g.ARRAY_BUFFER, buf);
      g.enableVertexAttribArray(this.a); g.vertexAttribPointer(this.a, 3, g.FLOAT, false, 24, 0); g.enableVertexAttribArray(this.n); g.vertexAttribPointer(this.n, 3, g.FLOAT, false, 24, 12);
      g.uniform3fv(this.u.c, color); g.uniform1f(this.u.lit, lit); g.drawArrays(mode, 0, n);
    }
  }
}
