// The spherical harmonics Y_ℓ^m on the unit sphere for ℓ ≤ 6: the custom element <q2-ylm>. No framework, no imports: the
// notes page loads it through MyST's widget interface (render({el})), a slide uses the tag itself
// (<q2-ylm slide l="3" m="1" show="re">; show = re, im, abs2 or sum; alpha in degrees; dark).
// Left: the sphere coloured by Re(e^{−iα} Y_ℓ^m) (α = 0: Re Y, α = 90°: Im Y), by |Y_ℓ^m|² or by Σ_m |Y_ℓ^m|², with the
// lines on which the shown function is zero. Right: the surface whose distance from the centre in each direction is the
// size of the shown function, turned together with the sphere; for the sum over m a section through the z axis in which
// the |Y_ℓ^m|² are stacked up to the circle of radius (2ℓ+1)/4π (eq-Q2-unsold).
// Values from the closed form of the page orbital.md (section 2 of Q2), eq-Q2-ylm, for m ≤ 0, where it has no negative
// power of sinθ, and from Y_ℓ^m = (−1)^m (Y_ℓ^{−m})* (eq-Q2-ylm-conjugate) for m > 0: the convention of the PDG with the
// Condon–Shortley phase, Y_1^1 = −sqrt(3/8π) sinθ e^{iφ}. checks/interactive_ylm.test.mjs compares with tab-Q2-ylm.
export const LMAX = 6;
const D = Math.PI / 180, fact = (k) => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return f; };
const poly = (a, u) => { let s = 0; for (let k = a.length - 1; k >= 0; k--) s = s * u + a[k]; return s; };
const AMP = new Map(), MAX = new Map();
// Coefficients, lowest power first, of the polynomial A_ℓ^μ(u) = c d^{ℓ+μ}/du^{ℓ+μ} (1 − u²)^ℓ with
// c = (−1)^ℓ/(2^ℓ ℓ!) sqrt((2ℓ+1)/4π · (ℓ−μ)!/(ℓ+μ)!), so that Y_ℓ^{−μ} = A_ℓ^μ(cosθ) sin^μθ e^{−iμφ} for μ ≥ 0.
export function amp(l, mu) {
  const key = 16 * l + mu; let a = AMP.get(key); if (a) return a;
  let p = Array.from({ length: 2 * l + 1 }, (_, k) => (k % 2 ? 0 : ((k / 2) % 2 ? -1 : 1) * fact(l) / (fact(k / 2) * fact(l - k / 2))));
  for (let d = 0; d < l + mu; d++) p = p.slice(1).map((c, k) => c * (k + 1));
  const c = (l % 2 ? -1 : 1) / (2 ** l * fact(l)) * Math.sqrt((2 * l + 1) / (4 * Math.PI) * fact(l - mu) / fact(l + mu));
  a = p.map((v) => v * c); AMP.set(key, a); return a;
}
// Y_ℓ^m in the direction of the unit vector (x, y, z), as { re, im }: sin^μθ e^{±iμφ} = (x ± iy)^μ.
export function Yn(l, m, x, y, z) {
  const mu = Math.abs(m), s = m < 0 ? -1 : 1; let wr = 1, wi = 0;
  for (let k = 0; k < mu; k++) [wr, wi] = [wr * x - wi * s * y, wr * s * y + wi * x];
  const a = poly(amp(l, mu), z) * (m > 0 && mu % 2 ? -1 : 1);
  return { re: a * wr, im: a * wi };
}
export const Y = (l, m, th, ph) => Yn(l, m, Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th));
// The ℓ − |m| angles 0 < θ < π at which Y_ℓ^m vanishes, in increasing order.
export function nodes(l, m) {
  const a = amp(l, Math.abs(m)), out = [], K = 401;
  for (let i = 0; i < K; i++) {
    let u0 = 1 - 2 * i / K, u1 = 1 - 2 * (i + 1) / K; const f0 = poly(a, u0);
    if (f0 * poly(a, u1) >= 0) continue;
    for (let k = 0; k < 60; k++) { const c = (u0 + u1) / 2; if (poly(a, c) * f0 > 0) u0 = c; else u1 = c; }
    const u = (u0 + u1) / 2; out.push(Math.acos(Math.abs(u) < 1e-12 ? 0 : u));
  }
  return out;
}
// The largest |Y_ℓ^m| on the sphere.
export function maxAbs(l, m) {
  const mu = Math.abs(m), key = 16 * l + mu; let best = MAX.get(key); if (best) return best;
  const a = amp(l, mu), f = (u) => Math.abs(poly(a, u)) * (1 - u * u) ** (mu / 2); let ub = 0; best = 0;
  for (let i = 0; i <= 4000; i++) { const u = 1 - i / 2000, v = f(u); if (v > best) { best = v; ub = u; } }
  let p = Math.max(-1, ub - 5e-4), q = Math.min(1, ub + 5e-4);
  for (let i = 0; i < 50; i++) { const c = q - (q - p) / 1.618034, d = p + (q - p) / 1.618034; if (f(c) > f(d)) q = d; else p = c; }
  best = Math.max(best, f((p + q) / 2)); MAX.set(key, best); return best;
}
// Σ_{|m| ≤ k} |Y_ℓ^m|² at cosθ = z; for k = ℓ it is (2ℓ+1)/4π for every z.
export function sumAbs2(l, z, k = l) {
  let s = 0; for (let mu = 0; mu <= k; mu++) s += (mu ? 2 : 1) * poly(amp(l, mu), z) ** 2 * (1 - z * z) ** mu;
  return s;
}
// Colours: only the tokens of the style (background, text, the first two series colours), mixed in OKLab.
const TOK = { light: { bg: '#ffffff', fg: '#1a1a1a', pos: '#0b5c8a', neg: '#a8442a' }, dark: { bg: '#050507', fg: '#f2f5f9', pos: '#7dd3fc', neg: '#fb9584' } };
const toLab = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
};
const fromLab = ([L, a, b]) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s]
    .map((c) => Math.round(255 * Math.min(1, Math.max(0, c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055))));
};
const mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t), css = (c) => `rgb(${c.join(',')})`;
// Per theme: lut, 513 colours from −1 (negative colour) through 0 (background) to +1 (positive colour); ramp, the
// shades of the two colours for the surface, from its side away from the light to the lit side.
const LOOK = Object.fromEntries(Object.entries(TOK).map(([name, t]) => {
  const bg = toLab(t.bg), fg = toLab(t.fg), lut = new Uint8Array(513 * 3);
  for (let i = 0; i <= 512; i++) lut.set(fromLab(mix(bg, toLab(i < 256 ? t.neg : t.pos), Math.abs(i - 256) / 256)), 3 * i);
  const ramp = [t.neg, t.pos].map((h) => {
    const c = toLab(h), lo = name === 'dark' ? mix(c, bg, 0.62) : mix(c, fg, 0.38), hi = name === 'dark' ? mix(c, fg, 0.2) : mix(c, bg, 0.5);
    return Array.from({ length: 32 }, (_, k) => css(fromLab(k < 16 ? mix(lo, c, k / 16) : mix(c, hi, (k - 16) / 15))));
  });
  return [name, { lut, ramp, at: (v) => { const i = 3 * (256 + Math.round(256 * Math.max(-1, Math.min(1, v)))); return css([lut[i], lut[i + 1], lut[i + 2]]); } }];
}));
const CSS = `
:host{display:block;color-scheme:light;container-type:inline-size;--fg:var(--q2-fg,#1a1a1a);--dim:var(--q2-dim,#5f6872);--acc:var(--q2-acc,#0b5c8a);--c2:var(--q2-c2,#a8442a);--hair:var(--q2-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--q2-font,system-ui,sans-serif)}
:host(.is-dark){color-scheme:dark;--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.wrap{display:flex;flex-direction:column} .side{display:contents} .ctl{order:1} .pics{order:2} .out{order:3} .probe{order:4}
.ctl{display:grid;gap:6px;margin:0 0 8px}
.grp{display:grid;grid-template-columns:1.5em minmax(0,1fr);gap:5px} .grp>span{line-height:36px}
.bs{display:flex;flex-wrap:wrap;gap:5px}
button{font:inherit;color:var(--fg);background:none;border:1px solid var(--hair);padding:4px 8px;cursor:pointer;min-height:36px;min-width:36px;touch-action:manipulation}
button[aria-pressed=true]{border-color:var(--acc);color:var(--acc);box-shadow:inset 0 0 0 1px var(--acc)}
button:focus-visible,input:focus-visible,canvas:focus-visible{outline:2px solid var(--acc);outline-offset:1px}
.ph{display:grid;grid-template-columns:auto minmax(0,1fr) 2.6em;gap:10px;align-items:center;min-height:32px;max-width:27em;margin-left:calc(1.5em + 5px)}
.ph input{width:100%;margin:0;accent-color:var(--acc)} .ph output{text-align:right;font-variant-numeric:tabular-nums} .ph.off{opacity:.35}
i{font-family:serif;font-style:italic} sub,sup{font-size:max(12.5px,.72em);line-height:0} .vec{font-family:serif;font-weight:700} .nb{white-space:nowrap}
.pics{display:grid;grid-template-columns:minmax(0,1fr);gap:10px 18px}
@container (min-width:640px){.pics{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}}
figure{margin:0;min-width:0}
canvas{width:100%;aspect-ratio:1/0.94;display:block;outline:none;cursor:grab;user-select:none;-webkit-user-select:none}
.sph{touch-action:none} .lob{touch-action:pan-y}
.bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 8px;min-height:24px;font-size:.92em;font-variant-numeric:tabular-nums}
.grad{flex:0 1 50%;height:10px;border:1px solid var(--hair)}
.bar span{display:inline-flex;align-items:center;gap:4px;white-space:nowrap} .bar b{width:12px;height:12px;border:1px solid var(--hair)} .bar .on b{outline:1.5px solid var(--fg);outline-offset:1px}
.cap{margin:2px 0 0;text-align:center;color:var(--dim);font-size:.92em}
.out{display:flex;flex-wrap:wrap;gap:2px 20px;margin-top:8px;font-variant-numeric:tabular-nums} .out b{color:var(--acc);font-weight:600}
.probe{min-height:2.8em;margin-top:4px;color:var(--dim);font-variant-numeric:tabular-nums}
/* <q2-ylm slide>: the controls and the numbers in a column beside the two pictures; no text under 16 px on a 980 px canvas. */
:host([slide]){font-size:18px} :host([slide]) sub,:host([slide]) sup{font-size:.9em} :host([slide]) .wrap{display:grid;grid-template-columns:282px minmax(0,1fr);gap:0 18px;align-items:start}
:host([slide]) .side{display:block} :host([slide]) .pics{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 10px} :host([slide]) canvas{aspect-ratio:1/1}
:host([slide]) .grp{grid-template-columns:1.3em minmax(0,1fr);gap:4px} :host([slide]) .bs{gap:4px 3px} :host([slide]) .grp>span{line-height:38px}
:host([slide]) button{min-height:38px;min-width:32px;padding:2px 5px} :host([slide]) .ph{margin-left:0;gap:8px}
:host([slide]) .out{display:grid;gap:1px;margin-top:10px} :host([slide]) .probe{display:none}`;
const minus = (v) => String(v).replace('-', '−'), fx = (x, n = 3) => (x < -0.5 * 10 ** -n ? '−' : '') + Math.abs(x).toFixed(n);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], YI = '<i>Y</i>', Y2 = '<span class="nb">|<i>Y</i>|²</span>', plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
class Ylm extends (globalThis.HTMLElement ?? class {}) {
  static observedAttributes = ['l', 'm', 'show', 'alpha', 'dark'];
  attributeChangedCallback(k) { if (!this.shadowRoot) return; if (k === 'dark') this.sync(); else { this.readAttrs(); this.update(); } }
  readAttrs() {
    const at = (k, d) => (this.getAttribute(k) && Number.isFinite(+this.getAttribute(k)) ? +this.getAttribute(k) : d), show = this.getAttribute('show');
    this.s = { l: at('l', 3), m: at('m', 1), view: show === 'abs2' || show === 'sum' ? show : 're', alpha: show === 'im' ? 90 : ((at('alpha', 0) % 360) + 360) % 360 };
    this.clamp();
  }
  clamp() { const s = this.s; s.l = Math.min(LMAX, Math.max(0, Math.round(s.l))); s.m = Math.min(s.l, Math.max(-s.l, Math.round(s.m))); }
  connectedCallback() {
    if (this.shadowRoot) return;
    this.readAttrs(); this.az = 28 * D; this.el = 22 * D; this.pt = null;
    const r = this.attachShadow({ mode: 'open' }), b = (k, v, h, lab) => `<button data-k="${k}" data-v="${v}" aria-label="${lab}">${h}</button>`;
    r.innerHTML = `<style>${CSS}</style><div class="wrap"><div class="side"><div class="ctl">
      <div class="grp" role="group" aria-label="Orbital quantum number ℓ"><span><i>ℓ</i></span><div class="bs">${Array.from({ length: LMAX + 1 }, (_, v) => b('l', v, v, `ℓ = ${v}`)).join('')}</div></div>
      <div class="grp" role="group" aria-label="Magnetic quantum number m"><span><i>m</i></span><div class="bs mrow"></div></div>
      <div class="grp" role="group" aria-label="Function shown"><span></span><div class="bs">${b('show', 're', `Re ${YI}`, 'Real part of Y')}${b('show', 'im', `Im ${YI}`, 'Imaginary part of Y')}${b('show', 'abs2', `${Y2}`, 'Squared modulus of Y')}${b('show', 'sum', `Σ<sub><i>m</i></sub> ${Y2}`, 'Sum of the squared moduli over m')}</div></div>
      <label class="ph"><span>phase <i>α</i></span><input type="range" min="0" max="360" step="1" aria-label="Phase α in degrees: the sphere shows the real part of exp(−iα) Y"><output></output></label>
      </div><div class="out" aria-live="polite"></div></div>
      <div class="pics"><figure><canvas class="sph" tabindex="0" role="img"></canvas><div class="bar ba"></div><p class="cap ca"></p></figure>
      <figure><canvas class="lob" tabindex="0" role="img"></canvas><div class="bar bb"></div><p class="cap cb"></p></figure></div>
      <div class="probe" aria-live="polite"></div></div>`;
    this.cs = r.querySelector('.sph'); this.cl = r.querySelector('.lob');
    const ctl = r.querySelector('.ctl');
    ctl.addEventListener('click', (e) => { const t = e.target.closest('button'); if (t) this.pick(t); });
    ctl.addEventListener('keydown', (e) => {                          // arrow keys step through a group of buttons
      const t = e.target.closest('button'), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!t || !d) return;
      const all = [...t.parentElement.querySelectorAll('button')], nx = all[all.indexOf(t) + d];
      if (nx) { e.preventDefault(); this.pick(nx); r.querySelector(`button[data-k="${nx.dataset.k}"][data-v="${nx.dataset.v}"]`)?.focus(); }
    });
    r.querySelector('input').addEventListener('input', (e) => { this.s.alpha = +e.target.value; this.update(); });
    const lim = (v) => Math.max(-90 * D, Math.min(90 * D, v));
    for (const cv of [this.cs, this.cl]) {                             // turning: mouse and touch drag, arrow keys
      let drag = null; const probe = cv === this.cs;
      cv.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY, this.az, this.el]; cv.setPointerCapture?.(e.pointerId); cv.style.cursor = 'grabbing'; if (probe) this.point(e); });
      cv.addEventListener('pointermove', (e) => {
        if (drag) { this.az = drag[2] - (e.clientX - drag[0]) * 0.01; this.el = lim(drag[3] + (e.clientY - drag[1]) * 0.01); this.moved(); }
        else if (probe && e.pointerType === 'mouse') this.point(e);
      });
      const end = () => { drag = null; cv.style.cursor = ''; };
      cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
      if (probe) cv.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !drag) { this.pt = null; this.probe(); this.queue(false); } });
      cv.addEventListener('keydown', (e) => {
        const k = { ArrowLeft: [5, 0], ArrowRight: [-5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key];
        if (!k) return; e.preventDefault(); this.az += k[0] * D; this.el = lim(this.el + k[1] * D); this.moved();
      });
    }
    (this.ro = new ResizeObserver(() => this.queue())).observe(this.cs); this.ro.observe(this.cl);
    this.sync = () => { const d = this.hasAttribute('dark') || document.documentElement.classList.contains('dark'); if (d !== this.dark) { this.dark = d; this.classList.toggle('is-dark', d); this.update(); } };
    this.dark = null; this.sync(); (this.mo = new MutationObserver(this.sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  disconnectedCallback() { this.mo?.disconnect(); this.ro?.disconnect(); cancelAnimationFrame(this.raf); clearTimeout(this.idle); this.raf = 0; }
  pick(t) {
    const k = t.dataset.k, v = t.dataset.v, s = this.s;
    if (k === 'show') { s.view = v === 'im' ? 're' : v; if (v === 're') s.alpha = 0; if (v === 'im') s.alpha = 90; } else s[k] = +v;
    this.clamp(); this.update();
  }
  // Draw in the next frame; all = false redraws the sphere alone (the read-out mark).
  queue(all = true) { this.all ||= all; if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.render(this.all); this.all = false; }); }
  // While the pictures turn or the phase changes the surface is drawn on a coarse grid, 140 ms after the last change on a fine one.
  moved() {
    this.moving = true; clearTimeout(this.idle); this.queue();
    this.idle = setTimeout(() => { this.moving = false; if (this.s.view !== 'sum' && !this.fine) this.fine = this.build(true); this.queue(); }, 140);
  }
  // The body direction under the pointer on the sphere, or null beside it.
  point(e) {
    const b = this.cs.getBoundingClientRect(), geo = this.geo; if (!geo) return;
    const x = (e.clientX - b.left - geo.cx) / geo.R, y = -(e.clientY - b.top - geo.cy) / geo.R, rr = x * x + y * y;
    if (rr > 1) { if (e.type === 'pointermove') this.pt = null; } else { const w = Math.sqrt(1 - rr), { r, u, v } = this.M; this.pt = [0, 1, 2].map((i) => r[i] * x + u[i] * y + v[i] * w); }
    this.probe(); this.queue(false);
  }
  update() {
    const s = this.s, r = this.shadowRoot, { l, m, view, alpha } = s, mu = Math.abs(m), big = this.hasAttribute('slide'), L = LOOK[this.dark ? 'dark' : 'light'];
    const on = (k, v) => (k === 'show' ? (v === 're' ? view === 're' && alpha % 360 === 0 : v === 'im' ? view === 're' && alpha === 90 : view === v) : s[k] === +v);
    if (this.rowL !== l) { this.rowL = l; r.querySelector('.mrow').innerHTML = Array.from({ length: 2 * l + 1 }, (_, i) => i - l).map((v) => `<button data-k="m" data-v="${v}" aria-label="m = ${v}">${minus(v)}</button>`).join(''); }
    r.querySelectorAll('.ctl button').forEach((e) => e.setAttribute('aria-pressed', String(on(e.dataset.k, e.dataset.v))));
    const ph = r.querySelector('.ph'), inp = ph.querySelector('input'); ph.classList.toggle('off', view !== 're'); inp.disabled = view !== 're'; inp.value = alpha; ph.querySelector('output').textContent = `${alpha}°`;
    this.a = amp(l, mu); this.max = maxAbs(l, m); this.cal = Math.cos(alpha * D); this.sal = Math.sin(alpha * D);
    this.zero = view === 're' && mu === 0 && Math.abs(this.cal) < 1e-9;
    this.nodes = view === 'sum' || this.zero ? [] : nodes(l, m);
    // half-meridians on which Re(e^{−iα} Y) ∝ cos(mφ − α) is zero
    this.mer = view === 're' && mu ? Array.from({ length: 2 * mu }, (_, k) => (alpha * D + Math.PI / 2 + k * Math.PI) / m) : [];
    this.fine = null; if (view !== 'sum') this.mesh = this.build(false);
    const shown = view !== 're' ? `${Y2}` : alpha % 360 === 0 ? `Re ${YI}` : alpha === 90 ? `Im ${YI}` : `Re(<i>e</i><sup>−<i>iα</i></sup>${YI})`, tot = (2 * l + 1) / (4 * Math.PI);
    const grad = (lo, hi) => `<i class="grad" style="background:linear-gradient(90deg,${Array.from({ length: 9 }, (_, k) => L.at(lo + (hi - lo) * k / 8)).join(',')})"></i>`;
    r.querySelector('.ba').innerHTML = view === 're' ? `<span>−${this.max.toFixed(3)}</span>${grad(-1, 1)}<span>+${this.max.toFixed(3)}</span>` : `<span>0</span>${grad(0, 1)}<span>${(view === 'sum' ? tot : this.max ** 2).toFixed(3)}</span>`;
    r.querySelector('.ca').innerHTML = view === 'sum' ? `colour: Σ<sub><i>m</i></sub> ${Y2}${big ? '' : ', the same in every direction'}` : `colour: ${shown}; lines: ${big ? 'zeros' : 'where it is zero'}`;
    r.querySelector('.bb').innerHTML = view !== 'sum' ? '' : Array.from({ length: l + 1 }, (_, k) => `<span class="${k === mu ? 'on' : ''}"><b style="background:${L.at(this.tint(k))}"></b>${k ? '±' + k : '0'}</span>`).join('');
    r.querySelector('.cb').innerHTML = view === 'sum' ? (big ? `section through <i>z</i>; bands: ${Y2} of each <i>m</i>` : `section through the <i>z</i> axis: the widths of the bands are the ${Y2} of <i>m</i> = 0${l ? ', ±1' : ''}${l > 2 ? ', …' : ''}${l > 1 ? ', ±' + l : ''}; outlined: <i>m</i> = ${mu ? '±' + mu : 0}`)
      : view === 're' ? `distance from the centre: |${shown}|${big ? '' : '; colour: its sign'}` : `distance from the centre: ${Y2}`;
    const head = `<b><i>ℓ</i> = ${l}, <i>m</i> = ${minus(m)}</b>`, lz = m === 0 ? '0' : `${Math.abs(m) === 1 ? (m < 0 ? '−' : '') : minus(m) + ' '}ħ`;
    const par = l % 2 ? ['−1', 'opposite'] : ['+1', 'equal'];
    let out;
    if (view === 'sum') out = [`<b><i>ℓ</i> = ${l}</b>`, `Σ<sub><i>m</i></sub> ${Y2} = (2<i>ℓ</i>+1)/4π = ${tot.toFixed(3)}`, big ? `${2 * l + 1} values of <i>m</i>` : `the sum runs over the ${2 * l + 1} values <i>m</i> = ${minus(-l)}, …, ${l}`];
    else {
      out = big ? [head, `<span class="vec">L</span>² = ${l * (l + 1)} ħ², <i>L<sub>z</sub></i> = ${lz}`, `zero on ${plural(l - mu, 'circle')} of constant <i>θ</i>`]
        : [head, `<span class="vec">L</span>² = <i>ℓ</i>(<i>ℓ</i>+1) ħ² = ${l * (l + 1)} ħ²`, `<i>L<sub>z</sub></i> = <i>m</i>ħ = ${lz}`, `zero on <i>ℓ</i> − |<i>m</i>| = ${plural(l - mu, 'circle')} of constant <i>θ</i>`];
      if (this.zero) out.pop();
      if (view === 're' && !this.zero) out.push(big ? `zero on ${plural(mu, 'great circle')}` : `and on |<i>m</i>| = ${plural(mu, 'great circle')} through the poles`);
      if (view === 'abs2' && !big) out.push(`no dependence on <i>φ</i>`);
      out.push(big ? `parity ${par[0]}` : `parity (−1)<sup><i>ℓ</i></sup> = ${par[0]}: opposite points have ${par[1]} values`);
      if (view === 're' && alpha % 360 !== 0) out.push(mu ? `<i>e</i><sup>−<i>iα</i></sup>${YI}: ${big ? '' : 'the pattern is '}turned about <i>z</i> by <i>α</i>/<i>m</i> = ${minus(+(alpha / m).toFixed(1))}°` : this.zero ? `<i>m</i> = 0: ${YI} is real, its imaginary part is zero` : `<i>m</i> = 0: the phase multiplies the real ${YI} by cos <i>α</i> = ${fx(this.cal, 2)}`);
    }
    r.querySelector('.out').innerHTML = out.map((t) => `<span>${t}</span>`).join('');
    const what = view === 'sum' ? `the sum over m of |Y|² for ℓ = ${l}, constant` : `${view === 're' ? (alpha === 90 ? 'the imaginary part' : alpha ? `the real part of exp(−i·${alpha}°) times` : 'the real part') + ' of' : 'the squared modulus of'} Y for ℓ = ${l}, m = ${m}`;
    this.cs.setAttribute('aria-label', `Sphere coloured by ${what}${view === 'sum' ? '' : `; zero on ${plural(l - mu, 'circle')} of constant θ${view === 're' ? ` and on ${plural(mu, 'great circle')} through the poles` : ''}`}. Drag or use the arrow keys to turn it.`);
    this.cl.setAttribute('aria-label', view === 'sum' ? `Section through the z axis: the squared moduli for the ${2 * l + 1} values of m stacked; together they fill a circle of radius ${tot.toFixed(3)}.` : `Surface whose distance from the centre in each direction is the size of ${what}.`);
    this.probe(); this.moved();
  }
  tint(k) { const l = this.s.l; return l ? 1 - 0.85 * k / l : 1; }   // colour of the band |m| = k in the stacked section
  probe() {
    const el = this.shadowRoot.querySelector('.probe'), { l, m, view } = this.s, p = this.pt;
    if (!p) { el.innerHTML = `Drag a picture, or use the arrow keys, to turn both. Point at the sphere to read ${view === 'sum' ? 'the sum' : YI} in a direction${view === 'sum' ? '' : ' and in the opposite one'}.`; return; }
    const th = Math.acos(Math.max(-1, Math.min(1, p[2]))) / D, ph = (Math.atan2(p[1], p[0]) / D + 360) % 360, ang = (t, f) => `<i>θ</i> = ${t.toFixed(0)}°, <i>φ</i> = ${(f % 360).toFixed(0)}°`;
    const cx = ({ re, im }) => (m === 0 ? fx(re) : `${fx(re)} ${im < -5e-4 ? '−' : '+'} ${Math.abs(im).toFixed(3)} <i>i</i>`);
    el.innerHTML = view === 'sum' ? `${ang(th, ph)}: Σ<sub><i>m</i></sub> ${Y2} = ${sumAbs2(l, p[2]).toFixed(3)}`
      : `${ang(th, ph)}: ${YI} = ${cx(Yn(l, m, ...p))}; opposite point (${ang(180 - th, ph + 180)}): ${YI} = ${cx(Yn(l, m, -p[0], -p[1], -p[2]))}`;
  }
  // The surface r = |f| (largest value 1) on a grid whose lines run along the zeros of f, so that it closes at the centre.
  build(fine) {
    const { l, m, view, alpha } = this.s, mu = Math.abs(m), a = this.a, re = view === 're', sg = m > 0 && mu % 2 ? -1 : 1;
    const br = [0, ...this.nodes, Math.PI], th = [], tz = [];
    for (let k = 0; k + 1 < br.length; k++) { const w = br[k + 1] - br[k], n = Math.max(fine ? 5 : 3, Math.round((fine ? 104 : 48) * w / Math.PI)); for (let i = 0; i < n; i++) { th.push(br[k] + w * i / n); tz.push(i === 0 && k > 0); } }
    th.push(Math.PI); tz.push(false);
    const per = re && mu ? Math.max(fine ? 16 : 8, Math.round((fine ? 80 : 40) / mu)) : 0, NP = per ? 2 * mu * per : fine ? 144 : 64, ph0 = per ? (alpha * D + Math.PI / 2) / m : 0, NT = th.length - 1;
    const pos = new Float32Array(3 * (NT + 1) * NP), f = (i, j) => (re ? (mu ? Math.cos(m * (ph0 + 2 * Math.PI * j / NP) - alpha * D) : this.cal) : 1);
    for (let i = 0; i <= NT; i++) {
      const z = Math.cos(th[i]), sn = Math.sin(th[i]), base = tz[i] ? 0 : Math.abs(poly(a, z)) * sn ** mu / this.max;
      for (let j = 0; j < NP; j++) {
        const p = ph0 + 2 * Math.PI * j / NP, rr = re ? (per && j % per === 0 ? 0 : base * Math.abs(f(i, j))) : base * base, k = 3 * (i * NP + j);
        pos[k] = rr * sn * Math.cos(p); pos[k + 1] = rr * sn * Math.sin(p); pos[k + 2] = rr * z;
      }
    }
    const quad = [], cen = [], nor = [], sgn = [];
    for (let i = 0; i < NT; i++) for (let j = 0; j < NP; j++) {
      const q = [i * NP + j, (i + 1) * NP + j, (i + 1) * NP + (j + 1) % NP, i * NP + (j + 1) % NP].map((v) => 3 * v), P = (k, c) => pos[q[k] + c];
      const d1 = [0, 1, 2].map((c) => P(2, c) - P(0, c)), d2 = [0, 1, 2].map((c) => P(3, c) - P(1, c));
      let n = [d1[1] * d2[2] - d1[2] * d2[1], d1[2] * d2[0] - d1[0] * d2[2], d1[0] * d2[1] - d1[1] * d2[0]]; const len = Math.hypot(...n);
      if (len < 1e-9) continue;
      const c = [0, 1, 2].map((k) => (P(0, k) + P(1, k) + P(2, k) + P(3, k)) / 4), o = dot(n, c) < 0 ? -1 / len : 1 / len;
      quad.push(...q.map((v) => v / 3)); cen.push(...c); nor.push(n[0] * o, n[1] * o, n[2] * o);
      sgn.push(re ? (sg * poly(a, Math.cos((th[i] + th[i + 1]) / 2)) * f(i, j + 0.5) < 0 ? 0 : 1) : 1);
    }
    // how far the surface reaches along +x, +y, +z, −z: the axes are drawn from there outwards
    const reach = (x, y, z) => { const v = Yn(l, m, x, y, z); return re ? Math.abs(v.re * this.cal + v.im * this.sal) / this.max : (v.re * v.re + v.im * v.im) / this.max ** 2; };
    this.axes = [[[1, 0, 0], 'x'], [[0, 1, 0], 'y'], [[0, 0, 1], 'z'], [[0, 0, -1], '']].map(([e, name]) => ({ e, name, from: reach(...e) }));
    return { pos, quad, cen, nor, sgn, nq: sgn.length, scr: new Float32Array(2 * (NT + 1) * NP) };
  }
  prep(cv) {
    const W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return null;
    const dpr = globalThis.devicePixelRatio || 1;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = 'round'; g.lineJoin = 'round';
    return { g, dpr, R: Math.min(W, H) * 0.385, cx: W / 2, cy: H / 2 };
  }
  render(all = true) {
    if (!this.isConnected) return;
    const cs = getComputedStyle(this), col = (k) => cs.getPropertyValue('--' + k).trim();
    this.C = { fg: col('fg'), dim: col('dim'), hair: col('hair'), bg: TOK[this.dark ? 'dark' : 'light'].bg }; this.fs = parseFloat(cs.fontSize); this.fam = cs.fontFamily;
    const ca = Math.cos(this.az), sa = Math.sin(this.az), ce = Math.cos(this.el), se = Math.sin(this.el);
    this.M = { r: [-sa, ca, 0], u: [-ca * se, -sa * se, ce], v: [ca * ce, sa * ce, se] };   // screen right, screen up, towards the viewer
    this.drawSphere(); if (!all) return; if (this.s.view === 'sum') this.drawStack(); else this.drawSurface();
  }
  label(g, x, y, t) { g.fillStyle = this.C.fg; g.font = `italic ${this.fs * 1.05}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); }
  drawSphere() {
    const p = this.prep(this.cs); if (!p) return;
    const { g, dpr, R, cx, cy } = p, { r, u, v } = this.M, C = this.C, { m, view } = this.s, mu = Math.abs(m), big = this.hasAttribute('slide');
    this.geo = { R, cx, cy };
    const P = (q) => [cx + R * dot(q, r), cy - R * dot(q, u), dot(q, v)];
    const stubs = (front) => {
      for (const [e, name] of [[[1, 0, 0], 'x'], [[0, 1, 0], 'y'], [[0, 0, 1], 'z'], [[0, 0, -1], '']]) {
        if ((dot(e, v) >= 0) !== front) continue;
        const a = P(e), b = P(e.map((c) => 1.14 * c)), t = P(e.map((c) => 1.24 * c));
        g.strokeStyle = C.dim; g.lineWidth = 1; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
        if (name) this.label(g, t[0], t[1], name);
      }
    };
    stubs(false);
    // the colours, computed for each point of the disc and drawn enlarged
    const S = Math.max(64, Math.min(Math.round(2 * R * dpr), 440));
    if (!this.off || this.off.width !== S) { this.off = document.createElement('canvas'); this.off.width = this.off.height = S; this.img = this.off.getContext('2d').createImageData(S, S); }
    const data = this.img.data, lut = LOOK[this.dark ? 'dark' : 'light'].lut, a = this.a, na = a.length, inv = 1 / this.max, cal = this.cal, sal = this.sal;
    const sy = m < 0 ? -1 : 1, sg = m > 0 && mu % 2 ? -1 : 1, mode = view === 're' ? 0 : view === 'abs2' ? 1 : 2;
    for (let j = 0, k = 0; j < S; j++) {
      const py = 1 - (2 * j + 1) / S;
      for (let i = 0; i < S; i++, k += 4) {
        let px = (2 * i + 1) / S - 1, qy = py, w = 0; const rr = px * px + qy * qy;
        if (rr > 1.05) { data[k + 3] = 0; continue; }
        if (rr >= 1) { const q = 1 / Math.sqrt(rr); px *= q; qy *= q; } else w = Math.sqrt(1 - rr);
        let t = 1;
        if (mode < 2) {
          const x = r[0] * px + u[0] * qy + v[0] * w, y = sy * (r[1] * px + u[1] * qy + v[1] * w), z = r[2] * px + u[2] * qy + v[2] * w;
          let A = 0, wr = 1, wi = 0; for (let q = na - 1; q >= 0; q--) A = A * z + a[q];
          for (let q = 0; q < mu; q++) { const t0 = wr * x - wi * y; wi = wr * y + wi * x; wr = t0; }
          t = mode ? A * A * (wr * wr + wi * wi) * inv * inv : sg * A * (wr * cal + wi * sal) * inv;
        }
        const c = 3 * (256 + Math.round(256 * (t > 1 ? 1 : t < -1 ? -1 : t)));
        data[k] = lut[c]; data[k + 1] = lut[c + 1]; data[k + 2] = lut[c + 2]; data[k + 3] = 255;
      }
    }
    this.off.getContext('2d').putImageData(this.img, 0, 0);
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.clip(); g.drawImage(this.off, cx - R, cy - R, 2 * R, 2 * R); g.restore();
    g.strokeStyle = C.dim; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.stroke();
    // the zeros: circles of latitude and half great circles from pole to pole, the part on the near side
    const curve = (f, K) => {
      g.beginPath(); let pen = false, q0 = P(f(0));
      for (let i = 1; i <= K; i++) { const q = P(f(i / K)); if (q0[2] + q[2] >= 0) { if (!pen) g.moveTo(q0[0], q0[1]); g.lineTo(q[0], q[1]); pen = true; } else pen = false; q0 = q; }
      g.stroke();
    };
    g.strokeStyle = C.fg; g.lineWidth = big ? 1.7 : 1.4;
    for (const t of this.nodes) { const s = Math.sin(t), z = Math.cos(t); curve((x) => [s * Math.cos(2 * Math.PI * x), s * Math.sin(2 * Math.PI * x), z], 120); }
    for (const f of this.mer) { const c = Math.cos(f), s = Math.sin(f); curve((x) => [Math.sin(Math.PI * x) * c, Math.sin(Math.PI * x) * s, Math.cos(Math.PI * x)], 60); }
    if (this.zero) { g.fillStyle = C.fg; g.font = `${this.fs}px ${this.fam}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('zero everywhere', cx, cy); }
    stubs(true);
    // the direction that is read out and the opposite one; the one on the far side dashed
    if (this.pt) for (const k of [1, -1]) {
      const q = P(this.pt.map((c) => k * c)), near = q[2] >= 0;
      g.setLineDash(near ? [] : [3, 3]); g.lineWidth = 3.4; g.strokeStyle = C.bg; g.beginPath(); g.arc(q[0], q[1], 5.5, 0, 2 * Math.PI); g.stroke();
      g.lineWidth = 1.6; g.strokeStyle = C.fg; g.beginPath(); g.arc(q[0], q[1], 5.5, 0, 2 * Math.PI); g.stroke(); g.setLineDash([]);
    }
  }
  drawSurface() {
    const p = this.prep(this.cl); if (!p) return;
    const { g, R, cx, cy } = p, { r, u, v } = this.M, C = this.C, { pos, quad, cen, nor, sgn, nq, scr } = (!this.moving && this.fine) || this.mesh, ramp = LOOK[this.dark ? 'dark' : 'light'].ramp;
    const light = [-0.36, 0.56, 0.75], lb = [0, 1, 2].map((i) => light[0] * r[i] + light[1] * u[i] + light[2] * v[i]);
    for (let k = 0, n = pos.length / 3; k < n; k++) {
      scr[2 * k] = cx + R * (pos[3 * k] * r[0] + pos[3 * k + 1] * r[1] + pos[3 * k + 2] * r[2]); scr[2 * k + 1] = cy - R * (pos[3 * k] * u[0] + pos[3 * k + 1] * u[1] + pos[3 * k + 2] * u[2]);
    }
    // what is drawn, from the far side to the near side: the faces turned to the viewer, pieces of the axes, their names
    const extra = [], seg = 8;
    for (const { e, name, from } of this.axes) {
      for (let i = 0; i < seg; i++) { const t0 = from + (1.14 - from) * i / seg, t1 = from + (1.14 - from) * (i + 1) / seg; extra.push({ d: dot(e, v) * (t0 + t1) / 2, a: e.map((c) => c * t0), b: e.map((c) => c * t1) }); }
      if (name) extra.push({ d: dot(e, v) * 1.24, a: e.map((c) => c * 1.24), name });
    }
    const dep = new Float32Array(nq + extra.length), idx = [];
    for (let q = 0; q < nq; q++) { if (nor[3 * q] * v[0] + nor[3 * q + 1] * v[1] + nor[3 * q + 2] * v[2] <= 1e-4) continue; dep[q] = cen[3 * q] * v[0] + cen[3 * q + 1] * v[1] + cen[3 * q + 2] * v[2]; idx.push(q); }
    extra.forEach((x, k) => { dep[nq + k] = x.d; idx.push(nq + k); });
    idx.sort((i, j) => dep[i] - dep[j]);
    const S = (q) => [cx + R * dot(q, r), cy - R * dot(q, u)];
    g.lineWidth = 0.7;
    for (const q of idx) {
      if (q >= nq) {
        const x = extra[q - nq], a = S(x.a);
        if (x.name) this.label(g, a[0], a[1], x.name);
        else { const b = S(x.b); g.strokeStyle = C.dim; g.lineWidth = 1; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.lineWidth = 0.7; }
        continue;
      }
      const lam = Math.max(0, nor[3 * q] * lb[0] + nor[3 * q + 1] * lb[1] + nor[3 * q + 2] * lb[2]);
      g.fillStyle = g.strokeStyle = ramp[sgn[q]][Math.round(31 * (0.18 + 0.82 * lam))];
      g.beginPath();
      for (let k = 0; k < 4; k++) { const w = 2 * quad[4 * q + k]; if (k) g.lineTo(scr[w], scr[w + 1]); else g.moveTo(scr[w], scr[w + 1]); }
      g.closePath(); g.fill(); g.stroke();
    }
  }
  // Section through the z axis for the sum over m: band k lies between the curves Σ_{|m|<k} and Σ_{|m|≤k} of |Y|².
  drawStack() {
    const p = this.prep(this.cl); if (!p) return;
    const { g, R, cx, cy } = p, C = this.C, { l, m } = this.s, mu = Math.abs(m), tot = (2 * l + 1) / (4 * Math.PI), K = 360, L = LOOK[this.dark ? 'dark' : 'light'];
    const path = (k) => { g.beginPath(); for (let i = 0; i <= K; i++) { const t = 2 * Math.PI * i / K, q = R * sumAbs2(l, Math.cos(t), k) / tot; if (i) g.lineTo(cx + q * Math.sin(t), cy - q * Math.cos(t)); else g.moveTo(cx + q * Math.sin(t), cy - q * Math.cos(t)); } g.closePath(); };
    for (let k = l; k >= 0; k--) { path(k); g.fillStyle = L.at(this.tint(k)); g.fill(); g.strokeStyle = C.bg; g.lineWidth = 0.8; g.stroke(); }
    g.strokeStyle = C.dim; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.stroke();
    g.strokeStyle = C.fg; g.lineWidth = 1.6; path(mu); g.stroke(); if (mu) { path(mu - 1); g.stroke(); }
    g.strokeStyle = C.dim; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, cy - R); g.lineTo(cx, cy - 1.14 * R); g.moveTo(cx, cy + R); g.lineTo(cx, cy + 1.14 * R); g.stroke();
    this.label(g, cx, cy - 1.24 * R, 'z');
  }
}
if (globalThis.customElements && !customElements.get('q2-ylm')) customElements.define('q2-ylm', Ylm);
export default { render({ el }) { el.append(document.createElement('q2-ylm')); } };
