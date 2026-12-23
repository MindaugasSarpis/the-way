// A spin ½ precessing in a magnetic field: the custom element <q1-precession>. No framework, no imports: the notes page
// loads it through MyST's widget interface (render({el})), a slide uses the tag itself (<q1-precession slide>).
// Section 3 of Q1: Ĥ = −γ B·Ŝ, ω0 = γB with its sign (eq-Q1-larmor). The Bloch vector n(t) is n(0) turned about the
// field direction b = (sin α, 0, cos α) (tilt α from z in the x–z plane) by the angle −ω0 t, so the angular velocity is
// −γB. For α = 0 this is eq-Q1-bloch-vector-t, the azimuth φ − ω0 t: it decreases for γ > 0. The probabilities are
// P(+x) = (1 + n_x)/2 and P(↑) = (1 + n_z)/2; for a start along +x and α = 0, P(+x) = cos²(ω0 t/2) (eq-Q1-px-t), for a
// start along +z, P(↑) = 1 − sin²α sin²(ω0 t/2) (eq-Q1-tilted-flip). checks/interactive_precession.test.mjs compares
// all of this with the 2×2 evolution operator U(t) = cos(ω0 t/2) 1 + i sin(ω0 t/2) b·σ.
// γ/2π in MHz/T from checks/numbers_time_evolution.py (te_gp_MHz6; te_e_f × 1000 with the sign of γe; te_mu_f);
// the check compares these values with that file.
export const GAMMA = /*GAMMAS*/{ proton: 42.5774785, electron: -28024.9514, muon: 135.538809 }/*END*/;
const NAME = { proton: 'proton', electron: 'electron', muon: 'μ⁺' };
const HBAR_EV_S = 6.582119569509067e-16, D = Math.PI / 180;
export const vec = (th, ph) => [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const rotate = (v, k, a) => {   // v turned about the unit vector k by the angle a (Rodrigues)
  const c = Math.cos(a), s = Math.sin(a), kv = dot(k, v), x = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
  return v.map((vi, i) => vi * c + x[i] * s + k[i] * kv * (1 - c));
};
export const fieldDir = (alpha) => [Math.sin(alpha), 0, Math.cos(alpha)];
export const omega0 = (particle, B) => 2 * Math.PI * GAMMA[particle] * 1e6 * B;   // γB in s⁻¹, with its sign
export const nAt = (n0, alpha, w0, t) => rotate(n0, fieldDir(alpha), -w0 * t);
export const probs = (n) => ({ px: (1 + n[0]) / 2, py: (1 + n[1]) / 2, up: (1 + n[2]) / 2 });
export const period = (particle, B) => 1 / (Math.abs(GAMMA[particle]) * 1e6 * B);   // s
const CSS = `
:host{display:block;color-scheme:light;container-type:inline-size;padding-right:2px;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){color-scheme:dark;--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.wrap{display:grid;grid-template-columns:1fr;gap:4px 22px}
canvas{width:100%;display:block} .sph{aspect-ratio:1/0.9;touch-action:pan-y;cursor:grab;outline:none} .sph:focus-visible{box-shadow:0 0 0 2px var(--acc)}
.pc{aspect-ratio:1.9/1}
.hint{color:var(--dim);font-size:.82em;margin:0;text-align:center}
h3{font-size:.9em;font-weight:600;color:var(--dim);margin:8px 0 3px} section:first-child h3{margin-top:0}
.row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:3px 0}
button{font:inherit;color:var(--fg);background:none;border:1px solid var(--hair);padding:4px 10px;cursor:pointer;min-height:34px;min-width:34px}
button:hover{border-color:var(--dim)} button[aria-pressed=true]{border-color:var(--acc);color:var(--acc)} button.main{border-color:var(--acc);color:var(--acc);font-weight:600}
button:focus-visible,input:focus-visible{outline:2px solid var(--acc);outline-offset:1px}
label{display:grid;grid-template-columns:4.6em 1fr 3.8em;gap:10px;align-items:center;min-height:30px}
label output{text-align:right;font-variant-numeric:tabular-nums} input{width:100%;margin:0;accent-color:var(--acc)}
i{font-family:serif}
.out{display:flex;flex-wrap:wrap;gap:2px 18px;font-variant-numeric:tabular-nums;margin-top:4px} .out .a{color:var(--acc);font-weight:600} .out .b{color:var(--c2);font-weight:600}
@container (min-width:640px){.wrap{grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);align-items:start}.plot{grid-column:1/-1}.pc{aspect-ratio:3.4/1}}
:host([slide]) :is(sub,sup){font-size:max(16px,.8em)} :host([slide]){font-size:19px} :host([slide]) .hint,:host([slide]) .start label,:host([slide]) .out span:nth-child(n+6){display:none}
/* <q1-precession slide>: fits 866 × 370 px; the sphere on the left, the controls and the plot on the right */
:host([slide]) .wrap{grid-template-columns:minmax(0,.78fr) minmax(0,1fr);gap:0 20px} :host([slide]) .wrap>div:first-child{grid-row:1/span 2;align-self:center}
:host([slide]) .plot{grid-column:2} :host([slide]) .sph{aspect-ratio:1/0.92} :host([slide]) .pc{aspect-ratio:2.9/1} :host([slide]) h3{display:none}
:host([slide]) .start,:host([slide]) .go{display:inline-flex;vertical-align:middle;margin:3px 14px 3px 0} :host([slide]) .start .row{margin:0} :host([slide]) .out span:nth-child(n+4){display:none}`;
const fmt = (x) => { const e = Math.floor(Math.log10(Math.abs(x))), m = x / 10 ** e; return e >= -2 && e <= 3 ? x.toPrecision(3) : `${m.toFixed(2)} × 10${String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`; };
class Precession extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' }), sl = (k, sym, min, max, step, al) => `<label><span>${sym}</span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" aria-label="${al}"><output></output></label>`;
    r.innerHTML = `<style>${CSS}</style><div class="wrap">
      <div><canvas class="sph" tabindex="0" role="img"></canvas><p class="hint">Drag, or use the arrow keys, to turn the sphere.</p></div>
      <div>
        <section><h3>Particle</h3><div class="row" role="group" aria-label="Particle">${Object.keys(GAMMA).map((k) => `<button data-p="${k}">${NAME[k]}</button>`).join('')}</div></section>
        <section><h3>Field</h3>${sl('B', 'Field <i>B</i>', 0.1, 3, 0.05, 'Field strength in tesla')}${sl('a', 'Tilt <i>α</i>', 0, 90, 1, 'Tilt of the field from z towards x, degrees')}</section>
        <section class="start"><h3>Start direction</h3><div class="row" role="group" aria-label="Start direction"><button data-s="x">+x</button><button data-s="y">+y</button><button data-s="z">+z</button></div>
          ${sl('th', '<i>θ</i>', 0, 180, 1, 'Polar angle θ of the start direction, degrees')}${sl('ph', '<i>φ</i>', 0, 360, 1, 'Azimuth φ of the start direction, degrees')}</section>
        <div class="row go"><button class="main play">Pause</button><button class="reset">Reset</button></div>
      </div>
      <div class="plot"><canvas class="pc" role="img"></canvas><div class="out" aria-live="off"></div></div></div>`;
    this.v = { p: 'proton', B: 1.5, a: 0, th: 60, ph: 0 }; this.s = 0; this.playing = true; this.visible = false; this.az = 25 * D; this.el = 18 * D;
    this.cs = r.querySelector('.sph'); this.cp = r.querySelector('.pc');
    r.querySelectorAll('input').forEach((i) => i.addEventListener('input', () => { this.v[i.dataset.k] = +i.value; if (i.dataset.k === 'th' || i.dataset.k === 'ph') this.s = 0; this.update(); }));
    r.querySelectorAll('[data-p]').forEach((e) => (e.onclick = () => { this.v.p = e.dataset.p; this.update(); }));
    r.querySelectorAll('[data-s]').forEach((e) => (e.onclick = () => { [this.v.th, this.v.ph] = { x: [90, 0], y: [90, 90], z: [0, 0] }[e.dataset.s]; this.s = 0; this.update(); }));
    r.querySelector('.play').onclick = () => { this.playing = !this.playing; this.go(); };
    r.querySelector('.reset').onclick = () => { this.s = 0; this.update(); };
    let drag = null;
    this.cs.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY, this.az, this.el]; this.cs.setPointerCapture(e.pointerId); });
    this.cs.addEventListener('pointermove', (e) => { if (!drag) return; this.az = drag[2] - (e.clientX - drag[0]) * 0.01; this.el = Math.max(-80 * D, Math.min(80 * D, drag[3] + (e.clientY - drag[1]) * 0.01)); this.draw(); });
    const end = () => (drag = null); this.cs.addEventListener('pointerup', end); this.cs.addEventListener('pointercancel', end);
    this.cs.addEventListener('keydown', (e) => {
      const k = { ArrowLeft: [5, 0], ArrowRight: [-5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key];
      if (!k) return; e.preventDefault(); this.az += k[0] * D; this.el = Math.max(-80 * D, Math.min(80 * D, this.el + k[1] * D)); this.draw();
    });
    (this.ro = new ResizeObserver(() => this.draw())).observe(this.cs);
    this.io = new IntersectionObserver((es) => { this.visible = es[0].isIntersecting; this.go(); }, { threshold: 0.25 }); this.io.observe(this);
    const sync = () => { this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark')); this.draw(); };
    (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    this.update();
  }
  disconnectedCallback() { this.mo?.disconnect(); this.ro?.disconnect(); this.io?.disconnect(); cancelAnimationFrame(this.raf); }
  // The animation runs in turns: s counts turns of the Bloch vector, one turn in 4 s on screen; real time t = s·T.
  get T() { return period(this.v.p, this.v.B); }
  get w0() { return omega0(this.v.p, this.v.B); }
  get n0() { return vec(this.v.th * D, this.v.ph * D); }
  n(s) { return nAt(this.n0, this.v.a * D, this.w0, s * this.T); }
  seek(turns) { this.s = turns; this.update(); }
  go() {
    cancelAnimationFrame(this.raf); this.update();
    if (!(this.playing && this.visible)) return;
    let last = performance.now();
    const f = (now) => {
      if (!this.isConnected || !this.playing || !this.visible) return;
      this.s += Math.min(0.1, (now - last) / 1000) / 4; last = now; this.update();
      this.raf = requestAnimationFrame(f);
    };
    this.raf = requestAnimationFrame(f);
  }
  update() {
    const r = this.shadowRoot, v = this.v, el = v.p === 'electron', unit = el ? 'ps' : 'ns', us = el ? 1e12 : 1e9;
    r.querySelectorAll('input').forEach((i) => { const k = i.dataset.k; i.value = v[k]; i.nextElementSibling.textContent = k === 'B' ? `${v.B.toFixed(2)} T` : `${v[k]}°`; });
    r.querySelectorAll('[data-p]').forEach((e) => e.setAttribute('aria-pressed', String(e.dataset.p === v.p)));
    const st = { x: [90, 0], y: [90, 90], z: [0, 0] };
    r.querySelectorAll('[data-s]').forEach((e) => { const [a, b] = st[e.dataset.s]; e.setAttribute('aria-pressed', String(v.th === a && (v.ph === b || a === 0))); });
    r.querySelector('.play').textContent = this.playing ? 'Pause' : 'Play';
    const n = this.n(this.s), P = probs(n), f = Math.abs(GAMMA[v.p]) * v.B, T = this.T;
    r.querySelector('.out').innerHTML = `<span><i>t</i> = ${(this.s * T * us).toFixed(el ? 2 : 2)} ${unit}</span><span class="a">P(+<i>x</i>) = ${P.px.toFixed(3)}</span><span class="b">P(↑) = ${P.up.toFixed(3)}</span>` +
      `<span>|<i>ω</i>₀|/2π = ${f >= 1000 ? (f / 1000).toFixed(2) + ' GHz' : f.toFixed(2) + ' MHz'}</span><span>period ${(T * us).toFixed(el ? 2 : 2)} ${unit}</span>` +
      `<span>ħ|<i>ω</i>₀| = ${fmt(HBAR_EV_S * Math.abs(this.w0))} eV</span><span><i>γ</i> ${GAMMA[v.p] > 0 ? '> 0: clockwise' : '< 0: anticlockwise'} seen from the tip of <i><b>B</b></i></span>`;
    this.cs.setAttribute('aria-label', `Bloch sphere: the spin of the ${NAME[v.p]} precesses about a field tilted ${v.a}° from z; Bloch vector (${n.map((c) => c.toFixed(2)).join(', ')}).`);
    this.cp.setAttribute('aria-label', `P(+x) and P(up) against time over two periods; now ${P.px.toFixed(2)} and ${P.up.toFixed(2)}.`);
    this.draw();
  }
  colors() { const cs = getComputedStyle(this), c = (k) => cs.getPropertyValue('--' + k).trim(); return { fg: c('fg'), dim: c('dim'), acc: c('acc'), c2: c('c2'), hair: c('hair'), fs: parseFloat(cs.fontSize), fam: cs.fontFamily }; }
  canvas(cv) {
    const W = cv.clientWidth, H = cv.clientHeight, dpr = globalThis.devicePixelRatio || 1; if (!W || !H) return null;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = 'round'; g.lineCap = 'round'; return { g, W, H };
  }
  draw() {
    if (!this.cs) return;
    const C = this.colors(), fs = C.fs, fam = C.fam;
    let c = this.canvas(this.cs);
    if (c) {
      const { g, W, H } = c, R = Math.min(W, H) * 0.36, cx = W / 2, cy = H / 2;
      const ca = Math.cos(this.az), sa = Math.sin(this.az), ce = Math.cos(this.el), se = Math.sin(this.el);
      const P = ([x, y, z]) => [cx + R * (-x * sa + y * ca), cy - R * (z * ce - (x * ca + y * sa) * se), (x * ca + y * sa) * ce + z * se];
      const sc = (v, k) => v.map((q) => q * k);
      const curve = (pts, color, w, backAlpha = 0.35, alphas) => {
        g.strokeStyle = color; g.lineWidth = w;
        for (let i = 1; i < pts.length; i++) {
          const a = P(pts[i - 1]), b = P(pts[i]), front = a[2] + b[2] >= 0;
          g.globalAlpha = (front ? 1 : backAlpha) * (alphas ? alphas[i] : 1); g.setLineDash(front ? [] : [3, 4]);
          g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
        }
        g.globalAlpha = 1; g.setLineDash([]);
      };
      const circle = (u, v, k = 1, o = [0, 0, 0]) => Array.from({ length: 121 }, (_, i) => { const t = (i / 120) * 2 * Math.PI; return u.map((ui, j) => o[j] + k * (Math.cos(t) * ui + Math.sin(t) * v[j])); });
      const line = (a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => a.map((ai, j) => ai + (b[j] - ai) * (i / n)));
      const label = (p3, t, color, size = fs * 0.95, dx = 0, dy = 0) => { const [x, y] = P(p3); g.fillStyle = color; g.font = `${size}px ${fam}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + dx, Math.max(size * 0.7, Math.min(H - size * 0.7, y + dy))); };   // kept inside the canvas
      const arrow = (from, to, color, w, alpha = 1) => {
        const o = P(from), t = P(to), dx = t[0] - o[0], dy = t[1] - o[1], L = Math.hypot(dx, dy), hl = Math.min(12 + w, L * 0.5), ux = L ? dx / L : 0, uy = L ? dy / L : 0;
        g.strokeStyle = color; g.fillStyle = color; g.lineWidth = w; g.globalAlpha = alpha;
        g.beginPath(); g.moveTo(o[0], o[1]); g.lineTo(t[0] - ux * hl * 0.8, t[1] - uy * hl * 0.8); g.stroke();
        if (L > 2) { g.beginPath(); g.moveTo(t[0], t[1]); g.lineTo(t[0] - ux * hl - uy * hl * 0.42, t[1] - uy * hl + ux * hl * 0.42); g.lineTo(t[0] - ux * hl + uy * hl * 0.42, t[1] - uy * hl - ux * hl * 0.42); g.closePath(); g.fill(); }
        g.globalAlpha = 1;
      };
      const grd = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
      grd.addColorStop(0, C.hair); grd.addColorStop(1, 'transparent');
      g.globalAlpha = 0.35; g.fillStyle = grd; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.fill(); g.globalAlpha = 1;
      g.strokeStyle = C.dim; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.stroke();
      curve(circle([1, 0, 0], [0, 1, 0]), C.dim, 1, 0.5);
      curve(circle([1, 0, 0], [0, 0, 1]), C.hair, 1, 0.6); curve(circle([0, 1, 0], [0, 0, 1]), C.hair, 1, 0.6);
      for (const [e, name] of [[[1, 0, 0], 'x'], [[0, 1, 0], 'y'], [[0, 0, 1], 'z']]) { curve(line(sc(e, -1), sc(e, 1.18)), C.dim, 0.8, 0.45); label(sc(e, 1.3), name, C.dim, fs * 0.95, name === 'z' && this.v.a < 20 ? -fs * 0.9 : 0); }   // z beside the field arrow when the field is along it
      label([0, 0, 1.12], '|↑⟩', C.fg, fs, R * 0.16, -4); label([0, 0, -1.12], '|↓⟩', C.fg, fs, R * 0.16, 4);
      // field arrow
      const b = fieldDir(this.v.a * D); curve(line(sc(b, -1), [0, 0, 0], 8), C.fg, 1, 0.45);
      arrow([0, 0, 0], sc(b, 1.42), C.fg, 1.6); label(sc(b, 1.5), 'B', C.fg, fs * 1.05, fs * 0.9, 0);
      // the cone: the whole circle faint, the last three quarters of a turn as a fading trail
      const n = this.n(this.s), k = dot(n, b), o = sc(b, k), u0 = n.map((q, i) => q - o[i]), ul = Math.hypot(...u0);
      if (ul > 1e-3) {
        const u = sc(u0, 1 / ul), w = [b[1] * u[2] - b[2] * u[1], b[2] * u[0] - b[0] * u[2], b[0] * u[1] - b[1] * u[0]];
        // the cone's surface (one fill of all its triangles, turned the same way so that their union is filled), then its rim
        const rim = circle(u, w, ul, o), q = rim.map(P), [ox, oy] = P([0, 0, 0]);
        g.beginPath();
        for (let i = 1; i < q.length; i++) { const a = q[i - 1], c2 = q[i], ar = (a[0] - ox) * (c2[1] - oy) - (a[1] - oy) * (c2[0] - ox), [p1, p2] = ar >= 0 ? [a, c2] : [c2, a]; g.moveTo(ox, oy); g.lineTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.closePath(); }
        g.fillStyle = C.acc; g.globalAlpha = 0.1; g.fill(); g.globalAlpha = 1;
        curve(rim, C.acc, 1, 0.5, Array(121).fill(0.6));
        const s0 = Math.max(0, this.s - 0.75), tr = Array.from({ length: 91 }, (_, i) => this.n(s0 + (this.s - s0) * (i / 90))), al = tr.map((_, i) => (s0 + (this.s - s0) * (i / 90) - this.s + 0.75) / 0.75);
        curve(tr, C.acc, 2.4, 0.35, al);
      }
      const n0 = this.n0, p0 = P(n0); g.strokeStyle = C.acc; g.lineWidth = 1.2; g.globalAlpha = p0[2] >= 0 ? 0.9 : 0.45; g.beginPath(); g.arc(p0[0], p0[1], 4.5, 0, 2 * Math.PI); g.stroke(); g.globalAlpha = 1;
      arrow([0, 0, 0], n, C.acc, 3.2, P(n)[2] < -0.05 ? 0.7 : 1); label(sc(n, 1.28), 'n(t)', C.acc, fs);
      g.fillStyle = C.fg; g.beginPath(); g.arc(cx, cy, 2.5, 0, 2 * Math.PI); g.fill();
    }
    // probabilities against real time over two periods, with a cursor
    c = this.canvas(this.cp);
    if (c) {
      const { g, W, H } = c, f2 = fs * 0.85, el = this.v.p === 'electron', us = el ? 1e12 : 1e9, unit = el ? 'ps' : 'ns', T = this.T;
      const l = f2 * 2.4, rr = W - 8, top = f2 * 1.7, bt = H - f2 * 2.1, px = (s) => l + (s / 2) * (rr - l), py = (p) => bt - p * (bt - top);
      g.font = `${f2}px ${fam}`; g.strokeStyle = C.dim; g.lineWidth = 1; g.strokeRect(l, top, rr - l, bt - top);
      g.fillStyle = C.dim; g.textAlign = 'right'; g.textBaseline = 'middle';
      for (const p of [0, 0.5, 1]) { g.fillText(String(p), l - 5, py(p)); if (p === 0.5) { g.strokeStyle = C.hair; g.beginPath(); g.moveTo(l, py(p)); g.lineTo(rr, py(p)); g.stroke(); } }
      const tmax = 2 * T * us, step = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500].find((q) => tmax / q <= (W < 500 ? 5 : 8));
      g.textAlign = 'center'; g.textBaseline = 'top'; g.strokeStyle = C.dim;
      for (let t = 0; t <= tmax + 1e-9; t += step) { const x = px(t / (T * us)); g.beginPath(); g.moveTo(x, bt); g.lineTo(x, bt + 4); g.stroke(); if (x < rr - 40) g.fillText(String(+t.toFixed(3)), x, bt + 6); }
      g.textAlign = 'right'; g.fillText(`t (${unit})`, rr, bt + 6);
      const sNow = this.s % 2, curve = (key, col) => { g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 300; i++) { const s = (2 * i) / 300, p = probs(this.n(s))[key]; i ? g.lineTo(px(s), py(p)) : g.moveTo(px(s), py(p)); } g.stroke(); };
      curve('up', C.c2); curve('px', C.acc);
      g.strokeStyle = C.fg; g.globalAlpha = 0.5; g.lineWidth = 1; g.beginPath(); g.moveTo(px(sNow), top); g.lineTo(px(sNow), bt); g.stroke(); g.globalAlpha = 1;
      const P = probs(this.n(this.s));
      for (const [k, col] of [['up', C.c2], ['px', C.acc]]) { g.fillStyle = col; g.beginPath(); g.arc(px(sNow), py(P[k]), 4, 0, 2 * Math.PI); g.fill(); }
      g.textAlign = 'left'; g.textBaseline = 'top'; g.font = `${fs * 0.9}px ${fam}`;
      g.fillStyle = C.acc; g.fillText('P(+x)', l, 1); const w1 = g.measureText('P(+x)').width;
      g.fillStyle = C.c2; g.fillText('P(↑), along +z', l + w1 + 18, 1);
    }
  }
}
if (globalThis.customElements && !customElements.get('q1-precession')) customElements.define('q1-precession', Precession);
export default { render({ el }) { el.append(document.createElement('q1-precession')); } };
