// A Gaussian wave packet meeting a rectangular barrier in one dimension: the custom element <q1-barrier>. No framework,
// no imports: the notes page loads it through MyST's widget interface (render({el})), a slide uses the tag itself
// (<q1-barrier slide>). Section 6 of Q1 (eq-Q1-barrier-t).
//
// Units: ħ = 1, 2m = 1, V0 = 1. Then E = k², the length unit is ℓ = ħ/√(2mV0) and the time unit ħ/V0. The barrier
// V(x) = V0 for 0 < x < L. The packet starts at x0 = −(4.5σ + 6) with
//   ψ(x, 0) = (2πσ²)^(−1/4) exp(−(x − x0)²/(4σ²) + i k0 (x − x0)),   E0 = k0²  (the energy at the mean momentum),
// so σ is the spread of |ψ|² and the momentum spread is 1/(2σ). It is evolved by the split-operator method,
//   ψ(t + dt) = e^{−iV dt/2} F⁻¹ e^{−ik² dt} F e^{−iV dt/2} ψ(t),
// on N = 2048 points with dx = 0.2 ℓ (box of 409.6 ℓ) and dt = 0.01, F a radix-2 FFT written out below. A mask over the
// outer 60 ℓ on each side absorbs what leaves; what it removes is counted as transmitted (right) or reflected (left).
// The barrier enters the grid with the fraction of each cell it covers, so a width smaller than dx still counts.
// Exact T (eq-Q1-barrier-t), for E < V0: T = [1 + V0² sinh²(κL) / (4E(V0 − E))]⁻¹, κ = √(V0 − E);
// for E > V0: T = [1 + V0² sin²(k'L) / (4E(E − V0))]⁻¹, k' = √(E − V0). Averaged over the packet's momenta, the
// transmitted probability once the packet has left is P_t = ∫ |φ(k)|² T(k²) dk over k > 0, |φ(k)|² ∝ exp(−2σ²(k − k0)²)
// (eq-Q1-packet-transmission).
export function transmission(E, L, V0 = 1) {
  if (E <= 0) return 0;
  const d = E - V0;
  if (Math.abs(d) < 1e-9) return 1 / (1 + (V0 * V0 * L * L) / (4 * E));   // the limit E → V0 (κL → 0)
  if (d < 0) { const s = Math.sinh(Math.sqrt(-d) * L); return 1 / (1 + (V0 * V0 * s * s) / (4 * E * -d)); }
  const s = Math.sin(Math.sqrt(d) * L); return 1 / (1 + (V0 * V0 * s * s) / (4 * E * d));
}
export function averagedT(E0, L, sigma, V0 = 1) {   // Simpson's rule over k0 ± 9 momentum spreads, k > 0 only
  const k0 = Math.sqrt(E0), dk = 1 / (2 * sigma), a = Math.max(0, k0 - 9 * dk), b = k0 + 9 * dk, n = 4000, h = (b - a) / n;
  let s = 0;
  for (let i = 0; i <= n; i++) { const k = a + i * h, w = i === 0 || i === n ? 1 : i % 2 ? 4 : 2; s += w * Math.sqrt(2 / Math.PI) * sigma * Math.exp(-2 * sigma * sigma * (k - k0) ** 2) * transmission(k * k, L, V0); }
  return (s * h) / 3;
}
// In-place radix-2 FFT of (re, im), length a power of two; inv = true gives the inverse with the 1/n.
export function fft(re, im, inv = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = ((inv ? 2 : -2) * Math.PI) / len, wr = Math.cos(a), wi = Math.sin(a), h = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let j = 0; j < h; j++) {
        const p = i + j, q = p + h, tr = re[q] * cr - im[q] * ci, ti = re[q] * ci + im[q] * cr;
        re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
  if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
export class Packet {
  constructor({ E = 0.7, L = 1.5, sigma = 6, N = 2048, dx = 0.2, dt = 0.01, layer = 60, V0 = 1 } = {}) {
    Object.assign(this, { E, L, sigma, N, dx, dt, V0, layer });
    const x = (this.x = new Float64Array(N)), re = (this.re = new Float64Array(N)), im = (this.im = new Float64Array(N));
    this.x0 = -(4.5 * sigma + 6);
    const k0 = Math.sqrt(E), nrm = (2 * Math.PI * sigma * sigma) ** -0.25;
    for (const k of ['vr', 'vi', 'kr', 'ki', 'mask', 'V']) this[k] = new Float64Array(N);
    const X = (N * dx) / 2, lo = -X + layer, hi = X - layer;
    for (let j = 0; j < N; j++) {
      const xj = (x[j] = -X + j * dx), g = nrm * Math.exp(-((xj - this.x0) ** 2) / (4 * sigma * sigma)), ph = k0 * (xj - this.x0);
      re[j] = g * Math.cos(ph); im[j] = g * Math.sin(ph);
      const V = (this.V[j] = (V0 * Math.max(0, Math.min(xj + dx / 2, L) - Math.max(xj - dx / 2, 0))) / dx);
      this.vr[j] = Math.cos((V * dt) / 2); this.vi[j] = -Math.sin((V * dt) / 2);
      const kk = (2 * Math.PI * (j < N / 2 ? j : j - N)) / (N * dx);
      this.kr[j] = Math.cos(kk * kk * dt); this.ki[j] = -Math.sin(kk * kk * dt);
      const d = xj < lo ? (lo - xj) / layer : xj > hi ? (xj - hi) / layer : 0;
      this.mask[j] = d > 0 ? Math.cos((Math.PI / 2) * Math.min(1, d)) ** 0.125 : 1;
    }
    this.t = 0; this.absL = 0; this.absR = 0;
  }
  step(n = 1) {
    const { re, im, vr, vi, kr, ki, mask, N, dx } = this;
    for (let s = 0; s < n; s++) {
      for (let j = 0; j < N; j++) { const a = re[j] * vr[j] - im[j] * vi[j]; im[j] = re[j] * vi[j] + im[j] * vr[j]; re[j] = a; }
      fft(re, im, false);
      for (let j = 0; j < N; j++) { const a = re[j] * kr[j] - im[j] * ki[j]; im[j] = re[j] * ki[j] + im[j] * kr[j]; re[j] = a; }
      fft(re, im, true);
      for (let j = 0; j < N; j++) { const a = re[j] * vr[j] - im[j] * vi[j]; im[j] = re[j] * vi[j] + im[j] * vr[j]; re[j] = a; }
      for (let j = 0; j < N; j++) {
        const m = mask[j]; if (m === 1) continue;
        const lost = (re[j] * re[j] + im[j] * im[j]) * (1 - m * m) * dx;
        if (j < N / 2) this.absL += lost; else this.absR += lost;
        re[j] *= m; im[j] *= m;
      }
      this.t += this.dt;
    }
  }
  // T: probability to the right of the barrier, R: to the left, both with what the edges absorbed; B: inside it.
  parts() {
    const { re, im, x, N, dx, L } = this; let l = 0, r = 0, m = 0;
    for (let j = 0; j < N; j++) { const p = (re[j] * re[j] + im[j] * im[j]) * dx; if (x[j] < 0) l += p; else if (x[j] > L) r += p; else m += p; }
    return { T: r + this.absR, R: l + this.absL, B: m };
  }
  near(a = 15) { const { re, im, x, N, dx, L } = this; let s = 0; for (let j = 0; j < N; j++) if (x[j] > -a && x[j] < this.L + a) s += (re[j] ** 2 + im[j] ** 2) * dx; return s; }
  get done() { return this.t > 5 && this.near() < 1e-4; }
}
// The whole run, for the check: evolve until less than 1e-4 of the probability is within 15 ℓ of the barrier.
export function run(opts, tmax = 1000) { const p = new Packet(opts); while (p.t < tmax && !p.done) p.step(50); return { ...p.parts(), t: p.t }; }

const EMAX = 2.2;   // the plot of T against E runs to 2.2 V0
const CSS = `
:host{display:block;color-scheme:light;container-type:inline-size;padding-right:2px;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){color-scheme:dark;--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.ctl{display:grid;grid-template-columns:1fr;gap:0 28px}
label{display:grid;grid-template-columns:7.4em 1fr 3.4em;gap:10px;align-items:center;min-height:32px}
label output{text-align:right;font-variant-numeric:tabular-nums} input[type=range]{width:100%;margin:0;accent-color:var(--acc)}
.row{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;margin:4px 0}
button{font:inherit;color:var(--fg);background:none;border:1px solid var(--hair);padding:4px 12px;cursor:pointer;min-height:34px}
button:hover{border-color:var(--dim)} button.main{border-color:var(--acc);color:var(--acc);font-weight:600}
button:focus-visible,input:focus-visible{outline:2px solid var(--acc);outline-offset:1px}
.chk{display:inline-flex;gap:6px;align-items:center;min-height:34px;grid-template-columns:none} .chk input{accent-color:var(--acc);width:auto}
i{font-family:serif}
canvas{width:100%;display:block}
.wave{aspect-ratio:1.55/1;margin-top:6px}
.low{display:grid;grid-template-columns:1fr;gap:6px 24px;align-items:center;margin-top:6px}
.tt,.te{aspect-ratio:1.7/1}
.out{display:flex;flex-wrap:wrap;gap:2px 20px;font-variant-numeric:tabular-nums;margin-top:6px} .out .a{color:var(--acc);font-weight:600} .out .b{color:var(--c2);font-weight:600} .out .b .lg{font-weight:400}
.note{color:var(--dim);font-size:.82em;margin:4px 0 0}
@container (min-width:640px){.ctl{grid-template-columns:1fr 1fr}.low{grid-template-columns:1fr 1fr}.wave{aspect-ratio:2.6/1}}
:host([slide]) :is(sub,sup){font-size:max(16px,.8em)} :host([slide]){font-size:19px} :host([slide]) .note,:host([slide]) .opt,:host([slide]) .out .x{display:none}
/* <q1-barrier slide>: fits 866 × 350 px; the wave on top, then the controls and the two plots in one row, then the numbers */
:host([slide]) .lay{display:grid;grid-template-columns:minmax(0,.86fr) minmax(0,1fr) minmax(0,1fr);grid-template-areas:'wave wave wave' 'ctl tt te' 'out out out';gap:2px 18px;align-items:center}
:host([slide]) .ctl{grid-area:ctl;grid-template-columns:1fr} :host([slide]) .wave{grid-area:wave;aspect-ratio:5.6/1;margin:0} :host([slide]) .low{display:contents} :host([slide]) .tt{grid-area:tt;aspect-ratio:1.9/1} :host([slide]) .te{grid-area:te;aspect-ratio:1.9/1} :host([slide]) .out{grid-area:out;margin:0}
:host([slide]) .lg{display:none} :host([slide]) label{grid-template-columns:3.2em 1fr 2.6em;min-height:34px}`;
class Barrier extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' }), sl = (k, t, min, max, step, al) => `<label><span>${t}</span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" aria-label="${al}"><output></output></label>`;
    r.innerHTML = `<style>${CSS}</style>
      <div class="lay"><div class="ctl">${sl('E', '<span class="lg">Energy </span><i>E</i>₀/<i>V</i>₀', 0.2, 2, 0.01, 'Energy at the mean momentum, in units of the barrier height')}
        ${sl('L', '<span class="lg">Barrier width </span><i>L</i>', 0.2, 3, 0.05, 'Barrier width in units of ħ over the square root of 2 m V0')}
        ${sl('s', '<span class="lg">Packet width </span><i>σ</i>', 3, 10, 0.1, 'Spread of the packet in position')}
        <div class="row"><button class="main play">Pause</button><button class="again">Restart</button><label class="chk opt"><input type="checkbox" class="re"><span>Show Re <i>ψ</i></span></label></div></div>
      <canvas class="wave" role="img"></canvas>
      <div class="low"><canvas class="tt" role="img" aria-label="Transmitted and reflected probability against time"></canvas><canvas class="te" role="img"></canvas></div>
      <div class="out" aria-live="off"></div>
      </div><p class="note">Units: ħ = 2<i>m</i> = <i>V</i>₀ = 1; <i>x</i>, <i>L</i> and <i>σ</i> in ħ/√(2<i>mV</i>₀), <i>t</i> in ħ/<i>V</i>₀. In the plot of <i>T</i> against <i>E</i> the shaded curve is the packet's distribution of momenta, drawn at <i>E</i> = <i>p</i>²/2<i>m</i>, and the dot at <i>E</i>₀ is the probability transmitted so far. Split-operator method on 2048 points.</p>`;
    this.v = { E: 0.7, L: 1.5, s: 6 }; this.playing = true; this.visible = false; this.hist = [];
    this.cw = r.querySelector('.wave'); this.ct = r.querySelector('.tt'); this.ce = r.querySelector('.te');
    r.querySelectorAll('input[type=range]').forEach((i) => i.addEventListener('input', () => { this.v[i.dataset.k] = +i.value; this.reset(); this.playing = true; this.go(); }));
    r.querySelector('.play').onclick = () => { if (this.sim.done) this.reset(); this.playing = !this.playing; this.go(); };
    r.querySelector('.again').onclick = () => { this.reset(); this.playing = true; this.go(); };
    r.querySelector('.re').onchange = (e) => { this.showRe = e.target.checked; this.draw(); };
    (this.ro = new ResizeObserver(() => this.draw())).observe(this.cw);
    this.io = new IntersectionObserver((es) => { this.visible = es[0].isIntersecting; this.go(); }, { threshold: 0.25 }); this.io.observe(this);
    const sync = () => { this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark')); this.draw(); };
    (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    this.reset();
  }
  disconnectedCallback() { this.mo?.disconnect(); this.ro?.disconnect(); this.io?.disconnect(); cancelAnimationFrame(this.raf); }
  reset() {
    const { E, L, s } = this.v;
    this.sim = new Packet({ E, L, sigma: s }); this.hist = [[0, 0, 0]];
    this.Tavg = averagedT(E, L, s); this.T0 = transmission(E, L); this.Tc = Array.from({ length: 331 }, (_, i) => transmission((EMAX * i) / 330, L));
    // display: the packet's start to the same distance beyond the barrier; time axis: until the slowest part has left
    this.X = 7.5 * s + 10; this.tEnd = (4.5 * s + 6 + L + 4 * s + 15) / (2 * Math.max(0.25, Math.sqrt(E) - 1.5 / (2 * s)));
    this.update();
  }
  // seek(t): evolve to the time t at once (used for still pictures)
  seek(t) { while (this.sim.t < t - 1e-9) { this.sim.step(10); const p = this.sim.parts(); this.hist.push([this.sim.t, p.T, p.R]); } this.update(); }
  go() {
    cancelAnimationFrame(this.raf);
    if (!(this.playing && this.visible) || this.sim.done) { this.update(); return; }
    const f = () => {
      if (!this.isConnected || !this.playing || !this.visible) return;
      // about seven seconds for the packet to cross the display
      const v = 2 * Math.sqrt(this.v.E), n = Math.min(300, Math.max(4, Math.round((2 * this.X) / (v * 7 * 60 * this.sim.dt))));
      this.sim.step(n); const p = this.sim.parts(); this.hist.push([this.sim.t, p.T, p.R]);
      if (this.sim.done || this.sim.t > 4 * this.tEnd) this.playing = false;   // stop once the packet has left, or very slow parts remain
      this.update(); if (this.playing) this.raf = requestAnimationFrame(f);
    };
    this.raf = requestAnimationFrame(f);
  }
  update() {
    const r = this.shadowRoot, p = (this.now = this.sim.parts());
    r.querySelectorAll('input[type=range]').forEach((i) => { const v = this.v[i.dataset.k]; i.value = v; i.nextElementSibling.textContent = v.toFixed(i.dataset.k === 's' ? 1 : 2); });
    r.querySelector('.out').innerHTML = `<span class="x"><i>t</i> = ${this.sim.t.toFixed(1)}</span><span class="a">transmitted ${p.T.toFixed(4)}</span><span class="x">reflected ${p.R.toFixed(4)}</span>` +
      `<span class="b"><i>P</i><sub>t</sub> = ${this.Tavg.toFixed(4)}<span class="lg"> (<i>T</i> averaged over the packet)</span></span><span><i>T</i>(<i>E</i>₀) = ${this.T0.toFixed(4)}</span><span class="x">⟨<i>E</i>⟩/<i>V</i>₀ = ${(this.v.E + 1 / (4 * this.v.s * this.v.s)).toFixed(3)}</span>`;
    this.ce.setAttribute('aria-label', `T against E for a barrier of width ${this.v.L}: T(E0) = ${this.T0.toFixed(3)}, averaged over the packet ${this.Tavg.toFixed(3)}, transmitted so far ${p.T.toFixed(3)}.`);
    const b = r.querySelector('.play'); b.textContent = this.sim.done ? 'Run again' : this.playing ? 'Pause' : 'Play';
    this.cw.setAttribute('aria-label', `Probability density of the packet at t = ${this.sim.t.toFixed(1)}; ${p.T.toFixed(3)} transmitted so far; exact averaged T = ${this.Tavg.toFixed(3)}.`);
    this.draw();
  }
  colors() { const cs = getComputedStyle(this), c = (k) => cs.getPropertyValue('--' + k).trim(); return { fg: c('fg'), dim: c('dim'), acc: c('acc'), c2: c('c2'), hair: c('hair'), fs: parseFloat(cs.fontSize), fam: cs.fontFamily }; }
  canvas(cv) {
    const W = cv.clientWidth, H = cv.clientHeight, dpr = globalThis.devicePixelRatio || 1; if (!W || !H) return null;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = 'round'; return { g, W, H };
  }
  draw() {
    if (!this.sim || !this.cw) return;
    const C = this.colors(), fs = C.fs * 0.85, font = `${fs}px ${C.fam}`;
    let c = this.canvas(this.cw);
    if (c) {
      const { g, W, H } = c, s = this.sim, L = this.v.L, X = this.X, xa = L / 2 - X, xb = L / 2 + X;
      const l = 8, rr = W - 8, top = 8, base = this.showRe ? H * 0.72 : H - fs * 2.2, ht = base - top;
      const px = (x) => l + ((x - xa) / (xb - xa)) * (rr - l);
      const peak = 1 / (Math.sqrt(2 * Math.PI) * this.v.s), ys = (0.27 * ht) / peak;   // the starting peak at 27 % of the height: room for the fringes, up to 3.7 times it
      const yE = (e) => base - (e * 0.82 * ht) / Math.max(1, this.v.E);   // energies: the larger of V0 and E0 at 82 % of the height
      // the barrier and the energy E0
      g.fillStyle = C.hair; g.globalAlpha = 0.8; g.fillRect(px(0), yE(1), Math.max(2, px(L) - px(0)), base - yE(1)); g.globalAlpha = 1;
      g.strokeStyle = C.dim; g.lineWidth = 1; g.strokeRect(px(0), yE(1), Math.max(2, px(L) - px(0)), base - yE(1));
      g.font = font; g.fillStyle = C.dim; g.textBaseline = 'bottom'; g.textAlign = 'left'; g.fillText('V₀', px(L) + 5, yE(1) + 1);
      g.setLineDash([5, 4]); g.strokeStyle = C.c2; g.beginPath(); g.moveTo(l, yE(this.v.E)); g.lineTo(rr, yE(this.v.E)); g.stroke(); g.setLineDash([]);
      g.fillStyle = C.c2; g.textAlign = 'right'; g.fillText('E₀', rr, yE(this.v.E) - 2);
      // axis with ticks every 10 or 20
      g.strokeStyle = C.dim; g.beginPath(); g.moveTo(l, base); g.lineTo(rr, base); g.stroke();
      const st = X > 60 ? 20 : 10; g.fillStyle = C.dim; g.textBaseline = 'top'; g.textAlign = 'center';
      for (let x = Math.ceil(xa / st) * st; x <= xb; x += st) { g.beginPath(); g.moveTo(px(x), base); g.lineTo(px(x), base + 4); g.stroke(); if (px(x) > l + 14 && px(x) < rr - 30) g.fillText(String(x).replace('-', '−'), px(x), base + 6); }
      g.textAlign = 'right'; g.fillText('x', rr, base + 6);
      // |ψ|² filled, Re ψ as a line
      const j0 = Math.max(0, Math.floor((xa - s.x[0]) / s.dx)), j1 = Math.min(s.N - 1, Math.ceil((xb - s.x[0]) / s.dx));
      g.beginPath(); g.moveTo(px(s.x[j0]), base);
      for (let j = j0; j <= j1; j++) g.lineTo(px(s.x[j]), Math.max(top, base - ys * (s.re[j] ** 2 + s.im[j] ** 2)));
      g.lineTo(px(s.x[j1]), base); g.closePath(); g.fillStyle = C.acc; g.globalAlpha = 0.22; g.fill(); g.globalAlpha = 1;
      g.beginPath(); for (let j = j0; j <= j1; j++) g.lineTo(px(s.x[j]), Math.max(top, base - ys * (s.re[j] ** 2 + s.im[j] ** 2))); g.strokeStyle = C.acc; g.lineWidth = 1.8; g.stroke();
      if (this.showRe) {
        const ya = ys * Math.sqrt(peak); g.beginPath();
        for (let j = j0; j <= j1; j++) g.lineTo(px(s.x[j]), Math.min(H - 2, Math.max(top, base - ya * s.re[j])));
        g.strokeStyle = C.fg; g.globalAlpha = 0.6; g.lineWidth = 0.9; g.stroke(); g.globalAlpha = 1;
      }
      g.fillStyle = C.acc; g.textAlign = 'left'; g.textBaseline = 'top'; g.font = `${fs * 1.05}px ${C.fam}`; g.fillText('|ψ(x, t)|²', l + 2, top);
      if (this.showRe) { g.fillStyle = C.fg; g.fillText('Re ψ', l + 2, top + fs * 1.4); }
    }
    c = this.canvas(this.ct);
    if (c) {
      const { g, W, H } = c, l = fs * 2.6, rr = W - fs * 4.6, top = fs * 1.7, b = H - fs * 2.4;
      const tm = Math.max(this.tEnd, this.sim.t), px = (t) => l + (t / tm) * (rr - l), py = (p) => b - p * (b - top);
      g.font = font; g.strokeStyle = C.dim; g.lineWidth = 1; g.strokeRect(l, top, rr - l, b - top);
      g.fillStyle = C.dim; g.textAlign = 'right'; g.textBaseline = 'middle';
      for (const p of [0, 0.5, 1]) { g.fillText(String(p), l - 5, py(p)); if (p > 0 && p < 1) { g.strokeStyle = C.hair; g.beginPath(); g.moveTo(l, py(p)); g.lineTo(rr, py(p)); g.stroke(); } }
      g.textAlign = 'center'; g.textBaseline = 'top';
      const st = [5, 10, 20, 50, 100, 200, 500].find((q) => tm / q <= 5);
      for (let t = 0; t <= tm; t += st) if (px(t) < rr - 20) g.fillText(String(t), px(t), b + 4);
      g.textAlign = 'right'; g.fillText('t', rr, b + 4);
      const hline = (p, col, dash, text) => { g.strokeStyle = col; g.setLineDash(dash); g.lineWidth = 1.4; g.beginPath(); g.moveTo(l, py(p)); g.lineTo(rr, py(p)); g.stroke(); g.setLineDash([]); g.fillStyle = col; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, rr + 5, py(p)); };
      const near = Math.abs(py(this.Tavg) - py(this.T0)) < fs * 1.1;
      hline(this.T0, C.dim, [2, 3], near ? '' : 'T(E₀)'); hline(this.Tavg, C.c2, [6, 4], near ? 'Pₜ, T(E₀)' : 'Pₜ');
      const curve = (k, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); this.hist.forEach((h, i) => (i ? g.lineTo(px(h[0]), py(h[k])) : g.moveTo(px(h[0]), py(h[k])))); g.stroke(); };
      curve(2, C.dim, 1); curve(1, C.acc, 2.2);
      const last = this.hist[this.hist.length - 1];
      g.fillStyle = C.acc; g.beginPath(); g.arc(px(last[0]), py(last[1]), 3.5, 0, 2 * Math.PI); g.fill();
      g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = C.acc; g.fillText('transmitted', l, 1); const w1 = g.measureText('transmitted').width; g.fillStyle = C.dim; g.fillText('reflected', l + w1 + 16, 1);
    }
    // T against E for this barrier, the packet's momenta drawn at E = k², and where the run stands: the dot at E0 rises to the average
    c = this.canvas(this.ce);
    if (c) {
      const { g, W, H } = c, l = fs * 2.6, rr = W - fs * 0.8, top = fs * 1.7, b = H - fs * 2.4, px = (e) => l + (e / EMAX) * (rr - l), py = (p) => b - p * (b - top);
      const k0 = Math.sqrt(this.v.E), sg = this.v.s;
      g.font = font; g.beginPath(); g.moveTo(px(0), b);
      for (let i = 0; i <= 330; i++) { const e = (EMAX * i) / 330; g.lineTo(px(e), b - 0.5 * (b - top) * Math.exp(-2 * sg * sg * (Math.sqrt(e) - k0) ** 2)); }
      g.lineTo(px(EMAX), b); g.closePath(); g.fillStyle = C.acc; g.globalAlpha = 0.22; g.fill(); g.globalAlpha = 1;
      g.strokeStyle = C.dim; g.lineWidth = 1; g.strokeRect(l, top, rr - l, b - top);
      g.fillStyle = C.dim; g.textAlign = 'right'; g.textBaseline = 'middle';
      for (const p of [0, 0.5, 1]) { g.fillText(String(p), l - 5, py(p)); if (p === 0.5) { g.strokeStyle = C.hair; g.beginPath(); g.moveTo(l, py(p)); g.lineTo(rr, py(p)); g.stroke(); } }
      g.textAlign = 'center'; g.textBaseline = 'top'; g.strokeStyle = C.dim;
      for (const e of [0, 1, 2]) { g.beginPath(); g.moveTo(px(e), b); g.lineTo(px(e), b + 4); g.stroke(); g.fillText(String(e), px(e), b + 5); }
      g.fillText('E/V₀', px(1.5), b + 5);
      g.strokeStyle = C.fg; g.lineWidth = 1.8; g.beginPath(); this.Tc.forEach((t, i) => (i ? g.lineTo(px((EMAX * i) / 330), py(t)) : g.moveTo(px(0), py(t)))); g.stroke();
      g.strokeStyle = C.c2; g.setLineDash([6, 4]); g.lineWidth = 1.4; g.beginPath(); g.moveTo(l, py(this.Tavg)); g.lineTo(rr, py(this.Tavg)); g.stroke(); g.setLineDash([]);
      g.strokeStyle = C.acc; g.lineWidth = 1; g.beginPath(); g.moveTo(px(this.v.E), b); g.lineTo(px(this.v.E), top); g.stroke();
      g.fillStyle = C.fg; g.beginPath(); g.arc(px(this.v.E), py(this.T0), 3, 0, 2 * Math.PI); g.fill();
      g.fillStyle = C.acc; g.beginPath(); g.arc(px(this.v.E), py(this.now.T), 4.5, 0, 2 * Math.PI); g.fill();
      g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = C.fg; g.fillText('T(E)', l, 1); let w1 = g.measureText('T(E)').width + 14;
      g.fillStyle = C.c2; g.fillText('Pₜ', l + w1, 1); w1 += g.measureText('Pₜ').width + 14; g.fillStyle = C.acc; g.fillText('packet', l + w1, 1);
    }
  }
}
if (globalThis.customElements && !customElements.get('q1-barrier')) customElements.define('q1-barrier', Barrier);
export default { render({ el }) { el.append(document.createElement('q1-barrier')); } };
