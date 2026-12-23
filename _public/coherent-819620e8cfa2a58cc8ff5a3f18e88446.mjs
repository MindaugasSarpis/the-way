// A coherent state of the harmonic oscillator moving in the potential: the custom element <q1-coherent>. No framework,
// no imports: the notes page loads it through MyST's widget interface (render({el})), a slide uses the tag itself
// (<q1-coherent slide>, <q1-coherent cat> starts with the superposition). Section 7 of Q1 (eq-Q1-coherent,
// eq-Q1-coherent-motion, eq-Q1-hermite-functions).
//
// Units: x0 = √(ħ/mω) = 1, ω = 1, ħ = 1; energies in ħω, V(x) = x²/2. With α = a + ib,
//   ⟨x|α⟩ = π^(−1/4) exp(−x²/2 + √2 αx − α²/2 − |α|²/2),   |⟨x|α⟩|² = π^(−1/2) exp(−(x − √2 a)²),
// and |α(t)⟩ = e^{−it/2} |α e^{−it}⟩ (the factor e^{−it/2} is the zero-point phase; it matters for nothing drawn here,
// but the check against the expansion keeps it). The superposition is (|α⟩ + |−α⟩) / √(2(1 + e^{−2|α|²})), the sum of
// the two wave functions with their phases as above. The check (checks/interactive_coherent.test.mjs) compares both
// with Σ c_n e^{−i(n+½)t} φ_n(x), c_n = e^{−|α|²/2} αⁿ/√n!, φ_n the Hermite functions, up to n = 60.
export function coherentPsi(x, a, b, t = 0) {   // α = a + ib at t = 0; returns [Re ψ, Im ψ] at time t
  const c = Math.cos(t), s = Math.sin(t), at = a * c + b * s, bt = b * c - a * s;   // α e^{−it}
  const re = -x * x / 2 + Math.SQRT2 * at * x - at * at, im = Math.SQRT2 * bt * x - at * bt - t / 2, m = Math.PI ** -0.25 * Math.exp(re);
  return [m * Math.cos(im), m * Math.sin(im)];
}
export const catNorm = (a, b) => 1 / Math.sqrt(2 * (1 + Math.exp(-2 * (a * a + b * b))));
export function catPsi(x, a, b, t = 0) {
  const p = coherentPsi(x, a, b, t), q = coherentPsi(x, -a, -b, t), n = catNorm(a, b);
  return [n * (p[0] + q[0]), n * (p[1] + q[1])];
}
// φ_0 … φ_nmax at x by the recurrence φ_{n+1} = √(2/(n+1)) x φ_n − √(n/(n+1)) φ_{n−1}
export function hermiteFunctions(x, nmax) {
  const f = new Float64Array(nmax + 1); f[0] = Math.PI ** -0.25 * Math.exp(-x * x / 2);
  if (nmax > 0) f[1] = Math.SQRT2 * x * f[0];
  for (let n = 1; n < nmax; n++) f[n + 1] = Math.sqrt(2 / (n + 1)) * x * f[n] - Math.sqrt(n / (n + 1)) * f[n - 1];
  return f;
}
// c_n = e^{−|α|²/2} αⁿ/√n! as [Re, Im] pairs
export function coefficients(a, b, nmax) {
  const c = [[Math.exp(-(a * a + b * b) / 2), 0]];
  for (let n = 1; n <= nmax; n++) { const [r, i] = c[n - 1], k = 1 / Math.sqrt(n); c.push([(r * a - i * b) * k, (r * b + i * a) * k]); }
  return c;
}
export function expansionPsi(x, a, b, t = 0, nmax = 60, cat = false) {
  const f = hermiteFunctions(x, nmax), c = coefficients(a, b, nmax), n = cat ? catNorm(a, b) : 1; let re = 0, im = 0;
  for (let k = 0; k <= nmax; k++) {
    if (cat && k % 2) continue;
    const w = cat ? 2 * n : 1, ph = -(k + 0.5) * t, cr = Math.cos(ph), ci = Math.sin(ph), [ar, ai] = c[k];
    re += w * f[k] * (ar * cr - ai * ci); im += w * f[k] * (ar * ci + ai * cr);
  }
  return [re, im];
}
// P(n) = e^{−|α|²} |α|^{2n}/n!; for the superposition 4N²P(n) for even n and 0 for odd n
export function pn(n, A, cat = false) {
  let p = Math.exp(-A * A); for (let k = 1; k <= n; k++) p *= (A * A) / k;
  return cat ? (n % 2 ? 0 : 4 * catNorm(A, 0) ** 2 * p) : p;
}

const CSS = `
:host{display:block;color-scheme:light;container-type:inline-size;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){color-scheme:dark;--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.ctl{display:grid;grid-template-columns:1fr;gap:0 28px}
label{display:grid;grid-template-columns:5.6em 1fr 3.4em;gap:10px;align-items:center;min-height:32px}
label output{text-align:right;font-variant-numeric:tabular-nums} input[type=range]{width:100%;margin:0;accent-color:var(--acc)}
.row{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;margin:4px 0}
button{font:inherit;color:var(--fg);background:none;border:1px solid var(--hair);padding:4px 12px;cursor:pointer;min-height:34px}
button:hover{border-color:var(--dim)} button.main{border-color:var(--acc);color:var(--acc);font-weight:600}
button:focus-visible,input:focus-visible{outline:2px solid var(--acc);outline-offset:1px}
.chk{display:inline-flex;gap:6px;align-items:center;min-height:34px} .chk input{accent-color:var(--acc);width:auto;margin:0}
i{font-family:serif}
canvas{width:100%;display:block}
.pics{display:grid;grid-template-columns:1fr;gap:8px 22px;margin-top:6px}
.main-c{aspect-ratio:1.45/1} .side{display:grid;grid-template-columns:1fr;gap:8px}
.xt,.bars{aspect-ratio:2.1/1}
@container (min-width:640px){.ctl{grid-template-columns:1fr 1fr}.pics{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr)}.main-c{aspect-ratio:1.25/1}}
.out{display:flex;flex-wrap:wrap;gap:2px 20px;font-variant-numeric:tabular-nums;margin-top:6px} .out b{color:var(--acc);font-weight:600} .out .k{color:var(--c2)}
.note{color:var(--dim);font-size:.82em;margin:4px 0 0}
:host([slide]) :is(sub,sup){font-size:max(16px,.8em)} /* <q1-coherent slide>: fits 866 × 370 px */
:host([slide]){font-size:19px} :host([slide]) .note,:host([slide]) .zero{display:none} :host([slide]) .ctl{grid-template-columns:1fr 1fr auto}
:host([slide]) .row{margin:0} :host([slide]) .ctl label{grid-template-columns:2.9em 1fr 2.7em;gap:8px} :host([slide]) .pics{margin-top:2px} :host([slide]) .main-c{aspect-ratio:1.82/1} :host([slide]) .xt,:host([slide]) .bars{aspect-ratio:3.05/1}`;
class Coherent extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${CSS}</style>
      <div class="ctl"><label><span>|<i>α</i>|</span><input type="range" data-k="A" min="0" max="4" step="0.05" aria-label="Modulus of alpha"><output></output></label>
        <label><span>arg <i>α</i></span><input type="range" data-k="p" min="0" max="360" step="1" aria-label="Phase of alpha at t = 0, degrees"><output></output></label>
        <div class="row"><button class="main play">Pause</button><button class="zero">t = 0</button>
          <label class="chk"><input type="checkbox" class="cat"><span>Superposition |<i>α</i>⟩ + |−<i>α</i>⟩</span></label></div></div>
      <div class="pics"><canvas class="main-c" role="img"></canvas>
        <div class="side"><canvas class="xt" role="img" aria-label="Mean position against time, with the classical trajectory"></canvas><canvas class="bars" role="img"></canvas></div></div>
      <div class="out"></div>
      <p class="note">Units: <i>x</i>₀ = √(ħ/<i>mω</i>) = 1, energies in ħ<i>ω</i>, time in 1/<i>ω</i>. The density is drawn on the line of the mean energy.</p>`;
    this.v = { A: 2, p: 0 }; this.t = 0; this.cat = this.hasAttribute('cat'); this.playing = true; this.visible = false; this.hist = [];
    r.querySelector('.cat').checked = this.cat;
    this.cm = r.querySelector('.main-c'); this.cx = r.querySelector('.xt'); this.cb = r.querySelector('.bars');
    r.querySelectorAll('input[type=range]').forEach((i) => i.addEventListener('input', () => { this.v[i.dataset.k] = +i.value; this.hist = []; this.update(); }));
    r.querySelector('.cat').onchange = (e) => { this.cat = e.target.checked; this.hist = []; this.update(); };
    r.querySelector('.play').onclick = () => { this.playing = !this.playing; this.go(); };
    r.querySelector('.zero').onclick = () => { this.t = 0; this.hist = []; this.update(); };
    (this.ro = new ResizeObserver(() => this.draw())).observe(this.cm);
    this.io = new IntersectionObserver((es) => { this.visible = es[0].isIntersecting; this.go(); }, { threshold: 0.25 }); this.io.observe(this);
    const sync = () => { this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark')); this.draw(); };
    (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    this.update();
  }
  disconnectedCallback() { this.mo?.disconnect(); this.ro?.disconnect(); this.io?.disconnect(); cancelAnimationFrame(this.raf); }
  get ab() { const p = this.v.p * Math.PI / 180; return [this.v.A * Math.cos(p), this.v.A * Math.sin(p)]; }
  // seek(t): jump to the time t, filling the trace of ⟨x⟩ since the last multiple of 2π (used for still pictures)
  seek(t) { this.t = t; this.hist = []; const t0 = Math.floor(t / (2 * Math.PI)) * 2 * Math.PI; for (let u = t0; u <= t; u += 0.02) this.record(u); this.update(); }
  go() {
    cancelAnimationFrame(this.raf); this.update();
    if (!(this.playing && this.visible)) return;
    let last = performance.now();
    const f = (now) => {
      if (!this.isConnected || !this.playing || !this.visible) return;
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      const t0 = this.t; this.t += dt * (2 * Math.PI / 5);   // one period in five seconds
      if (Math.floor(this.t / (2 * Math.PI)) !== Math.floor(t0 / (2 * Math.PI))) this.hist = [];
      this.update(); this.raf = requestAnimationFrame(f);
    };
    this.raf = requestAnimationFrame(f);
  }
  // density on a grid, its mean and spread at time t
  grid(t, X, n = 600) {
    const [a, b] = this.ab, psi = this.cat ? catPsi : coherentPsi, xs = new Float64Array(n + 1), rho = new Float64Array(n + 1);
    let m0 = 0, m1 = 0, m2 = 0; const h = (2 * X) / n;
    for (let i = 0; i <= n; i++) { const x = (xs[i] = -X + i * h), [re, im] = psi(x, a, b, t); rho[i] = re * re + im * im; const w = i === 0 || i === n ? 0.5 : 1; m0 += w * rho[i]; m1 += w * rho[i] * x; m2 += w * rho[i] * x * x; }
    const mean = m1 / m0; return { xs, rho, mean, sd: Math.sqrt(Math.max(0, m2 / m0 - mean * mean)) };
  }
  get X() { return Math.max(4.8, Math.SQRT2 * this.v.A + 3.4); }
  record(t) { const g = this.grid(t, 12, 400); this.hist.push([t, g.mean, g.sd]); }
  update() {
    const r = this.shadowRoot, A = this.v.A, [a, b] = this.ab;
    r.querySelectorAll('input[type=range]').forEach((i) => { const v = this.v[i.dataset.k]; i.value = v; i.nextElementSibling.textContent = i.dataset.k === 'A' ? v.toFixed(2) : `${v}°`; });
    r.querySelector('.play').textContent = this.playing ? 'Pause' : 'Play';
    this.g = this.grid(this.t, this.X); this.record(this.t);
    const xc = Math.SQRT2 * A * Math.cos(this.t - this.v.p * Math.PI / 180), E = this.cat ? A * A * Math.tanh(A * A) + 0.5 : A * A + 0.5, f = (x) => (x < -0.0005 ? '−' : '') + Math.abs(x).toFixed(3);
    r.querySelector('.out').innerHTML = `<span><i>ωt</i> = ${this.t.toFixed(2)}</span><span><b>⟨<i>x</i>⟩ = ${f(this.g.mean)}</b></span>` +
      (this.cat ? '' : `<span class="k">classical √2 Re <i>α</i>(<i>t</i>) = ${f(xc)}</span>`) + `<span>Δ<i>x</i> = ${this.g.sd.toFixed(3)}</span><span>⟨<i>E</i>⟩ = ${E.toFixed(2)} ħ<i>ω</i></span>`;
    this.cm.setAttribute('aria-label', `Probability density in the potential x²/2 at t = ${this.t.toFixed(2)}; mean position ${this.g.mean.toFixed(2)}.`);
    this.cb.setAttribute('aria-label', `Probabilities P(n), mean n = ${(this.cat ? A * A * Math.tanh(A * A) : A * A).toFixed(2)}.`);
    this.draw();
  }
  colors() { const cs = getComputedStyle(this), c = (k) => cs.getPropertyValue('--' + k).trim(); return { fg: c('fg'), dim: c('dim'), acc: c('acc'), c2: c('c2'), hair: c('hair'), fs: parseFloat(cs.fontSize), fam: cs.fontFamily }; }
  canvas(cv) {
    const W = cv.clientWidth, H = cv.clientHeight, dpr = globalThis.devicePixelRatio || 1; if (!W || !H) return null;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineJoin = 'round'; return { g, W, H };
  }
  draw() {
    if (!this.g || !this.cm) return;
    const C = this.colors(), fs = C.fs * 0.85, font = `${fs}px ${C.fam}`, A = this.v.A, X = this.X, ticks = (m) => (m > 6 ? [-8, -4, 0, 4, 8] : [-4, -2, 0, 2, 4]);
    // 1. potential and density
    let c = this.canvas(this.cm);
    if (c) {
      const { g, W, H } = c, l = fs * 2.2, rr = W - 6, top = 6, base = H - fs * 2, E = this.cat ? A * A * Math.tanh(A * A) + 0.5 : A * A + 0.5;
      // the highest density at 30 % of the height (34 % for the superposition, whose fringes reach 4N² times one packet), and room for it above the mean-energy line
      const hi = this.cat ? 0.34 : 0.3, ym = Math.max((X * X) / 2 * 0.62, E + 2.2, E / (0.8 - hi)), dh = (hi * (base - top)) / (Math.PI ** -0.5 * (this.cat ? 4 * catNorm(...this.ab) ** 2 : 1));
      const px = (x) => l + ((x + X) / (2 * X)) * (rr - l), py = (e) => base - (e / ym) * (base - top);
      g.save(); g.beginPath(); g.rect(l, top, rr - l, base - top); g.clip();
      g.strokeStyle = C.hair; g.lineWidth = 1;
      for (let n = 0; n + 0.5 < ym; n += ym > 12 ? 2 : 1) { g.beginPath(); g.moveTo(px(-Math.sqrt(2 * n + 1)), py(n + 0.5)); g.lineTo(px(Math.sqrt(2 * n + 1)), py(n + 0.5)); g.stroke(); }
      g.strokeStyle = C.fg; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i <= 200; i++) { const x = -X + (2 * X * i) / 200; g.lineTo(px(x), py((x * x) / 2)); } g.stroke();
      // the classical particle at √2 Re α(t), and the mean energy line
      g.setLineDash([5, 4]); g.strokeStyle = C.dim; g.beginPath(); g.moveTo(px(-Math.sqrt(2 * E)), py(E)); g.lineTo(px(Math.sqrt(2 * E)), py(E)); g.stroke(); g.setLineDash([]);
      const { xs, rho } = this.g, on = Array.from(rho, (q) => dh * q > 0.4);   // drawn where it is more than 0.4 px high
      g.beginPath(); g.moveTo(px(xs[0]), py(E)); for (let i = 0; i < xs.length; i++) g.lineTo(px(xs[i]), py(E) - dh * rho[i]); g.lineTo(px(xs[xs.length - 1]), py(E)); g.closePath();
      g.fillStyle = C.acc; g.globalAlpha = 0.22; g.fill(); g.globalAlpha = 1;
      g.beginPath(); for (let i = 0; i < xs.length; i++) { if (!on[i]) continue; (i && on[i - 1] ? g.lineTo : g.moveTo).call(g, px(xs[i]), py(E) - dh * rho[i]); } g.strokeStyle = C.acc; g.lineWidth = 1.8; g.stroke();
      const xc = Math.SQRT2 * A * Math.cos(this.t - (this.v.p * Math.PI) / 180);
      if (!this.cat) { g.fillStyle = C.c2; g.beginPath(); g.arc(px(xc), py((xc * xc) / 2), 5, 0, 2 * Math.PI); g.fill(); }
      g.restore();
      g.strokeStyle = C.dim; g.lineWidth = 1; g.beginPath(); g.moveTo(l, top); g.lineTo(l, base); g.lineTo(rr, base); g.stroke();
      g.font = font; g.fillStyle = C.dim; g.textAlign = 'center'; g.textBaseline = 'top';
      for (const x of ticks(X)) if (Math.abs(x) < X) { g.fillText(String(x).replace('-', '−'), px(x), base + 4); }
      g.textAlign = 'right'; g.fillText('x', rr, base + 4);
      g.textBaseline = 'middle'; const es = ym > 20 ? 10 : ym > 8 ? 4 : 2;
      for (let e = 0; e < ym; e += es) g.fillText(String(e), l - 4, py(e));
      const lx = px(-0.34 * X); g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = C.fg; g.fillText('V(x) = x²/2', lx, top + 2);
      g.fillStyle = C.acc; g.fillText('|ψ(x, t)|²', lx, top + 2 + fs * 1.35);
    }
    // 2. ⟨x⟩ against t, with the classical trajectory over one period
    c = this.canvas(this.cx);
    if (c) {
      const { g, W, H } = c, l = fs * 2.2, rr = W - 6, top = fs * 1.6, b = H - fs * 1.9, T = 2 * Math.PI, t0 = Math.floor(this.t / T) * T;
      const px = (t) => l + ((t - t0) / T) * (rr - l), py = (x) => (top + b) / 2 - (x / X) * ((b - top) / 2);
      g.strokeStyle = C.dim; g.lineWidth = 1; g.strokeRect(l, top, rr - l, b - top);
      g.strokeStyle = C.hair; g.beginPath(); g.moveTo(l, py(0)); g.lineTo(rr, py(0)); g.stroke();
      g.font = font; g.fillStyle = C.dim; g.textAlign = 'right'; g.textBaseline = 'middle';
      for (const x of ticks(X)) if (Math.abs(x) < X) g.fillText(String(x).replace('-', '−'), l - 4, py(x));
      g.textAlign = 'center'; g.textBaseline = 'top';
      const k0 = Math.round(t0 / Math.PI), pl = (k) => (k === 0 ? '0' : k === 1 ? 'π' : `${k}π`);
      [0, 1, 2].forEach((i) => g.fillText(pl(k0 + i), px(t0 + i * Math.PI) + (i === 0 ? 6 : i === 2 ? -10 : 0), b + 3));
      g.textAlign = 'center'; g.fillText('ωt', px(t0 + 1.5 * Math.PI), b + 3);
      const ph = (this.v.p * Math.PI) / 180;
      g.setLineDash([5, 4]); g.strokeStyle = C.c2; g.lineWidth = 1.4;
      for (const sg of this.cat ? [1, -1] : [1]) { g.beginPath(); for (let i = 0; i <= 120; i++) { const t = t0 + (T * i) / 120; g.lineTo(px(t), py(sg * Math.SQRT2 * A * Math.cos(t - ph))); } g.stroke(); }
      g.setLineDash([]);
      const h = this.hist.filter((q) => q[0] >= t0 - 1e-9);
      if (h.length > 1) {
        g.beginPath(); h.forEach((q) => g.lineTo(px(q[0]), py(q[1] + q[2]))); for (let i = h.length - 1; i >= 0; i--) g.lineTo(px(h[i][0]), py(h[i][1] - h[i][2]));
        g.closePath(); g.fillStyle = C.acc; g.globalAlpha = 0.15; g.fill(); g.globalAlpha = 1;
        g.beginPath(); h.forEach((q) => g.lineTo(px(q[0]), py(q[1]))); g.strokeStyle = C.acc; g.lineWidth = 2; g.stroke();
      }
      g.fillStyle = C.acc; g.beginPath(); g.arc(px(this.t), py(this.g.mean), 3.5, 0, 2 * Math.PI); g.fill();
      g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = C.acc; g.fillText('⟨x⟩ ± Δx', l, 2); const w1 = g.measureText('⟨x⟩ ± Δx').width;
      g.fillStyle = C.c2; g.fillText(this.cat ? 'centres of the two packets' : 'classical', l + w1 + 16, 2);
    }
    // 3. P(n)
    c = this.canvas(this.cb);
    if (c) {
      const { g, W, H } = c, l = fs * 3.0, rr = W - 6, top = fs * 1.6, b = H - fs * 1.9, nm = Math.max(12, Math.ceil(A * A + 4.5 * A + 4));
      const P = Array.from({ length: nm + 1 }, (_, n) => pn(n, A, this.cat)), pm = Math.max(...P), ymax = [0.1, 0.2, 0.4, 0.6, 1].find((q) => pm <= q) ?? 1;
      const bw = (rr - l) / (nm + 1), px = (n) => l + (n + 0.5) * bw, py = (p) => b - (p / ymax) * (b - top);
      g.strokeStyle = C.dim; g.lineWidth = 1; g.beginPath(); g.moveTo(l, top); g.lineTo(l, b); g.lineTo(rr, b); g.stroke();
      g.fillStyle = C.acc; P.forEach((p, n) => g.fillRect(px(n) - bw * 0.36, py(p), bw * 0.72, b - py(p)));
      g.font = font; g.fillStyle = C.dim; g.textAlign = 'right'; g.textBaseline = 'middle';
      [0, ymax / 2, ymax].forEach((p) => g.fillText(String(+p.toFixed(3)), l - 4, py(p)));
      g.textAlign = 'center'; g.textBaseline = 'top'; const st = nm > 30 ? 10 : 5;
      for (let n = 0; n <= nm; n += st) g.fillText(String(n), px(n), b + 3);
      g.textAlign = 'right'; g.fillText('n', rr, b + 3);
      const nbar = this.cat ? A * A * Math.tanh(A * A) : A * A;
      g.strokeStyle = C.c2; g.lineWidth = 1.4; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(px(nbar), b); g.lineTo(px(nbar), top); g.stroke(); g.setLineDash([]);   // the mean ⟨n⟩
      g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = C.fg;
      g.fillText('P(n)', l + 4, 2); const wp = g.measureText('P(n)').width + 14;
      g.fillStyle = C.c2; g.fillText(this.cat ? `⟨n⟩ = ${nbar.toFixed(2)}, odd n absent` : `⟨n⟩ = |α|² = ${nbar.toFixed(2)}`, l + 4 + wp, 2);
    }
  }
}
if (globalThis.customElements && !customElements.get('q1-coherent')) customElements.define('q1-coherent', Coherent);
export default { render({ el }) { el.append(document.createElement('q1-coherent')); } };
