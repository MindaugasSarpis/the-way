// The Dalitz plot of a three-body decay for a toy amplitude: the custom element <dalitz-plot>. No framework: the notes
// page loads it through MyST's widget interface (render({el})), a slide uses the tag itself (<dalitz-plot slide>).
// Optional attributes: preset="0…3" (the decay shown first), dark, slide.
//
// Conventions of topic A1. Parent mass M, daughters 1, 2, 3; m_ij² = (p_i + p_j)²; the axes are x = m12², y = m23² in
// GeV²/c⁴, and m12² + m23² + m13² = M² + m1² + m2² + m3². At fixed m12², in the 12 rest frame,
//   E2* = (m12² − m1² + m2²)/(2 m12), E3* = (M² − m12² − m3²)/(2 m12), m23²(min, max) = (E2* + E3*)² − (p2* ± p3*)².
// Helicity angles, cyclic: pair (12) with third particle 3, (23) with 1, (31) with 2. θ_ij is the angle between
// particle i and the flight direction of the pair (ij) in the parent frame, measured in the (ij) rest frame; it equals
// the angle between j and k in that frame: (12) between 2 and 3, (23) between 3 and 1, (31) between 1 and 2.
//   cos θ12 = (m2² + m3² + 2 E2* E3* − m23²) / (2 p2* p3*): +1 on the lower edge in m23², −1 on the upper edge.
// The pair called "13" in the controls is the pair (31) of this list.
// Toy amplitude (no barrier or momentum factors; those are topic A3):
//   A = c_NR + Σ_r c_r BW_r(m_ij²) P_J(cos θ_ij),  c_r = a_r e^{iδ_r} ("magnitude" and "phase" in the controls).
// The notes write BW(s) = 1/(m_R² − s − i m_R Γ_R). Here each BW is multiplied by m_R Γ_R,
//   BW(s) = m_R Γ_R / (m_R² − s − i m_R Γ_R), so |BW| = 1 at s = m_R²,
// so that a magnitude of 1 means the same peak height for a narrow and a wide resonance. This only rescales c_r.
// Phase space is flat in (m12², m23²), so the density of events is |A|² with no other factor.
// Masses and widths in MeV, from the PDG file; filled between the marks by a script.
const MASS = /*MASSES*/{"D(s)+": 1968.3500000000001, "K+": 493.67699999999996, "pi+": 139.57038999999997, "D0": 1864.8400000000001, "K(S)0": 497.61100000000005, "B+": 5279.410000000001, "phi(1020)0": 1019.46, "K*(892)0": 895.5600000000001, "K*(892)+": 891.88, "rho(770)0": 775.26}/*END*/;
const WIDTH = /*WIDTHS*/{"phi(1020)0": 4.2490000000000006, "K*(892)0": 47.1, "K*(892)+": 48.5, "rho(770)0": 147.4}/*END*/;
// Each preset: parent, daughters 1, 2, 3 (PDG names; an antiparticle has the mass of its particle), their symbols, the
// names of the three pairs, the non-resonant magnitude and two resonances (the second one starts switched off or on).
export const PRESETS = [
  { t: 'D⁺ₛ → K⁺K⁻π⁺', P: 'D(s)+', d: ['K+', 'K+', 'pi+'], n: ['K⁺', 'K⁻', 'π⁺'], pairs: { 12: 'K⁺K⁻', 23: 'K⁻π⁺', 13: 'K⁺π⁺' }, nr: 0.1,
    res: [{ t: 'φ(1020)', key: 'phi(1020)0', pair: '12', J: 1, a: 1, phase: 0, on: true }, { t: 'K̄*(892)⁰', key: 'K*(892)0', pair: '23', J: 1, a: 1, phase: 0, on: false }] },
  { t: 'D⁰ → K⁰ₛπ⁺π⁻', P: 'D0', d: ['pi+', 'pi+', 'K(S)0'], n: ['π⁺', 'π⁻', 'K⁰ₛ'], pairs: { 12: 'π⁺π⁻', 23: 'π⁻K⁰ₛ', 13: 'K⁰ₛπ⁺' }, nr: 0.3,
    res: [{ t: 'K*(892)⁻', key: 'K*(892)+', pair: '23', J: 1, a: 1, phase: 0, on: true }, { t: 'ρ(770)⁰', key: 'rho(770)0', pair: '12', J: 1, a: 1, phase: 90, on: true }] },
  { t: 'B⁺ → K⁺π⁺π⁻', P: 'B+', d: ['K+', 'pi+', 'pi+'], n: ['K⁺', 'π⁻', 'π⁺'], pairs: { 12: 'K⁺π⁻', 23: 'π⁺π⁻', 13: 'K⁺π⁺' }, nr: 0.1,
    res: [{ t: 'K*(892)⁰', key: 'K*(892)0', pair: '12', J: 1, a: 1, phase: 0, on: true }, { t: 'ρ(770)⁰', key: 'rho(770)0', pair: '23', J: 1, a: 1, phase: 0, on: true }] },
  { t: 'Free masses', M: 2, m: [0.14, 0.14, 0.14], n: ['1', '2', '3'], nr: 0.2,
    res: [{ t: 'R₁', m: 0.8, w: 0.1, pair: '12', J: 1, a: 1, phase: 0, on: true }, { t: 'R₂', m: 1.1, w: 0.1, pair: '23', J: 0, a: 1, phase: 0, on: false }] }];

// ---- physics: pure functions, GeV units, exported for checks/interactive_check.mjs ----
const sq = (x) => x * x;
/** m23² range [min, max] at fixed m12² (formulas above). */
export function limits(M, m, s12) {
  const [m1, m2, m3] = m, r = Math.sqrt(s12), E2 = (s12 - m1 * m1 + m2 * m2) / (2 * r), E3 = (M * M - s12 - m3 * m3) / (2 * r);
  const p2 = Math.sqrt(Math.max(0, E2 * E2 - m2 * m2)), p3 = Math.sqrt(Math.max(0, E3 * E3 - m3 * m3));
  return [sq(E2 + E3) - sq(p2 + p3), sq(E2 + E3) - sq(p2 - p3)];
}
/** true if (m12², m23²) is a physical point of the decay. */
export function inside(M, m, s12, s23) {
  if (!(s12 >= sq(m[0] + m[1]) && s12 <= sq(M - m[2]))) return false;
  const [lo, hi] = limits(M, m, s12); return s23 >= lo && s23 <= hi;
}
export const s13of = (M, m, s12, s23) => M * M + m[0] * m[0] + m[1] * m[1] + m[2] * m[2] - s12 - s23;
/** cos θ_ij of the pair '12', '23' or '13' (= (31)), cyclic convention above. NaN where the angle is undefined. */
export function cosHel(M, m, pair, s12, s23) {
  const [m1, m2, m3] = m, s13 = s13of(M, m, s12, s23);
  const [mi, mj, mk, sij, sjk] = pair === '12' ? [m1, m2, m3, s12, s23] : pair === '23' ? [m2, m3, m1, s23, s13] : [m3, m1, m2, s13, s12];
  const r = Math.sqrt(sij), Ej = (sij - mi * mi + mj * mj) / (2 * r), Ek = (M * M - sij - mk * mk) / (2 * r);
  const pj = Math.sqrt(Math.max(0, Ej * Ej - mj * mj)), pk = Math.sqrt(Math.max(0, Ek * Ek - mk * mk));
  return (mj * mj + mk * mk + 2 * Ej * Ek - sjk) / (2 * pj * pk);
}
/** BW(s) = mΓ/(m² − s − i mΓ) as [re, im]; |BW| = 1 at s = m². */
export function bw(s, mR, G) { const x = mR * mR - s, y = mR * G, d = x * x + y * y; return [y * x / d, y * y / d]; }
export const legendre = (J, x) => (J === 0 ? 1 : J === 1 ? x : (3 * x * x - 1) / 2);
/** model = { nr, res: [{ pair, m, w (GeV), J, a, phase (degrees) }] } of the switched-on resonances. Returns [re, im]. */
export function amplitude(M, m, model, s12, s23) {
  let re = model.nr ?? 0, im = 0; const s13 = s13of(M, m, s12, s23);
  for (const r of model.res) {
    const s = r.pair === '12' ? s12 : r.pair === '23' ? s23 : s13, [br, bi] = bw(s, r.m, r.w);
    const P = legendre(r.J, Math.max(-1, Math.min(1, cosHel(M, m, r.pair, s12, s23) || 0))), ph = r.phase * Math.PI / 180;
    const cr = r.a * Math.cos(ph) * P, ci = r.a * Math.sin(ph) * P; re += cr * br - ci * bi; im += cr * bi + ci * br;
  }
  return [re, im];
}
export const intensity = (M, m, model, s12, s23) => { const [a, b] = amplitude(M, m, model, s12, s23); return a * a + b * b; };
/** A small deterministic generator (mulberry32): the same seed gives the same events. */
export const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Largest |A|² found on a grid and along the centre line of each resonance band (a start value for accept–reject). */
export function peak(M, m, model, N = 150) {
  const a = sq(m[0] + m[1]), b = sq(M - m[2]), c = sq(m[1] + m[2]), d = sq(M - m[0]), K = s13of(M, m, 0, 0); let top = 0;
  const at = (u, v) => { if (inside(M, m, u, v)) top = Math.max(top, intensity(M, m, model, u, v)); };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) at(a + (b - a) * (i + 0.5) / N, c + (d - c) * (j + 0.5) / N);
  for (const r of model.res) for (let i = 0; i <= 4 * N; i++) {
    const s = r.m * r.m, u = a + (b - a) * i / (4 * N);
    if (r.pair === '12') { if (s >= a && s <= b) { const [lo, hi] = limits(M, m, s); at(s, lo + (hi - lo) * i / (4 * N)); } }
    else if (r.pair === '23') at(u, s); else at(u, K - u - s);
  }
  return top;
}
/** n events in (m12², m23²) by accept–reject against |A|², uniform proposals over the bounding box. If a value above
 *  the bound turns up, the bound is raised and the whole sample is drawn again from the same seed. */
export function generate(M, m, model, n = 4000, seed = 1, maxTrials = 4e6) {
  const a = sq(m[0] + m[1]), b = sq(M - m[2]), c = sq(m[1] + m[2]), d = sq(M - m[0]); let top = 1.2 * peak(M, m, model);
  if (!(top > 0)) return { x: [], y: [], trials: 0, top: 0 };
  for (let pass = 0; pass < 8; pass++) {
    const r = rng(seed), x = [], y = []; let t = 0, redo = false;
    while (x.length < n && t < maxTrials) {
      t++; const u = a + (b - a) * r(), v = c + (d - c) * r(), w = top * r();
      if (!inside(M, m, u, v)) continue;
      const I = intensity(M, m, model, u, v);
      if (I > top) { top = 1.2 * I; redo = true; break; }
      if (w < I) { x.push(u); y.push(v); }
    }
    if (!redo) return { x, y, trials: t, top };
  }
  return { x: [], y: [], trials: 0, top };
}

// ---- the element ----
const CSS = `
:host{display:block;container-type:inline-size;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.row{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px} .row.tight{margin:0 0 6px;align-items:center} .row.tight>span{color:var(--dim);min-width:3.2em}
button{font:inherit;color:var(--fg);background:none;border:1px solid var(--hair);padding:5px 9px;cursor:pointer;min-height:34px}
button[aria-pressed=true]{border-color:var(--acc);color:var(--acc)} button:focus-visible,input:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
label.s{display:grid;grid-template-columns:6.4em 1fr 7.6em;gap:10px;align-items:center;min-height:32px}
label.s output{text-align:right;font-variant-numeric:tabular-nums} input[type=range]{width:100%;accent-color:var(--acc)} input[type=checkbox]{accent-color:var(--acc);width:1.05em;height:1.05em;margin:0 .4em 0 0;vertical-align:-.12em}
i{font-family:serif} .who{color:var(--dim);margin:0 0 8px}
.grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(250px,1fr);grid-template-areas:'pre pre' 'who who' 'mas mas' 'plot ctl';gap:0 20px;align-items:start}
.presets{grid-area:pre} .who{grid-area:who} .masses{grid-area:mas} .pbox{grid-area:plot} .ctl{grid-area:ctl}
@container (max-width:640px){.grid{grid-template-columns:1fr;grid-template-areas:'pre' 'who' 'mas' 'plot' 'ctl'}}
fieldset{border:1px solid var(--hair);margin:0 0 10px;padding:4px 10px 6px;min-width:0} legend{padding:0 4px}
svg{width:100%;height:auto;display:block;overflow:visible} text{fill:var(--fg);font-size:11.5px} .d{fill:var(--dim)}
.note,.hover{color:var(--dim);font-variant-numeric:tabular-nums;min-height:1.4em;margin:2px 0 0} .mode{margin:8px 0 6px}
[hidden]{display:none!important}
/* <dalitz-plot slide>: for a lecture room, 868 px of a 980 px canvas wide and about 415 px high. The plot on the left;
   on the right three decays, the flat (non-resonant) term and, per resonance, one line with its name and spin, then
   its mass, width and phase; no pair buttons, magnitude, projections or hover line; no text under 16 px. */
:host([slide]){font-size:20px} :host([slide]) .grid{grid-template-columns:400px 1fr;grid-template-areas:'plot pre' 'plot ctl';gap:0 28px}
:host([slide]) .who,:host([slide]) .masses,:host([slide]) .pairs,:host([slide]) .mag,:host([slide]) .mode,:host([slide]) .hover,:host([slide]) .proj,:host([slide]) .spins>span{display:none!important}
:host([slide]) .ctl{padding-right:6px} :host([slide]) .presets{margin-bottom:8px} :host([slide]) button{padding:3px 10px;min-height:38px} :host([slide]) .presets button{font-size:18px}
:host([slide]) label.s{grid-template-columns:3.6em 1fr 7.4em;min-height:32px;clear:both} :host([slide]) label.nr{grid-template-columns:6.6em 1fr 3em;margin-bottom:6px}
:host([slide]) fieldset{border:0;padding:0;margin:0 0 8px} :host([slide]) legend{float:left;padding:0;line-height:32px}
:host([slide]) .spins{justify-content:flex-end;margin:0 0 2px} :host([slide]) .spins button{min-height:32px;padding:0 9px;font-size:18px}
:host([slide]) text{font-size:15px} :host([slide]) .note{font-size:18px}`;
const f = (x, n = 2) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('-', '−');
const nice = (span) => { const e = 10 ** Math.floor(Math.log10(span / 5)); return [1, 2, 2.5, 5, 10].map((q) => q * e).find((q) => span / q <= 6); };
const LIM = { M: [0.3, 6, 0.001], m0: [0, 2, 0.001], m1: [0, 2, 0.001], m2: [0, 2, 0.001] };
class DalitzPlot extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const big = this.hasAttribute('slide'), r = this.attachShadow({ mode: 'open' });
    const slider = (cls, k, name, aria) => `<label class="s ${cls}"><span>${name}</span><input type="range" data-k="${k}" aria-label="${aria}"><output></output></label>`;
    const res = (q) => `<fieldset data-r="${q}"><legend><label><input type="checkbox" data-k="on"><span class="nm"></span></label></legend>
      <div class="row tight pairs" role="group" aria-label="Pair of particles"><span>pair</span></div>
      <div class="row tight spins" role="group" aria-label="Spin"><span>spin</span>${[0, 1, 2].map((J) => `<button data-j="${J}">J = ${J}</button>`).join('')}</div>
      ${slider('', 'm', 'mass', 'Mass of the resonance')}${slider('wid', 'w', 'width', 'Width of the resonance')}
      ${slider('mag', 'a', 'magnitude', 'Magnitude of the resonance term')}${slider('', 'phase', 'phase', 'Phase of the resonance term')}</fieldset>`;
    r.innerHTML = `<style>${CSS}</style><div class="grid"><div class="row presets" role="group" aria-label="Decays"></div><p class="who"></p>
      <div class="masses">${slider('', 'M', '<i>M</i>', 'Mass of the parent')}${[0, 1, 2].map((q) => slider('', 'm' + q, `<i>m</i>${'₁₂₃'[q]}`, `Mass of daughter ${q + 1}`)).join('')}</div>
      <div class="pbox"><svg class="plot" role="img"></svg>
        <div class="row mode" role="group" aria-label="Display"><button data-mode="events">Events</button><button data-mode="density">Density</button></div>
        <p class="note" aria-live="polite"></p><p class="hover"></p></div>
      <div class="ctl">${slider('nr', 'nr', 'non-resonant', 'Magnitude of the non-resonant term')}${res(0)}${res(1)}</div></div>`;
    const row = r.querySelector('.presets');
    PRESETS.forEach((p, n) => {
      if (big && n === 3) return;
      const el = document.createElement('button'); el.textContent = p.t; el.dataset.n = n; el.onclick = () => this.load(n); row.append(el);
    });
    r.querySelectorAll('.masses input').forEach((i) => { const [a, b, st] = LIM[i.dataset.k]; Object.assign(i, { min: a, max: b, step: st }); });
    r.querySelectorAll('.masses input').forEach((i) => i.addEventListener('input', () => {
      const k = i.dataset.k; if (k === 'M') this.s.M = +i.value; else this.s.m[+k[1]] = +i.value; this.draw();
    }));
    r.querySelector('.nr input').addEventListener('input', (e) => { this.s.nr = +e.target.value; this.draw(); });
    r.querySelectorAll('.mode button').forEach((b) => (b.onclick = () => { this.mode = b.dataset.mode; this.draw(); }));
    r.querySelectorAll('fieldset').forEach((fs) => {
      const q = +fs.dataset.r, pr = fs.querySelector('.pairs');
      ['12', '23', '13'].forEach((p) => { const b = document.createElement('button'); b.dataset.pair = p; pr.append(b); });
      fs.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return; const R = this.s.res[q];
        if (b.dataset.j) R.J = +b.dataset.j; if (b.dataset.pair) { R.pair = b.dataset.pair; R.m = Math.min(Math.max(R.m, this.range(R)[0]), this.range(R)[1]); }
        this.draw();
      });
      fs.addEventListener('input', (e) => {
        const i = e.target, k = i.dataset.k, R = this.s.res[q];
        R[k] = k === 'on' ? i.checked : k === 'w' ? 0.0005 * 1000 ** (+i.value / 1000) : +i.value; this.draw();
      });
    });
    const svg = r.querySelector('.plot'), hov = r.querySelector('.hover');
    svg.addEventListener('pointermove', (e) => {
      const g = this.geo; if (!g) return; const P = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      if (P.x < g.X0 || P.x > g.X0 + g.W || P.y < g.Y0 || P.y > g.Y0 + g.H) { hov.textContent = ''; return; }
      const x = g.lo[0] + (P.x - g.X0) / g.W * (g.hi[0] - g.lo[0]), y = g.lo[1] + (g.Y0 + g.H - P.y) / g.H * (g.hi[1] - g.lo[1]), { M, m } = this.s;
      hov.textContent = `${this.lab('12')} = ${f(x, 3)}, ${this.lab('23')} = ${f(y, 3)} GeV²/c⁴` + (inside(M, m, x, y) ? `, ${this.lab('13')} = ${f(s13of(M, m, x, y), 3)}` : ': outside the boundary');
    });
    svg.addEventListener('pointerleave', () => (hov.textContent = ''));
    this.mode = 'events';
    const n0 = Math.min(Math.max(+(this.getAttribute('preset') ?? 0) || 0, 0), big ? 2 : 3); this.load(n0);
    const sync = () => { this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark')); this.paint(); };
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    (this.ro = new ResizeObserver(() => this.paint())).observe(svg);
  }
  disconnectedCallback() { this.mo?.disconnect(); this.ro?.disconnect(); }
  load(n) {
    const p = PRESETS[n], G = (k) => MASS[k] / 1000;
    this.n = n; this.p = p;
    this.s = { M: p.P ? G(p.P) : p.M, m: p.d ? p.d.map(G) : [...p.m], nr: p.nr,
      res: p.res.map((R) => ({ ...R, m: R.key ? G(R.key) : R.m, w: R.key ? WIDTH[R.key] / 1000 : R.w })) };
    this.draw();
  }
  lab(pair) { return this.p.pairs ? `m²(${this.p.pairs[pair]})` : `m²${pair === '12' ? '₁₂' : pair === '23' ? '₂₃' : '₁₃'}`; }
  range(R) { const { M, m } = this.s, [i, j, k] = R.pair === '12' ? [0, 1, 2] : R.pair === '23' ? [1, 2, 0] : [0, 2, 1]; return [m[i] + m[j], M - m[k]]; }
  draw() {
    if (!this.s || !this.shadowRoot) return;
    const r = this.shadowRoot, { M, m } = this.s, p = this.p, ok = M > m[0] + m[1] + m[2] + 1e-6;
    r.querySelectorAll('.presets button').forEach((e) => e.setAttribute('aria-pressed', String(+e.dataset.n === this.n)));
    r.querySelectorAll('.mode button').forEach((e) => e.setAttribute('aria-pressed', String(e.dataset.mode === this.mode)));
    r.querySelector('.masses').hidden = !!p.P;
    r.querySelectorAll('.masses input').forEach((i) => { const k = i.dataset.k, v = k === 'M' ? M : m[+k[1]]; i.value = v; i.nextElementSibling.textContent = `${f(v, 3)} GeV/c²`; });
    r.querySelector('.who').textContent = p.P ? `Particles: 1 = ${p.n[0]}, 2 = ${p.n[1]}, 3 = ${p.n[2]}.` : 'Particles 1, 2, 3 with the masses m₁, m₂, m₃.';
    const nr = r.querySelector('.nr input'); Object.assign(nr, { min: 0, max: 2, step: 0.01, value: this.s.nr }); nr.nextElementSibling.textContent = f(this.s.nr);
    r.querySelectorAll('fieldset').forEach((fs) => {
      const R = this.s.res[+fs.dataset.r], [a, b] = this.range(R), set = (k, o, txt) => { const i = fs.querySelector(`input[data-k="${k}"]`); Object.assign(i, o); i.nextElementSibling.textContent = txt; };
      fs.querySelector('[data-k=on]').checked = R.on; fs.querySelector('.nm').textContent = `${R.t} in ${p.pairs ? p.pairs[R.pair] : 'pair ' + R.pair}`;
      fs.querySelectorAll('[data-pair]').forEach((e) => { e.textContent = p.pairs ? p.pairs[e.dataset.pair] : e.dataset.pair; e.setAttribute('aria-pressed', String(e.dataset.pair === R.pair)); });
      fs.querySelectorAll('[data-j]').forEach((e) => e.setAttribute('aria-pressed', String(+e.dataset.j === R.J)));
      set('m', { min: Math.max(0, a).toFixed(4), max: Math.max(a, b).toFixed(4), step: 0.0005, value: R.m }, `${f(R.m, 4)} GeV/c²`);
      set('w', { min: 0, max: 1000, step: 1, value: 1000 * Math.log(R.w / 0.0005) / Math.log(1000) }, `${f(R.w * 1000, R.w < 0.01 ? 2 : 1)} MeV`);
      set('a', { min: 0, max: 3, step: 0.01, value: R.a }, f(R.a)); set('phase', { min: -180, max: 180, step: 1, value: R.phase }, `${f(R.phase, 0)}°`);
      fs.querySelectorAll('input:not([data-k=on]),button').forEach((e) => (e.disabled = !R.on));
    });
    this.model = { nr: this.s.nr, res: this.s.res.filter((R) => R.on) };
    this.ev = ok ? generate(M, m, this.model, 4000, 1) : { x: [], y: [] };
    this.paint();
  }
  paint() {
    if (!this.ev) return;
    const r = this.shadowRoot, { M, m } = this.s, big = this.hasAttribute('slide'), ok = M > m[0] + m[1] + m[2] + 1e-6, svg = r.querySelector('.plot');
    const X0 = big ? 64 : 58, W = 280, H = 280, Y0 = big ? 8 : 52, VW = big ? 356 : 392, VH = big ? 344 : 384;
    svg.setAttribute('viewBox', `0 0 ${VW} ${VH}`);
    const note = r.querySelector('.note');
    if (!ok) { svg.innerHTML = ''; this.geo = null; note.textContent = 'No decay: m₁ + m₂ + m₃ is larger than M.'; return; }
    const ext = [[sq(m[0] + m[1]), sq(M - m[2])], [sq(m[1] + m[2]), sq(M - m[0])]];
    const lo = [], hi = []; ext.forEach(([a, b], q) => { const sp = b - a; lo[q] = a < 0.25 * sp ? 0 : a - 0.05 * sp; hi[q] = b + 0.05 * sp; });
    const X = (v) => X0 + W * (v - lo[0]) / (hi[0] - lo[0]), Y = (v) => Y0 + H - H * (v - lo[1]) / (hi[1] - lo[1]);
    this.geo = { X0, Y0, W, H, lo, hi };
    // the data layer: a canvas at the size it is shown, put into the SVG as an image
    const css = getComputedStyle(this), acc = css.getPropertyValue('--acc').trim() || '#0b5c8a';
    const k = (svg.getBoundingClientRect().width || 420) / VW, dpr = globalThis.devicePixelRatio || 1, cw = Math.max(1, Math.round(W * k * dpr)), ch = Math.max(1, Math.round(H * k * dpr));
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const c = cv.getContext('2d'); c.fillStyle = acc;
    const { x, y } = this.ev, dens = this.mode === 'density' && !big;
    if (dens) {
      const N = 200, I = new Float64Array(N * N); let top = 0;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const u = lo[0] + (hi[0] - lo[0]) * (i + 0.5) / N, v = lo[1] + (hi[1] - lo[1]) * (j + 0.5) / N;
        if (inside(M, m, u, v)) top = Math.max(top, I[i * N + j] = intensity(M, m, this.model, u, v));
      }
      if (top > 0) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const v = I[i * N + j] / top; if (v <= 0) continue;
        const x0 = Math.round(i * cw / N), x1 = Math.round((i + 1) * cw / N), y0 = Math.round(ch - (j + 1) * ch / N), y1 = Math.round(ch - j * ch / N); // cells meet without overlap
        c.globalAlpha = 0.04 + 0.96 * v; c.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
    } else {
      const rad = (big ? 1.3 : 1.25) * k * dpr; c.globalAlpha = big ? 0.5 : 0.55;
      for (let q = 0; q < x.length; q++) { c.beginPath(); c.arc((x[q] - lo[0]) / (hi[0] - lo[0]) * cw, ch - (y[q] - lo[1]) / (hi[1] - lo[1]) * ch, rad, 0, 2 * Math.PI); c.fill(); }
    }
    // boundary: lower and upper edge in m23² against m12², finer near the ends
    let lowE = '', upE = ''; const [a, b] = ext[0];
    for (let q = 0; q <= 300; q++) { const s = a + (b - a) * (1 - Math.cos(Math.PI * q / 300)) / 2, [l, h] = limits(M, m, s); lowE += `${q ? 'L' : 'M'}${X(s).toFixed(2)} ${Y(l).toFixed(2)}`; upE = `L${X(s).toFixed(2)} ${Y(h).toFixed(2)}` + upE; }
    let t = ''; const sx = nice(hi[0] - lo[0]), sy = nice(hi[1] - lo[1]), dec = (st) => (st >= 1 ? 0 : st >= 0.1 ? 1 : 2), tl = big ? 7 : 5;
    for (let v = Math.ceil(lo[0] / sx) * sx; v <= hi[0] + 1e-9; v += sx) t += `<path d="M${X(v)} ${Y0 + H}v-${tl}" stroke="var(--fg)"/><text class="d" x="${X(v)}" y="${Y0 + H + (big ? 21 : 16)}" text-anchor="middle">${f(v, dec(sx))}</text>`;
    for (let v = Math.ceil(lo[1] / sy) * sy; v <= hi[1] + 1e-9; v += sy) t += `<path d="M${X0} ${Y(v)}h${tl}" stroke="var(--fg)"/><text class="d" x="${X0 - 6}" y="${Y(v) + 4}" text-anchor="end">${f(v, dec(sy))}</text>`;
    // projections: histograms of the events on the two axes, the shape only
    let proj = '';
    if (!big && x.length) {
      const B = 56, hx = new Array(B).fill(0), hy = new Array(B).fill(0);
      x.forEach((v, q) => { hx[Math.min(B - 1, Math.floor((v - lo[0]) / (hi[0] - lo[0]) * B))]++; hy[Math.min(B - 1, Math.floor((y[q] - lo[1]) / (hi[1] - lo[1]) * B))]++; });
      const mx = Math.max(...hx), my = Math.max(...hy), Hs = 38;
      let px = `M${X0} ${Y0 - 6}`; hx.forEach((h, q) => { const yy = Y0 - 6 - Hs * h / mx; px += `V${yy.toFixed(1)}H${(X0 + W * (q + 1) / B).toFixed(1)}`; }); px += `V${Y0 - 6}`;
      let py = `M${X0 + W + 6} ${Y0 + H}`; hy.forEach((h, q) => { const xx = X0 + W + 6 + Hs * h / my; py += `H${xx.toFixed(1)}V${(Y0 + H - H * (q + 1) / B).toFixed(1)}`; }); py += `H${X0 + W + 6}`;
      proj = `<g class="proj" aria-hidden="true"><path d="${px}Z" fill="var(--acc)" fill-opacity=".18" stroke="var(--acc)" stroke-width="1"/><path d="${py}Z" fill="var(--acc)" fill-opacity=".18" stroke="var(--acc)" stroke-width="1"/>
        <path d="M${X0} ${Y0 - 6}h${W}M${X0 + W + 6} ${Y0 + H}v${-H}" stroke="var(--hair)"/></g>`;
    }
    svg.setAttribute('aria-label', `Dalitz plot of ${this.p.t}, ${this.lab('12')} across and ${this.lab('23')} up, ${dens ? 'the computed density |A|²' : `${x.length} computed events`}.`);
    svg.innerHTML = `${proj}<image href="${cv.toDataURL()}" x="${X0}" y="${Y0}" width="${W}" height="${H}" preserveAspectRatio="none"/>
      <rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="none" stroke="var(--fg)" stroke-width=".8"/>${t}
      <path d="${lowE}${upE}Z" fill="none" stroke="var(--fg)" stroke-width="1.3"/>
      <text x="${X0 + W}" y="${Y0 + H + (big ? 46 : 36)}" text-anchor="end">${this.lab('12')} (GeV²/c⁴)</text>
      <text transform="translate(${big ? 14 : 13} ${Y0 + H / 2}) rotate(-90)" text-anchor="middle">${this.lab('23')} (GeV²/c⁴)</text>`;
    note.textContent = !this.model.nr && !this.model.res.some((R) => R.a > 0) ? '|A|² is zero everywhere: switch on a resonance or the non-resonant term.'
      : dens ? 'Computed: |A|² on a 200 × 200 grid, stronger colour is larger; the curve is the boundary.' : big ? `Computed: ${x.length} events from |A|².` : `Computed: ${x.length} events drawn from |A|²; the curve is the boundary.`;
  }
}
if (globalThis.customElements && !customElements.get('dalitz-plot')) customElements.define('dalitz-plot', DalitzPlot);
export default { render({ el }) { el.append(document.createElement('dalitz-plot')); } };
