// A wrong mass for one track: the custom element <wrong-mass>. Computed decays B0 -> K+ pi- (fixed seed); the kaon's
// track is given a chosen mass and the pair mass is computed with it, equation (P2.wrong-mass-exact) of the notes in
// the form m'^2 = m1'^2 + m2^2 + 2(E1' E2 - p1.p2). No framework: the notes page loads it through MyST's widget
// interface (render({el})), a slide uses the tag itself. The masses are written by checks/num_9_lhcb.py from the PDG file.
const MASS = /*MASSES*/{"B0": 5279.72, "K+": 493.67699999999996, "pi+": 139.57038999999997, "p+": 938.2720894299999}/*END*/;
export const N = 20000, P = 100000, RES = 0.005, LO = 4900, HI = 5700, BW = 5;
const PRESETS = [['π mass', 'pi+'], ['K mass (true)', 'K+'], ['p mass', 'p+']];

// mulberry32: a small generator with a fixed seed, so that every reader sees the same decays
const gen = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** N decays of a B0 of momentum P along z, isotropic in its rest frame. Returns laboratory momenta of the kaon (kx, kz)
 *  and the pion (px, pz), without and with a relative momentum error RES on each track (the decay plane is x-z). */
export function events(seed = 9) {
  const r = gen(seed), M = MASS.B0, mK = MASS['K+'], mpi = MASS['pi+'];
  const q = Math.sqrt((M * M - (mK + mpi) ** 2) * (M * M - (mK - mpi) ** 2)) / (2 * M), EK = Math.hypot(q, mK), Ep = Math.hypot(q, mpi);
  const E = Math.hypot(P, M), g = E / M, bg = P / M, gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const ev = { true: [], smeared: [] };
  for (let i = 0; i < N; i++) {
    const c = 2 * r() - 1, s = Math.sqrt(1 - c * c);
    const k = [q * s, g * q * c + bg * EK], p = [-q * s, -g * q * c + bg * Ep], fk = 1 + RES * gauss(), fp = 1 + RES * gauss();
    ev.true.push([k[0], k[1], p[0], p[1]]); ev.smeared.push([fk * k[0], fk * k[1], fp * p[0], fp * p[1]]);
  }
  return ev;
}
/** invariant mass of the pair with the mass m1 given to the kaon's track and the pion mass to the other */
export const pairMass = ([kx, kz, px, pz], m1) => {
  const m2 = MASS['pi+'], E1 = Math.sqrt(kx * kx + kz * kz + m1 * m1), E2 = Math.sqrt(px * px + pz * pz + m2 * m2);
  return Math.sqrt(m1 * m1 + m2 * m2 + 2 * (E1 * E2 - kx * px - kz * pz));
};
const quant = (a, f) => a[Math.min(a.length - 1, Math.floor(f * a.length))];
let EV = null;

const CSS = `
:host{display:block;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.row{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px;align-items:center}
button{font:inherit;color:var(--fg);background:none;border:1px solid var(--hair);padding:5px 9px;cursor:pointer;min-height:34px}
button[aria-pressed=true]{border-color:var(--acc);color:var(--acc)}
label.m{display:grid;grid-template-columns:2.2em 1fr 8.2em;gap:10px;align-items:center;min-height:32px}
label.m output{text-align:right;font-variant-numeric:tabular-nums} input[type=range]{width:100%;accent-color:var(--acc)}
label.r{display:flex;gap:8px;align-items:center;min-height:32px} input[type=checkbox]{accent-color:var(--acc);width:18px;height:18px}
i{font-family:serif} svg{width:100%;height:auto;display:block;overflow:visible;margin-top:6px} text{fill:var(--fg);font-size:12px} .d{fill:var(--dim)}
.out{display:flex;flex-wrap:wrap;gap:4px 22px;margin-top:8px;font-variant-numeric:tabular-nums} .out b{color:var(--acc);font-weight:600}
/* <wrong-mass slide>: for a lecture room. Three hypotheses, the slider, the histogram, one number; no text under 16 px at 980 px width. */
:host([slide]){font-size:23px} :host([slide]) .row{gap:12px;margin-bottom:8px} :host([slide]) button{padding:6px 16px}
:host([slide]) label.m{grid-template-columns:2em 1fr 8.6em;min-height:38px} :host([slide]) label.r,:host([slide]) .out span{display:none}
:host([slide]) text{font-size:8.5px} :host([slide]) .out{justify-content:center;margin-top:0;font-size:28px}`;
const f = (x, n = 1) => { const s = x.toFixed(n).replace('-', '\u2212'); return s; };

class WrongMass extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    EV ??= events();
    const r = this.attachShadow({ mode: 'open' }), big = this.hasAttribute('slide');
    r.innerHTML = `<style>${CSS}</style><div class="row" role="group" aria-label="Mass given to the kaon's track"></div>
      <label class="m"><i>m₁′</i><input type="range" min="0" max="1000" step="1" aria-label="Mass given to the kaon's track"><output></output></label>
      <label class="r"><input type="checkbox" checked> momentum resolution ${f(100 * RES)} per cent</label>
      <svg viewBox="${big ? '0 4 340 112' : '0 0 340 205'}" role="img" aria-label="Histogram of the computed pair mass"></svg><div class="out" aria-live="polite"></div>`;
    const row = r.querySelector('.row');
    PRESETS.forEach(([t, k], n) => {
      const el = document.createElement('button'); el.textContent = t; el.dataset.n = n;
      el.onclick = () => this.set({ m: MASS[k] }); row.append(el);
    });
    r.querySelector('input[type=range]').addEventListener('input', (e) => this.set({ m: +e.target.value }));
    r.querySelector('input[type=checkbox]').addEventListener('change', (e) => this.set({ res: e.target.checked }));
    this.s = { m: MASS['pi+'], res: true };
    const sync = () => this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    this.draw();
  }
  disconnectedCallback() { this.mo?.disconnect(); }
  /** set({m, res}): the mass given to the kaon's track (MeV/c^2) and whether the momenta carry errors */
  set(s) { Object.assign(this.s, s); this.draw(); }
  draw() {
    const { m, res } = this.s, r = this.shadowRoot, big = this.hasAttribute('slide'), M = MASS.B0, ev = res ? EV.smeared : EV.true;
    r.querySelectorAll('button').forEach((e) => e.setAttribute('aria-pressed', String(Math.abs(MASS[PRESETS[+e.dataset.n][1]] - m) < 1e-6)));
    const sl = r.querySelector('input[type=range]'); sl.value = m; sl.nextElementSibling.textContent = `${f(m)} MeV/c²`;
    r.querySelector('input[type=checkbox]').checked = res;
    const nb = (HI - LO) / BW, hist = (mm) => { const h = new Array(nb).fill(0), v = []; for (const e of ev) { const x = pairMass(e, mm); v.push(x); const k = Math.floor((x - LO) / BW); if (k >= 0 && k < nb) h[k]++; } return [h, v.sort((a, b) => a - b)]; };
    const [h, v] = hist(m), [h0] = hist(MASS['K+']);
    const X0 = 46, W = 284, Y0 = big ? 88 : 160, H = big ? 80 : 145, top = 1.2 * Math.max(...h, ...(res ? h0 : [])), x = (u) => X0 + W * (u - LO) / (HI - LO), y = (c) => Y0 - H * c / top;   // 1.2: the labels along the top of the frame stand above the highest bin
    const path = (hh) => { let d = `M${x(LO)} ${Y0}`; hh.forEach((c, k) => { d += `V${y(Math.min(c, top)).toFixed(1)}H${x(LO + (k + 1) * BW).toFixed(1)}`; }); return d + `V${Y0}`; };
    let t = '';
    for (let u = LO; u <= HI + 1e-9; u += 100) t += `<path d="M${x(u)} ${Y0}v-4" stroke="var(--fg)"/><text class="d" x="${x(u)}" y="${Y0 + (big ? 11 : 14)}" text-anchor="middle">${(u / 1000).toFixed(1)}</text>`;
    const step = [100, 200, 500, 1000, 2000, 5000, 10000].find((q) => top / q <= 5);
    for (let c = 0; c <= top; c += step) t += `<path d="M${X0} ${y(c)}h4" stroke="var(--fg)"/><text class="d" x="${X0 - 5}" y="${y(c) + 4}" text-anchor="end">${c}</text>`;
    r.querySelector('svg').innerHTML = `<rect x="${X0}" y="${Y0 - H}" width="${W}" height="${H}" fill="none" stroke="var(--fg)" stroke-width=".8"/>${t}
      <path d="${path(h0)}" fill="none" stroke="var(--dim)" stroke-width="1" stroke-dasharray="3 3"/>
      <path d="${path(h)}" fill="var(--acc)" fill-opacity=".3" stroke="var(--acc)" stroke-width="1.4"/>
      <path d="M${x(M)} ${Y0}V${Y0 - H}" stroke="var(--c2)" stroke-width="1.4"/><text x="${x(M) + 5}" y="${Y0 - H + (big ? 10 : 13)}" style="fill:var(--c2)">B⁰ mass</text>
      <text class="d" x="${X0 + W - 5}" y="${Y0 - H + (big ? 10 : 13)}" text-anchor="end">computed</text>
      <path d="M${X0 + 6} ${Y0 - H + (big ? 7 : 9)}h14" stroke="var(--dim)" stroke-width="1" stroke-dasharray="3 3"/><text class="d" x="${X0 + 24}" y="${Y0 - H + (big ? 10 : 13)}">K mass</text>
      <text x="${X0 + W}" y="${Y0 + (big ? 22 : 30)}" text-anchor="end">m(K⁺π⁻) with m₁′ for the kaon (GeV/c²)</text>
      ${big ? '' : `<text x="${X0 - 40}" y="${Y0 - H - 8}">decays per ${BW} MeV/c²</text>`}`;
    const med = quant(v, 0.5) - M;
    r.querySelector('.out').innerHTML = `<b>median m′ − M<sub>B</sub> = ${f(med, 0)} MeV/c²</b><span>middle 68 per cent: ${f(quant(v, 0.16) - M, 0)} to ${f(quant(v, 0.84) - M, 0)} MeV/c²</span><span>${N.toLocaleString('en').replace(/,/g, '\u2009')} decays, B⁰ at ${P / 1000} GeV/c</span>`;
  }
}
if (globalThis.customElements && !customElements.get('wrong-mass')) customElements.define('wrong-mass', WrongMass);
export default { render({ el }) { el.append(document.createElement('wrong-mass')); } };
