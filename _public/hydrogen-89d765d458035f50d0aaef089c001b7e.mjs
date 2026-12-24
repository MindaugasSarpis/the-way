// The probability density |ψ_nℓm|² of hydrogen in a plane, with the radial density P(r) = r²|R_nℓ|² and the
// effective potential under it: the custom element <q2-hydrogen>. No framework: the notes page loads it through
// MyST's widget interface (render({el})), a slide uses the tag itself (<q2-hydrogen slide n="3" l="2" m="0">).
// Lengths in units of the Bohr radius a = a0 m_e/μ of the reduced mass μ, energies in units of |E_1| = μc²α²/2,
// as on the page hydrogen.md (section 5 of Q2, which derives R_nℓ);
// Y_ℓ^m follows the PDG review with the Condon–Shortley phase, Y_1^1 = −sqrt(3/8π) sinθ e^{iφ}.
export const E1_EV = /*E1*/-13.598287264206924/*END*/;   // E_1 in eV, filled by checks/fill_hydrogen.py from numbers.json (hy_E1)
const fact = (k) => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return f; };
// Associated Laguerre polynomial L_k^α(x), modern convention: L_0 = 1, L_1 = 1 + α − x.
export function laguerre(k, a, x) {
  if (k === 0) return 1;
  let p = 1, q = 1 + a - x;
  for (let j = 1; j < k; j++) [p, q] = [q, ((2 * j + 1 + a - x) * q - (j + a) * p) / (j + 1)];
  return q;
}
// Radial function R_nℓ(r), r in a, normalised as ∫ R² r² dr = 1; positive near r = 0.
export function R(n, l, r) {
  const k = n - l - 1, rho = 2 * r / n;
  const N = Math.sqrt((2 / n) ** 3 * fact(k) / (2 * n * fact(n + l)));
  return N * Math.exp(-rho / 2) * rho ** l * laguerre(k, 2 * l + 1, rho);
}
// P_ℓ^m(x) for m ≥ 0 without the factor (−1)^m: (1 − x²)^{m/2} d^m P_ℓ/dx^m.
function legendre(l, m, x) {
  let pmm = 1; const s = Math.sqrt(Math.max(0, 1 - x * x));
  for (let i = 1, f = 1; i <= m; i++, f += 2) pmm *= f * s;
  if (l === m) return pmm;
  let p1 = x * (2 * m + 1) * pmm;
  for (let j = m + 2; j <= l; j++) [pmm, p1] = [p1, (x * (2 * j - 1) * p1 - (j + m - 1) * pmm) / (j - m)];
  return l === m ? pmm : p1;
}
const ylmNorm = (l, a) => Math.sqrt((2 * l + 1) / (4 * Math.PI) * fact(l - a) / fact(l + a));
// Y_ℓ^m(θ, φ) as { re, im }: Y_ℓ^m = (−1)^m N P_ℓ^m(cosθ) e^{imφ} for m ≥ 0 and Y_ℓ^{−m} = (−1)^m Y_ℓ^m*.
export function Y(l, m, th, ph) {
  const a = Math.abs(m), p = ylmNorm(l, a) * legendre(l, a, Math.cos(th)), s = m > 0 && a % 2 ? -1 : 1;
  return { re: s * p * Math.cos(m * ph), im: s * p * Math.sin(m * ph) };
}
// Real orbitals: m > 0 gives √2 N P cos(mφ) = (−1)^m √2 Re Y_ℓ^m, m < 0 gives √2 N P sin(|m|φ) = (−1)^m √2 Im Y_ℓ^{|m|}.
export function Yreal(l, m, th, ph) {
  const a = Math.abs(m), p = ylmNorm(l, a) * legendre(l, a, Math.cos(th));
  return m === 0 ? p : Math.SQRT2 * p * (m > 0 ? Math.cos(a * ph) : Math.sin(a * ph));
}
export const meanR = (n, l) => (3 * n * n - l * (l + 1)) / 2;               // ⟨r⟩ in a
export const Veff = (l, r) => -2 / r + l * (l + 1) / (r * r);             // units of |E_1|, r in a
export const turning = (n, l) => { const w = n * Math.sqrt(n * n - l * (l + 1)); return [n * n - w, n * n + w]; };
export function peakR(n, l) {                                              // maximum of P(r)
  const P = (r) => (r * R(n, l, r)) ** 2, E = EXT[n];
  let best = 0, rb = 0; for (let i = 1; i <= 4000; i++) { const r = E * i / 4000, v = P(r); if (v > best) { best = v; rb = r; } }
  let a = rb - E / 4000, b = rb + E / 4000;                                // golden-section refinement
  for (let i = 0; i < 60; i++) { const c = b - (b - a) / 1.618034, d = a + (b - a) / 1.618034; if (P(c) > P(d)) b = d; else a = c; }
  return (a + b) / 2;
}
const EXT = [0, 6, 16, 30, 48];                                           // half-width of the map, in a
const SPD = 'spdf', LET = ['s', 'p', 'd', 'f'];
const REAL = [{ 0: '' }, { 1: 'x', '-1': 'y', 0: 'z' }, { 0: 'z²', 1: 'xz', '-1': 'yz', 2: 'x²−y²', '-2': 'xy' },
  { 0: 'z³', 1: 'xz²', '-1': 'yz²', 2: 'z(x²−y²)', '-2': 'xyz', 3: 'x(x²−3y²)', '-3': 'y(3x²−y²)' }];
const realName = (l, m) => LET[l] + (l ? `<sub>${REAL[l][m]}</sub>` : '');
// Minus signs as U+2212 in a span of class mn, whose font has a minus as wide as +: Noto Sans, the system-ui of
// many Linux systems and of the slide renderer, draws U+2212 as short as a hyphen.
const neg = (v, t = 'span') => String(v).replace(/^[-−]/, `<${t} class="mn">−</${t}>`), MH = neg('−'), MT = neg('−', 'tspan');
// Colour scales, linear in OKLab lightness: light mode from white to dark blue, dark mode from near black to pale yellow.
function oklch(L, C, h) {
  const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s]
    .map((c) => Math.round(255 * Math.min(1, Math.max(0, c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055))));
}
const LUT = {
  light: Array.from({ length: 256 }, (_, i) => { const t = i / 255; return oklch(0.985 - 0.71 * t, 0.012 + 0.13 * Math.sin(Math.PI * 0.62 * t), 235 + 40 * t); }),
  dark: Array.from({ length: 256 }, (_, i) => { const t = i / 255; return oklch(0.19 + 0.76 * t, 0.025 + 0.1 * Math.sin(Math.PI * t), 275 - 175 * t); }),
};
const CSS = `
:host{display:block;container-type:inline-size;--fg:var(--q2-fg,#1a1a1a);--dim:var(--q2-dim,#5f6872);--acc:var(--q2-acc,#0b5c8a);--c2:var(--q2-c2,#a8442a);--hair:var(--q2-hair,#d5d9de);--band:var(--q2-band,rgba(11,92,138,.09));color:var(--fg);font:15px/1.4 var(--q2-font,system-ui,sans-serif)}
:host(.is-dark){--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44;--band:rgba(125,211,252,.11)}
.ctl{display:grid;gap:6px;margin:0 0 10px}
.grp{display:flex;flex-wrap:wrap;align-items:center;gap:5px}
.grp>span{min-width:3.6em;color:var(--dim)} .grp>span i{color:var(--fg)}
button{font:inherit;color:var(--fg);background:none;border:1px solid var(--hair);padding:4px 8px;cursor:pointer;min-height:36px;min-width:36px;touch-action:manipulation}
button[aria-pressed=true]{border-color:var(--acc);color:var(--acc);box-shadow:inset 0 0 0 1px var(--acc)}
button:disabled{opacity:.3;cursor:default} button:focus-visible{outline:2px solid var(--acc);outline-offset:1px}
.opts{gap:5px 14px} .opts>div{display:flex;flex-wrap:wrap;align-items:center;gap:5px}
i{font-family:serif;font-style:italic} sub{font-size:max(12.5px,.72em);line-height:0}
.pics{display:grid;grid-template-columns:1fr;gap:6px 18px}
/* SVG text (viewBox 360 wide): 14.5, subscripts 13.5 user units, so that on a phone and with two pictures side by side
   (from 680 px) no text is under 12 px. A single picture 520 to 680 px wide (the site's text column) is drawn 1.4 to 1.9 times
   larger, so there the text keeps 12.5 with subscripts at 70 %. */
@container (min-width:680px){.pics{grid-template-columns:1fr 1fr;align-items:start}}
.mn{font-family:Arial,'Helvetica Neue','Nimbus Sans','Liberation Sans','DejaVu Sans',sans-serif;font-style:normal}
svg{width:100%;height:auto;display:block;overflow:visible;user-select:none;-webkit-user-select:none} text{fill:var(--fg);font-size:14.5px} text tspan[font-size]{font-size:13.5px} .d{fill:var(--dim)}
@container (min-width:520px) and (max-width:679.98px){text{font-size:12.5px} text tspan[font-size]{font-size:70%}}
.map{touch-action:none;cursor:crosshair}
.out{display:flex;flex-wrap:wrap;gap:2px 20px;margin-top:6px;font-variant-numeric:tabular-nums} .out b{color:var(--acc);font-weight:600}
.probe{min-height:1.4em;margin-top:2px;color:var(--dim);font-variant-numeric:tabular-nums}
/* <q2-hydrogen slide>: controls in a column beside the two pictures; no text under 16 px on a 980 px canvas. */
:host([slide]){font-size:18px} :host([slide]) .wrap{display:grid;grid-template-columns:290px 1fr 1fr;gap:0 16px;align-items:start}
:host([slide]) .pics{display:contents} :host([slide]) .ctl{gap:8px} :host([slide]) .grp>span{min-width:1.3em}
:host([slide]) button{min-height:40px;min-width:40px;padding:3px 8px} :host([slide]) text{font-size:21.5px} :host([slide]) sub{font-size:.85em} :host([slide]) text tspan[font-size]{font-size:1em}
:host([slide]) .out{grid-column:1/-1;justify-content:center;font-size:20px} :host([slide]) .probe,:host([slide]) .opts .col{display:none}`;
class Hydrogen extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const at = (k, d) => (this.hasAttribute(k) ? +this.getAttribute(k) : d);
    this.s = { n: at('n', 3), l: at('l', 2), m: at('m', 0), plane: this.getAttribute('plane') === 'xy' ? 'xy' : 'xz', real: this.hasAttribute('real'), amp: false };
    this.clamp();
    const big = this.hasAttribute('slide'), r = this.attachShadow({ mode: 'open' }), b = (k, v, h, lab) => `<button data-k="${k}" data-v="${v}" aria-label="${lab}">${h}</button>`;
    r.innerHTML = `<style>${CSS}</style><div class="wrap"><div class="ctl">
      <div class="grp" role="group" aria-label="Principal quantum number n"><span><i>n</i></span>${[1, 2, 3, 4].map((v) => b('n', v, v, `n = ${v}`)).join('')}</div>
      <div class="grp" role="group" aria-label="Orbital quantum number ℓ"><span><i>ℓ</i></span>${[0, 1, 2, 3].map((v) => b('l', v, `${v} (${SPD[v]})`, `ℓ = ${v}`)).join('')}</div>
      <div class="grp mrow" role="group" aria-label="Magnetic quantum number m"></div>
      <div class="grp opts"><div role="group" aria-label="Plane">${b('plane', 'xz', '<i>x</i>–<i>z</i> plane', 'x–z plane')}${b('plane', 'xy', '<i>x</i>–<i>y</i> plane', 'x–y plane')}</div>
        <div role="group" aria-label="Orbitals">${b('real', 0, 'complex, <i>m</i>', 'Complex orbitals with definite m')}${b('real', 1, 'real', 'Real orbitals')}</div>
        <div class="col" role="group" aria-label="Colour shows">${b('amp', 0, '|<i>ψ</i>|²', 'Colour shows |ψ|²')}${b('amp', 1, '|<i>ψ</i>|', 'Colour shows |ψ|')}</div></div>
      </div><div class="pics"><div><svg class="map" viewBox="0 0 360 ${big ? 356 : 336}" role="img"></svg><div class="probe" aria-live="polite"></div></div>
      <svg class="rad" viewBox="0 0 360 ${big ? 396 : 336}" role="img"></svg></div><div class="out" aria-live="polite"></div></div>`;
    this.cv = document.createElement('canvas');
    r.querySelector('.ctl').addEventListener('click', (e) => { const t = e.target.closest('button'); if (t && !t.disabled) this.pick(t); });
    r.querySelector('.ctl').addEventListener('keydown', (e) => {      // arrow keys step through a group
      const t = e.target.closest('button'), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!t || !d) return;
      const all = [...t.parentElement.querySelectorAll('button')].filter((x) => !x.disabled), i = all.indexOf(t), nx = all[i + d];
      if (nx) { e.preventDefault(); this.pick(nx); r.querySelector(`button[data-k="${nx.dataset.k}"][data-v="${nx.dataset.v}"]`)?.focus(); }
    });
    const map = r.querySelector('.map'), probe = (e) => {
      const p = map.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
      const q = p.matrixTransform(map.getScreenCTM().inverse()), E = EXT[this.s.n], MY = this.hasAttribute('slide') ? MY_SLIDE : MY_PAGE, u = (q.x - MX) / MS, v = (q.y - MY) / MS;
      this.pt = u >= 0 && u <= 1 && v >= 0 && v <= 1 ? [E * (2 * u - 1), E * (1 - 2 * v)] : null; this.drawProbe();
    };
    map.addEventListener('pointermove', probe); map.addEventListener('pointerdown', probe);
    map.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { this.pt = null; this.drawProbe(); } });
    const sync = () => { const d = this.hasAttribute('dark') || document.documentElement.classList.contains('dark'); if (d !== this.dark) { this.dark = d; this.classList.toggle('is-dark', d); this.draw(); } };
    this.dark = null; sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  disconnectedCallback() { this.mo?.disconnect(); }
  clamp() { const s = this.s; s.n = Math.min(4, Math.max(1, s.n | 0)); s.l = Math.min(s.n - 1, Math.max(0, s.l | 0)); s.m = Math.min(s.l, Math.max(-s.l, s.m | 0)); }
  pick(t) { const k = t.dataset.k, v = t.dataset.v; this.s[k] = k === 'plane' ? v : k === 'real' || k === 'amp' ? v === '1' : +v; this.clamp(); this.pt = null; this.draw(); }
  density() {                                                              // |ψ|² on an N × N grid in the chosen plane
    const { n, l, m, plane, real } = this.s, N = 300, E = EXT[n], d = new Float32Array(N * N); let max = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = E * (2 * (i + 0.5) / N - 1), v = E * (1 - 2 * (j + 0.5) / N), r = Math.hypot(x, v);
      const th = plane === 'xz' ? (r ? Math.acos(v / r) : 0) : Math.PI / 2, ph = plane === 'xz' ? (x < 0 ? Math.PI : 0) : Math.atan2(v, x);
      const a = real ? Yreal(l, m, th, ph) ** 2 : (({ re, im }) => re * re + im * im)(Y(l, m, th, ph));
      const w = R(n, l, r) ** 2 * a; d[j * N + i] = w; if (w > max) max = w;
    }
    return { d, N, max };
  }
  psi2(x, v) {
    const { n, l, m, plane, real } = this.s, r = Math.hypot(x, v);
    const th = plane === 'xz' ? (r ? Math.acos(v / r) : 0) : Math.PI / 2, ph = plane === 'xz' ? (x < 0 ? Math.PI : 0) : Math.atan2(v, x);
    return R(n, l, r) ** 2 * (real ? Yreal(l, m, th, ph) ** 2 : (({ re, im }) => re * re + im * im)(Y(l, m, th, ph)));
  }
  draw() {
    const s = this.s, r = this.shadowRoot, { n, l, m, real } = s;
    r.querySelectorAll('.ctl button').forEach((e) => {
      const k = e.dataset.k, v = e.dataset.v;
      e.setAttribute('aria-pressed', String(k === 'plane' ? s.plane === v : k === 'real' || k === 'amp' ? s[k] === (v === '1') : s[k] === +v));
      if (k === 'l') e.disabled = +v >= n;
    });
    const mrow = r.querySelector('.mrow');
    mrow.innerHTML = `<span>${real ? 'orbital' : '<i>m</i>'}</span>` + Array.from({ length: 2 * l + 1 }, (_, i) => i - l).map((v) =>
      `<button data-k="m" data-v="${v}" aria-pressed="${v === m}" aria-label="${real ? 'Orbital ' + (LET[l] + (REAL[l][v] || '')) : 'm = ' + v}">${real ? realName(l, v) : neg(v)}</button>`).join('');
    mrow.setAttribute('aria-label', real ? 'Real orbital' : 'Magnetic quantum number m');
    this.drawMap(); this.drawRadial();
    const t = turning(n, l), name = real ? `${n}${realName(l, m)}` : `${n}${LET[l]}, <i>m</i> = ${neg(m)}`;
    r.querySelector('.out').innerHTML = `<b>${name}</b><span><i>E</i><sub>${n}</sub> = ${n > 1 ? `${MH}|<i>E</i><sub>1</sub>|/${n * n} = ` : ''}${neg((E1_EV / n / n).toFixed(3))} eV</span>`
      + `<span>radial nodes <i>n</i> ${MH} <i>ℓ</i> ${MH} 1 = ${n - l - 1}</span><span>${real ? `angular nodes <i>ℓ</i> = ${l}` : `angular nodes <i>ℓ</i> ${MH} |<i>m</i>| = ${l - Math.abs(m)}`}</span>`
      + `<span>maximum of <i>P</i>(<i>r</i>) at ${this.peak.toFixed(2)} <i>a</i></span><span>⟨<i>r</i>⟩ = ${meanR(n, l).toFixed(1)} <i>a</i></span>`
      + `<span>classically allowed ${t[0].toFixed(2)} to ${t[1].toFixed(2)} <i>a</i></span>`;
    this.drawProbe();
  }
  drawMap() {
    const s = this.s, { d, N, max } = this.density(), lut = LUT[this.dark ? 'dark' : 'light'], cv = this.cv;
    const zero = !(max > 1e-12 * R(s.n, s.l, 0.01 + (s.l ? s.n * s.n : 0)) ** 2);
    this.max = max; cv.width = cv.height = N;
    const cx = cv.getContext('2d'), img = cx.createImageData(N, N);
    for (let k = 0; k < N * N; k++) {
      const t = zero ? 0 : s.amp ? Math.sqrt(d[k] / max) : d[k] / max, c = lut[Math.min(255, Math.round(255 * t))];
      img.data[4 * k] = c[0]; img.data[4 * k + 1] = c[1]; img.data[4 * k + 2] = c[2]; img.data[4 * k + 3] = 255;
    }
    cx.putImageData(img, 0, 0);
    // On a slide the text is larger: the caption goes above the map, the axis label x (a) on a line of its own.
    const big = this.hasAttribute('slide'), MY = big ? MY_SLIDE : MY_PAGE, E = EXT[s.n], step = niceStep(E, big ? 2.5 : 3);
    const X = (u) => MX + MS * (u + E) / (2 * E), V = (v) => MY + MS * (E - v) / (2 * E), tk = MY + MS + (big ? 22 : 18);
    const vert = s.plane === 'xz' ? 'z' : 'y', what = s.amp ? '|ψ|' : '|ψ|²', where = s.plane === 'xz' ? 'plane y = 0' : 'plane z = 0';
    let t = '';
    for (let u = -Math.floor(E / step) * step; u <= E + 1e-9; u += step) {
      t += `<path d="M${X(u)} ${MY + MS}v5M${MX} ${V(u)}h-5" stroke="var(--fg)" stroke-width=".8"/><text class="d" x="${X(u)}" y="${tk}" text-anchor="middle">${neg(u, 'tspan')}</text>`
        + `<text class="d" x="${MX - 8}" y="${V(u) + 4}" text-anchor="end">${neg(u, 'tspan')}</text>`;
    }
    const mid = (y, str) => `<text x="${MX + MS / 2}" y="${y}" text-anchor="middle">${str}</text>`, c = MY + MS / 2;
    const zeroText = big ? mid(c - 22, '|ψ|² = 0 everywhere') + mid(c + 4, 'in this plane: a nodal') + mid(c + 30, 'plane of this orbital.')
      : mid(c - 8, '|ψ|² = 0 everywhere in this plane:') + mid(c + 12, 'it is a nodal plane of this orbital.');
    const stops = Array.from({ length: 17 }, (_, i) => { const c = lut[Math.round(255 * i / 16)]; return `<stop offset="${i / 16}" stop-color="rgb(${c})"/>`; }).join('');
    const map = this.shadowRoot.querySelector('.map');
    map.setAttribute('aria-label', `Density ${what} in the ${s.plane === 'xz' ? 'x–z' : 'x–y'} plane`);
    map.innerHTML = `<defs><linearGradient id="cb" x1="0" y1="1" x2="0" y2="0">${stops}</linearGradient></defs>
      <image href="${cv.toDataURL()}" x="${MX}" y="${MY}" width="${MS}" height="${MS}" preserveAspectRatio="none"/>
      <rect x="${MX}" y="${MY}" width="${MS}" height="${MS}" fill="none" stroke="var(--fg)" stroke-width=".8"/>${t}
      ${zero ? zeroText : ''}
      <rect x="${MX + MS + 12}" y="${MY}" width="10" height="${MS}" fill="url(#cb)" stroke="var(--hair)" stroke-width=".6"/>
      ${big ? `<text class="d" x="${MX + MS + 17}" y="${tk}" text-anchor="middle">0</text>` : `<text class="d" x="${MX + MS + 26}" y="${MY + MS}">0</text>`}<text class="d" x="${MX + MS + 17}" y="${MY - 12}" text-anchor="middle">max</text>
      <text x="${MX + MS}" y="${MY + MS + (big ? 48 : 36)}" text-anchor="end"><tspan font-style="italic">x</tspan> (<tspan font-style="italic">a</tspan>)</text>
      <text x="${MX - 8}" y="${MY - 12}" text-anchor="end"><tspan font-style="italic">${vert}</tspan> (<tspan font-style="italic">a</tspan>)</text>
      ${big ? `<text class="d" x="${MX + MS / 2}" y="${MY - 12}" text-anchor="middle">${what}, ${where}</text>` : `<text class="d" x="${MX}" y="${MY + MS + 36}">colour: ${what}, ${where}</text>`}
      <g class="mk"></g>`;
  }
  drawRadial() {
    const { n, l } = this.s, E = EXT[n], big = this.hasAttribute('slide'), K = 600;
    // On a slide (viewBox 360 × 396) each panel has its title above it, V_eff with its unit |E_1| included,
    // and the axis label r (a) has a line of its own.
    const X0 = 50, W = 290, X = (r) => X0 + W * r / E, [P0, PH, V0, VH] = big ? [40, 106, 212, 128] : [22, 112, 172, 124];
    const Pr = (r) => (r * R(n, l, r)) ** 2, pk = (this.peak = peakR(n, l)), pmax = Pr(pk) * (big ? 1.4 : 1.25), YP = (p) => P0 + PH * (1 - p / pmax);
    const lo = -2.4 / (n * n), hi = 1.3 / (n * n), YV = (v) => V0 + VH * (hi - v) / (hi - lo), En = -1 / (n * n), [t1, t2] = turning(n, l);
    let dp = '', dv = '';
    for (let i = 0; i <= K; i++) { const r = E * i / K; dp += `${i ? 'L' : 'M'}${X(r).toFixed(1)} ${YP(Pr(r)).toFixed(1)}`; }
    for (let i = 1, on = false; i <= K; i++) {
      const r = E * i / K, v = Veff(l, r), y = Math.min(V0 + VH + 40, Math.max(V0 - 40, YV(v))); dv += `${on ? 'L' : 'M'}${X(r).toFixed(1)} ${y.toFixed(1)}`; on = true;
    }
    const ps = niceStep(pmax, 3), vs = niceStep(hi - lo, 4), rs = niceStep(E, big ? 3 : 5), dec = (q) => Math.max(0, -Math.floor(Math.log10(q) + 1e-9));
    let t = '';
    for (let r = 0; r <= E + 1e-9; r += rs) t += `<path d="M${X(r)} ${V0 + VH}v-5M${X(r)} ${P0 + PH}v-5" stroke="var(--fg)" stroke-width=".8"/><text class="d" x="${X(r)}" y="${V0 + VH + (big ? 22 : 18)}" text-anchor="middle">${+r.toFixed(3)}</text>`;
    for (let p = 0; p <= pmax; p += ps) t += `<path d="M${X0} ${YP(p)}h5" stroke="var(--fg)" stroke-width=".8"/><text class="d" x="${X0 - 6}" y="${YP(p) + 4}" text-anchor="end">${p.toFixed(dec(ps))}</text>`;
    for (let v = Math.ceil(lo / vs) * vs; v <= hi + 1e-12; v += vs) t += `<path d="M${X0} ${YV(v)}h5" stroke="var(--fg)" stroke-width=".8"/><text class="d" x="${X0 - 6}" y="${YV(v) + 4}" text-anchor="end">${neg((Math.abs(v) < 1e-12 ? 0 : v).toFixed(dec(vs)), 'tspan')}</text>`;
    const b1 = X(Math.max(0, t1)), b2 = X(Math.min(E, t2)), mr = meanR(n, l), lab = (x, y, s, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}">${s}</text>`;
    const left = X(pk) - 3 - X0 < (big ? 80 : 60);                         // "max" left of the peak, or right of the dashed ⟨r⟩ line
    const sub = (k) => `<tspan font-size="70%" dy="3">${k}</tspan>`, it = (k) => `<tspan font-style="italic">${k}</tspan>`;
    const veff = `${it('V')}${sub('eff')}<tspan dy="-3"> = ${MT}2/</tspan>${it('r')}${l ? ` + ${l * (l + 1)}/${it('r')}²` : ''}`, e1 = `|${it('E')}${sub(1)}<tspan dy="-3">|</tspan>`;
    this.shadowRoot.querySelector('.rad').setAttribute('aria-label', `Radial density and effective potential for n = ${n}, ℓ = ${l}`);
    this.shadowRoot.querySelector('.rad').innerHTML = `<defs><clipPath id="cv"><rect x="${X0}" y="${V0}" width="${W}" height="${VH}"/></clipPath></defs>
      <rect x="${b1}" y="${P0}" width="${b2 - b1}" height="${PH}" fill="var(--band)"/><rect x="${b1}" y="${V0}" width="${b2 - b1}" height="${VH}" fill="var(--band)"/>
      <rect x="${X0}" y="${P0}" width="${W}" height="${PH}" fill="none" stroke="var(--fg)" stroke-width=".8"/><rect x="${X0}" y="${V0}" width="${W}" height="${VH}" fill="none" stroke="var(--fg)" stroke-width=".8"/>${t}
      <path d="${dp}" fill="none" stroke="var(--acc)" stroke-width="1.8"/>
      <path d="M${X(mr)} ${P0}V${P0 + PH}" stroke="var(--c2)" stroke-width="1.2" stroke-dasharray="4 3"/>
      <circle cx="${X(pk)}" cy="${YP(Pr(pk))}" r="3.8" fill="var(--acc)"/>
      <text x="${left ? Math.max(X(pk), X(mr)) + 6 : X(pk) - 3}" y="${YP(Pr(pk)) - 7}" text-anchor="${left ? 'start' : 'end'}" style="fill:var(--acc)">max ${pk.toFixed(1)}</text>
      <text x="${X(mr)}" y="${P0 + PH + (big ? 21 : 16)}" text-anchor="middle" style="fill:var(--c2)">⟨<tspan font-style="italic">r</tspan>⟩ = ${mr.toFixed(1)}</text>
      ${lab(X0 - 44, P0 - (big ? 18 : 8), `<tspan font-style="italic">P</tspan>(<tspan font-style="italic">r</tspan>) = <tspan font-style="italic">r</tspan>²|<tspan font-style="italic">R</tspan><tspan font-size="70%" dy="3">${n}${l}</tspan><tspan dy="-3">|²  (1/</tspan><tspan font-style="italic">a</tspan>)`)}
      <g clip-path="url(#cv)"><path d="M${X0} ${YV(0)}H${X0 + W}" stroke="var(--hair)" stroke-width="1"/>
      <path d="${dv}" fill="none" stroke="var(--fg)" stroke-width="1.6"/><path d="M${X0} ${YV(En)}H${X0 + W}" stroke="var(--acc)" stroke-width="1.6"/></g>
      ${lab(X0 + W - 6, YV(En) + (big ? 20 : 17), `${it('E')}${sub(n)}<tspan dy="-3"> = ${MT}1${n > 1 ? '/' + n * n : ''}</tspan>`, 'end')}
      ${big ? lab(X0 - 44, V0 - 16, `${veff}  (${e1})`) : lab(X0 + W - 6, V0 + 16, veff, 'end') + lab(X0 - 6, V0 - 6, e1, 'end')}
      ${lab((b1 + b2) / 2, YV(En) - 8, big ? 'allowed' : `<tspan x="${(b1 + b2) / 2}" dy="-15">classically</tspan><tspan x="${(b1 + b2) / 2}" dy="15">allowed</tspan>`, 'middle')}
      <text x="${X0 + W}" y="${V0 + VH + (big ? 48 : 36)}" text-anchor="end"><tspan font-style="italic">r</tspan> (<tspan font-style="italic">a</tspan>)</text><g class="mk"></g>`;
    this.rx = X; this.rspan = [P0, V0 + VH];
  }
  drawProbe() {
    const r = this.shadowRoot; if (!r) return;
    const mk = r.querySelector('.map .mk'), rk = r.querySelector('.rad .mk'), out = r.querySelector('.probe'), E = EXT[this.s.n];
    if (!this.pt) { mk.innerHTML = rk.innerHTML = ''; out.textContent = 'Point at the map to read |ψ|² at a position.'; return; }
    const [x, v] = this.pt, rr = Math.hypot(x, v), MY = this.hasAttribute('slide') ? MY_SLIDE : MY_PAGE, X = (u) => MX + MS * (u + E) / (2 * E), V = (w) => MY + MS * (E - w) / (2 * E);
    const q = this.max > 0 ? this.psi2(x, v) / this.max : 0, vert = this.s.plane === 'xz' ? 'z' : 'y';
    mk.innerHTML = `<circle cx="${X(0)}" cy="${V(0)}" r="${MS * rr / (2 * E)}" fill="none" stroke="var(--c2)" stroke-width="1" stroke-dasharray="3 3"/><circle cx="${X(x)}" cy="${V(v)}" r="3.5" fill="none" stroke="var(--c2)" stroke-width="1.5"/>`;
    rk.innerHTML = rr <= E ? `<path d="M${this.rx(rr)} ${this.rspan[0]}V${this.rspan[1]}" stroke="var(--c2)" stroke-width="1" stroke-dasharray="3 3"/>` : '';
    out.innerHTML = `x = ${neg(x.toFixed(1))} a, ${vert} = ${neg(v.toFixed(1))} a, r = ${rr.toFixed(1)} a: |ψ|² = ${q.toFixed(2)} of the maximum in this plane`;
  }
}
const MX = 46, MS = 264, MY_PAGE = 24, MY_SLIDE = 36;            // the map: left and top edge, side; viewBox 360 × 336 (slide 360 × 356)
function niceStep(span, k) { const raw = span / k, e = 10 ** Math.floor(Math.log10(raw)); return [1, 2, 5, 10].map((q) => q * e).find((q) => q >= raw); }
if (globalThis.customElements && !customElements.get('q2-hydrogen')) customElements.define('q2-hydrogen', Hydrogen);
export default { render({ el }) { el.append(document.createElement('q2-hydrogen')); } };
