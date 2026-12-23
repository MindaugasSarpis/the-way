// One point of the Dalitz plot and the decay it stands for: the custom element <dalitz-point>. No framework: the notes
// page loads it through MyST's widget interface (render({el})), a slide uses the tag itself (<dalitz-point slide>).
// Optional attributes: preset="0…2", dark, slide.
//
// Conventions of topic A1 (the same as dalitz-plot.mjs): daughters 1, 2, 3; m_ij² = (p_i + p_j)²; x = m12², y = m23² in
// GeV²/c⁴; m12² + m23² + m13² = M² + m1² + m2² + m3². A point is reachable if m12² lies in [(m1+m2)², (M−m3)²] and m23²
// between the edges (E2* + E3*)² − (p2* ± p3*)², E2* = (m12² − m1² + m2²)/(2 m12), E3* = (M² − m12² − m3²)/(2 m12).
// The three momenta lie in one plane (they sum to zero); particle 3 is put along −x and particle 1 above the x axis.
// θ12 is the angle between particle 1 and the flight direction of the pair (12) in the parent frame (+x here),
// measured in the 12 rest frame; it equals the angle between 2 and 3 there:
//   cos θ12 = (m2² + m3² + 2 E2* E3* − m23²) / (2 p2* p3*), +1 on the lower edge in m23², −1 on the upper edge.
// Masses in MeV from the PDG file, filled between the marks by a script.
const MASS = /*MASSES*/{"D(s)+": 1968.3500000000001, "K+": 493.67699999999996, "pi+": 139.57038999999997, "D0": 1864.8400000000001, "K(S)0": 497.61100000000005, "B+": 5279.410000000001, "phi(1020)0": 1019.46, "K*(892)0": 895.5600000000001, "K*(892)+": 891.88, "rho(770)0": 775.26}/*END*/;
export const PRESETS = [
  { t: 'D⁺ₛ → K⁺K⁻π⁺', P: 'D(s)+', d: ['K+', 'K+', 'pi+'], n: ['K⁺', 'K⁻', 'π⁺'], par: 'D⁺ₛ', pairs: { 12: 'K⁺K⁻', 23: 'K⁻π⁺', 13: 'K⁺π⁺' } },
  { t: 'D⁰ → K⁰ₛπ⁺π⁻', P: 'D0', d: ['pi+', 'K(S)0', 'pi+'], n: ['π⁺', 'K⁰ₛ', 'π⁻'], par: 'D⁰', pairs: { 12: 'K⁰ₛπ⁺', 23: 'K⁰ₛπ⁻', 13: 'π⁺π⁻' } },
  { t: 'B⁺ → K⁺π⁺π⁻', P: 'B+', d: ['K+', 'pi+', 'pi+'], n: ['K⁺', 'π⁻', 'π⁺'], par: 'B⁺', pairs: { 12: 'K⁺π⁻', 23: 'π⁺π⁻', 13: 'K⁺π⁺' } }];

// ---- physics: pure functions, GeV units, exported for checks/interactive_check.mjs ----
const sq = (x) => x * x;
export const pstar = (M, a, b) => Math.sqrt(Math.max(0, (M * M - (a + b) ** 2) * (M * M - (a - b) ** 2))) / (2 * M);
/** m23² range [min, max] at fixed m12². */
export function limits(M, m, s12) {
  const [m1, m2, m3] = m, r = Math.sqrt(s12), E2 = (s12 - m1 * m1 + m2 * m2) / (2 * r), E3 = (M * M - s12 - m3 * m3) / (2 * r);
  const p2 = Math.sqrt(Math.max(0, E2 * E2 - m2 * m2)), p3 = Math.sqrt(Math.max(0, E3 * E3 - m3 * m3));
  return [sq(E2 + E3) - sq(p2 + p3), sq(E2 + E3) - sq(p2 - p3)];
}
export function inside(M, m, s12, s23) {
  if (!(s12 >= sq(m[0] + m[1]) && s12 <= sq(M - m[2]))) return false;
  const [lo, hi] = limits(M, m, s12); return s23 >= lo && s23 <= hi;
}
export const s13of = (M, m, s12, s23) => M * M + m[0] * m[0] + m[1] * m[1] + m[2] * m[2] - s12 - s23;
/** cos θ12 from the formula above (NaN where p2* or p3* is zero). */
export function cos12(M, m, s12, s23) {
  const [m1, m2, m3] = m, r = Math.sqrt(s12), E2 = (s12 - m1 * m1 + m2 * m2) / (2 * r), E3 = (M * M - s12 - m3 * m3) / (2 * r);
  return (m2 * m2 + m3 * m3 + 2 * E2 * E3 - s23) / (2 * Math.sqrt(Math.max(0, E2 * E2 - m2 * m2)) * Math.sqrt(Math.max(0, E3 * E3 - m3 * m3)));
}
/** Four-momenta [E, px, py] (pz = 0) of particles 1, 2, 3 in the parent rest frame: 3 along −x, 1 with py ≥ 0. */
export function momenta(M, m, s12, s23) {
  const [m1, m2, m3] = m, s13 = s13of(M, m, s12, s23);
  const E1 = (M * M + m1 * m1 - s23) / (2 * M), E2 = (M * M + m2 * m2 - s13) / (2 * M), E3 = (M * M + m3 * m3 - s12) / (2 * M);
  const q1 = Math.sqrt(Math.max(0, E1 * E1 - m1 * m1)), q3 = Math.sqrt(Math.max(0, E3 * E3 - m3 * m3));
  const d13 = (m1 * m1 + m3 * m3 + 2 * E1 * E3 - s13) / 2; // the scalar product of the momenta of 1 and 3, from m13²
  const x1 = q3 > 0 ? -d13 / q3 : q1, y1 = Math.sqrt(Math.max(0, q1 * q1 - x1 * x1));
  return [[E1, x1, y1], [E2, q3 - x1, -y1], [E3, -q3, 0]];
}
/** The same three four-momenta in the rest frame of the pair (12): a boost along +x, the flight direction of the pair. */
export function pairFrame(M, m, s12, s23) {
  const P = momenta(M, m, s12, s23), E12 = P[0][0] + P[1][0], b = (P[0][1] + P[1][1]) / E12, g = 1 / Math.sqrt(1 - b * b);
  return P.map(([E, x, y]) => [g * (E - b * x), g * (x - b * E), y]);
}
export const mass2 = (...v) => { const s = v.reduce((a, p) => a.map((c, q) => c + p[q]), [0, 0, 0]); return s[0] * s[0] - s[1] * s[1] - s[2] * s[2]; };

// ---- the element ----
const CSS = `
:host{display:block;container-type:inline-size;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.row{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
button{font:inherit;color:var(--fg);background:none;border:1px solid var(--hair);padding:5px 9px;cursor:pointer;min-height:34px}
button[aria-pressed=true]{border-color:var(--acc);color:var(--acc)} button:focus-visible,input:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.pt:focus{outline:none} .pt:focus-visible .fr{stroke:var(--fg);stroke-width:1.5}
i{font-family:serif} .who{color:var(--dim);margin:0 0 8px}
.grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:'pre pre' 'who who' 'plot fr' 'in in' 'out out';gap:0 20px;align-items:start}
.presets{grid-area:pre} .who{grid-area:who} .plot{grid-area:plot} .frames{grid-area:fr} .inputs{grid-area:in} .out{grid-area:out}
@container (max-width:600px){.grid{grid-template-columns:1fr;grid-template-areas:'pre' 'who' 'plot' 'fr' 'in' 'out'}}
svg{width:100%;height:auto;display:block;overflow:visible} text{fill:var(--fg);font-size:11.5px} .d{fill:var(--dim)} .plot{touch-action:none;cursor:crosshair}
.inputs{display:flex;flex-wrap:wrap;gap:6px 18px;margin:6px 0 0} .inputs input{font:inherit;color:var(--fg);background:none;border:1px solid var(--hair);width:6.5em;padding:3px 6px;margin-left:6px}
.out{display:flex;flex-wrap:wrap;gap:4px 22px;margin-top:8px;font-variant-numeric:tabular-nums} .out b{color:var(--acc);font-weight:600} .no{color:var(--c2)} :host(:not([slide])) .out .s{display:none} /* the two number fields already show them */
/* <dalitz-point slide>: for a lecture room, 868 px of a 980 px canvas wide and about 340 px high. The plot on the left;
   three decays, the two frames side by side (names without numbers) and the main numbers on the right; no number
   fields; no text under 16 px. */
:host([slide]){font-size:20px} :host([slide]) .grid{grid-template-columns:330px 1fr;grid-template-areas:'plot pre' 'plot fr' 'plot out';gap:0 28px}
:host([slide]) .who,:host([slide]) .inputs,:host([slide]) .out .x{display:none} :host([slide]) .frames{display:grid;grid-template-columns:1fr 1fr;gap:12px}
:host([slide]) button{padding:3px 10px;min-height:38px;font-size:18px} :host([slide]) text{font-size:18px} :host([slide]) .out{font-size:22px;gap:2px 26px;margin-top:4px}`;
const f = (x, n = 3) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('-', '−');
const nice = (span) => { const e = 10 ** Math.floor(Math.log10(span / 5)); return [1, 2, 2.5, 5, 10].map((q) => q * e).find((q) => span / q <= 6); };
const arrowHead = (x, y, ux, uy, c, s = 8) => `<path d="M${x + ux * 2} ${y + uy * 2}L${x - ux * s - uy * s * 0.45} ${y - uy * s + ux * s * 0.45}L${x - ux * s + uy * s * 0.45} ${y - uy * s - ux * s * 0.45}Z" fill="${c}"/>`;
class DalitzPoint extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const big = this.hasAttribute('slide'), r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${CSS}</style><div class="grid"><div class="row presets" role="group" aria-label="Decays"></div><p class="who"></p>
      <svg class="plot"></svg><div class="frames"><svg class="par" role="img"></svg><svg class="pf" role="img"></svg></div>
      <div class="inputs"><label><span class="lx"></span><input type="number" data-k="0" step="0.001"></label><label><span class="ly"></span><input type="number" data-k="1" step="0.001"></label></div>
      <div class="out" aria-live="polite"></div></div>`;
    const row = r.querySelector('.presets');
    PRESETS.forEach((p, n) => { const el = document.createElement('button'); el.textContent = p.t; el.dataset.n = n; el.onclick = () => this.load(n); row.append(el); });
    r.querySelectorAll('.inputs input').forEach((i) => i.addEventListener('change', () => { if (i.value !== '' && isFinite(+i.value)) { this.pt[+i.dataset.k] = +i.value; this.draw(); } }));
    const svg = r.querySelector('.plot'), at = (e) => {
      const g = this.geo, P = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), cl = (v, a, b) => Math.min(Math.max(v, a), b);
      this.pt = [g.lo[0] + cl((P.x - g.X0) / g.W, 0, 1) * (g.hi[0] - g.lo[0]), g.lo[1] + cl((g.Y0 + g.H - P.y) / g.H, 0, 1) * (g.hi[1] - g.lo[1])]; this.draw();
    };
    svg.addEventListener('pointerdown', (e) => { if (!this.geo) return; this.drag = true; svg.setPointerCapture(e.pointerId); at(e); r.querySelector('.pt')?.focus(); });
    svg.addEventListener('pointermove', (e) => this.drag && at(e));
    svg.addEventListener('pointerup', () => (this.drag = false));
    svg.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, -1], ArrowUp: [0, 1] }[e.key]; if (!d || !this.geo) return;
      e.preventDefault(); const g = this.geo, st = e.shiftKey ? 0.002 : 0.01;
      this.pt = this.pt.map((v, q) => Math.min(Math.max(v + d[q] * st * (g.hi[q] - g.lo[q]), g.lo[q]), g.hi[q])); this.draw(); r.querySelector('.pt')?.focus();
    });
    const n0 = Math.min(Math.max(+(this.getAttribute('preset') ?? 0) || 0, 0), 2); this.load(n0);
    const sync = () => this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  disconnectedCallback() { this.mo?.disconnect(); }
  load(n) {
    const p = PRESETS[n], G = (k) => MASS[k] / 1000; this.n = n; this.p = p; this.M = G(p.P); this.m = p.d.map(G);
    const { M, m } = this, a = sq(m[0] + m[1]), b = sq(M - m[2]), s = a + 0.35 * (b - a), [lo, hi] = limits(M, m, s);
    this.pt = [s, lo + 0.3 * (hi - lo)];
    const pm = Math.max(...[0, 1, 2].map((q) => pstar(M, m[q], m[(q + 1) % 3] + m[(q + 2) % 3]))), pb = pstar(M - m[2], m[0], m[1]);
    this.scale = Math.max(pm, pb); this.draw();
  }
  lab(pair) { return `m²(${this.p.pairs[pair]})`; }
  draw() {
    const r = this.shadowRoot, { M, m, p } = this, big = this.hasAttribute('slide'), [x, y] = this.pt, ok = inside(M, m, x, y), svg = r.querySelector('.plot');
    r.querySelectorAll('.presets button').forEach((e) => e.setAttribute('aria-pressed', String(+e.dataset.n === this.n)));
    r.querySelector('.who').textContent = `Particles: 1 = ${p.n[0]}, 2 = ${p.n[1]}, 3 = ${p.n[2]}.`;
    r.querySelector('.lx').textContent = this.lab('12'); r.querySelector('.ly').textContent = this.lab('23');
    r.querySelectorAll('.inputs input').forEach((i) => { if (r.activeElement !== i) i.value = this.pt[+i.dataset.k].toFixed(4); i.setAttribute('aria-label', `${this.lab(i.dataset.k === '0' ? '12' : '23')} in GeV²/c⁴`); });
    // ---- the plot ----
    const X0 = big ? 64 : 58, W = 280, H = 280, Y0 = 10, VW = big ? 356 : 352, VH = big ? 344 : 340;
    svg.setAttribute('viewBox', `0 0 ${VW} ${VH}`);
    const ext = [[sq(m[0] + m[1]), sq(M - m[2])], [sq(m[1] + m[2]), sq(M - m[0])]], lo = [], hi = [];
    ext.forEach(([a, b], q) => { const sp = b - a; lo[q] = a < 0.25 * sp ? 0 : a - 0.05 * sp; hi[q] = b + 0.05 * sp; });
    const X = (v) => X0 + W * (v - lo[0]) / (hi[0] - lo[0]), Y = (v) => Y0 + H - H * (v - lo[1]) / (hi[1] - lo[1]);
    this.geo = { X0, Y0, W, H, lo, hi };
    let lowE = '', upE = ''; const [a, b] = ext[0];
    for (let q = 0; q <= 300; q++) { const s = a + (b - a) * (1 - Math.cos(Math.PI * q / 300)) / 2, [l, h] = limits(M, m, s); lowE += `${q ? 'L' : 'M'}${X(s).toFixed(2)} ${Y(l).toFixed(2)}`; upE = `L${X(s).toFixed(2)} ${Y(h).toFixed(2)}` + upE; }
    let t = ''; const sx = nice(hi[0] - lo[0]), sy = nice(hi[1] - lo[1]), dec = (st) => (st >= 1 ? 0 : st >= 0.1 ? 1 : 2), tl = big ? 7 : 5;
    for (let v = Math.ceil(lo[0] / sx) * sx; v <= hi[0] + 1e-9; v += sx) t += `<path d="M${X(v)} ${Y0 + H}v-${tl}" stroke="var(--fg)"/><text class="d" x="${X(v)}" y="${Y0 + H + (big ? 21 : 16)}" text-anchor="middle">${f(v, dec(sx))}</text>`;
    for (let v = Math.ceil(lo[1] / sy) * sy; v <= hi[1] + 1e-9; v += sy) t += `<path d="M${X0} ${Y(v)}h${tl}" stroke="var(--fg)"/><text class="d" x="${X0 - 6}" y="${Y(v) + 4}" text-anchor="end">${f(v, dec(sy))}</text>`;
    let slice = '';
    if (x > a && x < b) { // the line of fixed m12² through the point, drawn as a scale of cos θ12: +1 at its lower end, −1 at its upper end, equal steps
      const [l, h] = limits(M, m, x), fs = big ? 18 : 11.5, dx = 24 / W * (hi[0] - lo[0]), px = X(x), len = Y(l) - Y(h), off = (big ? 9 : 7) + 4;
      // each end label goes on the side where the edge leaves room: right of the line if the edge moves away from it there
      const lab = (e, q, yy, txt) => { const xr = Math.min(x + dx, b), er = limits(M, m, xr)[q], right = q ? er >= e : er <= e;
        return `<text class="d" x="${px + (right ? off : -off)}" y="${yy}" text-anchor="${right ? 'start' : 'end'}" style="font-size:${fs}px">${txt}</text>`; };
      let tk = ''; for (const c of [1, 0.5, 0, -0.5, -1]) { const w = c % 1 ? 2.5 : 4.5; tk += `M${px - w} ${Y(l + (h - l) * (1 - c) / 2)}h${2 * w}`; }
      // the name of the scale at its middle, on the side with more room inside the boundary (left out where the line is short)
      let mid = '';
      if (len > 5.5 * fs) {
        const ym = (l + h) / 2; let x0 = x, x1 = x;
        for (let q = 0; q <= 160; q++) { const s = a + (b - a) * q / 160, [l2, h2] = limits(M, m, s); if (ym >= l2 && ym <= h2) { x0 = Math.min(x0, s); x1 = Math.max(x1, s); } }
        const rr = X(x1) - px, rl = px - X(x0), right = rr >= rl, room = Math.max(rr, rl) - off - 6, txt = room > 6.2 * fs ? 'cos θ₁₂ = 0' : room > 1.2 * fs ? '0' : '';
        if (txt) mid = `<text class="d" x="${px + (right ? off : -off)}" y="${Y(ym) + fs * 0.35}" text-anchor="${right ? 'start' : 'end'}" style="font-size:${fs}px">${txt}</text>`;
        if (txt !== 'cos θ₁₂ = 0') { // no room for the name at the middle: it goes above the upper end, outside the boundary, on the side where the edge falls away
          const tw = 3.7 * fs, fall = limits(M, m, Math.min(x + dx, b))[1] <= h, yt = Y(h) - off - 2, fitR = px - 4 + tw < X0 + W - 2, fitL = px + 4 - tw > X0 + 2;
          if (yt - fs > Y0 + 2 && (fall ? fitR : fitL)) mid += `<text class="d" x="${px + (fall ? -4 : 4)}" y="${yt}" text-anchor="${fall ? 'start' : 'end'}" style="font-size:${fs}px">cos θ₁₂</text>`;
        }
      }
      slice = `<path d="M${px} ${Y(l)}V${Y(h)}${tk}" fill="none" stroke="var(--acc)" stroke-opacity=".7"/>
        ${len > 2.6 * fs ? lab(l, 0, Y(l) - 5, '+1') + lab(h, 1, Y(h) + fs + 1, '−1') : ''}${mid}`; }
    const vt = `${this.lab('12')} = ${f(x)}, ${this.lab('23')} = ${f(y)} GeV²/c⁴${ok ? '' : ', not reachable'}`;
    svg.innerHTML = `<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" fill="none" stroke="var(--fg)" stroke-width=".8"/>${t}
      <path d="${lowE}${upE}Z" fill="var(--acc)" fill-opacity=".07" stroke="var(--fg)" stroke-width="1.3"/>${slice}
      <text x="${X0 + W}" y="${Y0 + H + (big ? 46 : 36)}" text-anchor="end">${this.lab('12')} (GeV²/c⁴)</text>
      <text transform="translate(${big ? 14 : 13} ${Y0 + H / 2}) rotate(-90)" text-anchor="middle">${this.lab('23')} (GeV²/c⁴)</text>
      <g class="pt" tabindex="0" role="slider" aria-label="Point of the Dalitz plot; arrow keys move it" aria-valuetext="${vt}">
        <circle class="fr" cx="${X(x)}" cy="${Y(y)}" r="${big ? 14 : 11}" fill="none" stroke="none"/><circle class="ring" cx="${X(x)}" cy="${Y(y)}" r="${big ? 9 : 7}" fill="${ok ? 'var(--acc)' : 'none'}" stroke="${ok ? 'var(--acc)' : 'var(--c2)'}" stroke-width="1.6"/></g>`;
    // ---- the two frames ----
    const par = r.querySelector('.par'), pf = r.querySelector('.pf'), fw = big ? 250 : 300, fh = big ? 214 : 165, R = big ? 68 : 92, cx = fw / 2, cy = big ? 120 : 96, ts = big ? 17 : 11.5;
    [par, pf].forEach((s) => s.setAttribute('viewBox', `0 0 ${fw} ${fh}`));
    const col = ['var(--acc)', 'var(--c2)', 'var(--fg)'], k = R / this.scale, out = r.querySelector('.out');
    if (!ok) {
      par.innerHTML = `<text class="d" x="${cx}" y="${fh / 2}" text-anchor="middle" style="font-size:${ts}px">${big ? `<tspan x="${cx}">No decay: the point is</tspan><tspan x="${cx}" dy="1.3em">outside the boundary.</tspan>` : 'No decay: the point is outside the boundary.'}</text>`; pf.innerHTML = '';
      par.setAttribute('aria-label', 'Not reachable'); pf.setAttribute('aria-label', '');
      out.innerHTML = `<span class="no">${vt}</span>`; return;
    }
    const P = momenta(M, m, x, y), Q = pairFrame(M, m, x, y), c = Math.max(-1, Math.min(1, cos12(M, m, x, y))), th = Math.acos(c);
    // an arrow to scale from (cx, yc); where it is clearly shorter than the ray radius rr a thin line goes on to that radius, so that a short arrow still
    // shows its direction; the name stands beyond the end, kept inside the picture and below its heading
    const vec = (v, q, name, val, yc, rr = 0) => {
      const n = Math.hypot(v[1], v[2]), L = n * k; if (n < 1e-12) return `<circle cx="${cx}" cy="${yc}" r="3" fill="${col[q]}"/>`;
      const ux = v[1] / n, uy = -v[2] / n, ex = cx + ux * L, ey = yc + uy * L, D = Math.max(L, rr) + 12, lx = cx + ux * D, ly = Math.min(Math.max(yc + uy * D + ts * 0.35, 2 * ts + 6), fh - 3);
      return `${rr > L + 10 ? `<path d="M${cx} ${yc}L${cx + ux * rr} ${yc + uy * rr}" stroke="${col[q]}" stroke-opacity=".4"/>` : ''}
        ${L < 9 ? `<path d="M${cx} ${yc}L${ex} ${ey}" stroke="${col[q]}" stroke-width="2.4"/>` : `<path d="M${cx} ${yc}L${ex - ux * 6} ${ey - uy * 6}" stroke="${col[q]}" stroke-width="2.4"/>${arrowHead(ex, ey, ux, uy, col[q])}`}
        <text x="${lx}" y="${ly}" text-anchor="${ux > 0.3 ? 'start' : ux < -0.3 ? 'end' : 'middle'}" style="fill:${col[q]};font-size:${ts}px">${name}${val ? ' ' + val : ''}</text>`;
    };
    par.setAttribute('aria-label', `Momenta in the rest frame of the ${p.par}: ${p.n.map((nm, q) => `${nm} ${f(Math.hypot(P[q][1], P[q][2]))} GeV/c`).join(', ')}`);
    par.innerHTML = `<text class="d" x="0" y="${ts}" style="font-size:${ts}px">Rest frame of the ${p.par}${big ? '' : ' (GeV/c)'}</text>
      ${P.map((v, q) => vec(v, q, p.n[q], big ? '' : f(Math.hypot(v[1], v[2])), cy)).join('')}<circle cx="${cx}" cy="${cy}" r="3" fill="var(--fg)"/>`;
    const ps = Math.hypot(Q[0][1], Q[0][2]), u1 = [Q[0][1] / ps, -Q[0][2] / ps], ar = big ? 34 : 30, xr = big ? 120 : 140, x3 = big ? 104 : 128, rr = big ? 62 : 60, yp = big ? cy : 92;
    // the words for the dashed line go below it, or above it when particle 2 points that way (θ12 beyond about 125°)
    const fy = c > -0.57 ? yp + ts + 6 : yp - 9 - (big ? ts * 1.2 : 0), fl = big ? `<tspan x="${cx + xr}">flight of</tspan><tspan x="${cx + xr}" dy="1.2em">${p.pairs[12]}</tspan>` : `flight of ${p.pairs[12]}`;
    const ta = th < 0.6 ? [th + 0.5, ar + 14] : [th / 2, ar + 6];   // where the angle is named: inside its wedge, or above the ray of particle 1 when the wedge is narrow
    pf.setAttribute('aria-label', `Rest frame of ${p.pairs[12]}: ${p.n[0]} and ${p.n[1]} back to back with ${f(ps)} GeV/c; θ12 = ${f(th * 180 / Math.PI, 1)} degrees`);
    pf.innerHTML = `<text class="d" x="0" y="${ts}" style="font-size:${ts}px">Rest frame of ${p.pairs[12]}</text>
      <path d="M${cx} ${yp}H${cx + xr}" stroke="var(--dim)" stroke-dasharray="4 3"/><text class="d" x="${cx + xr}" y="${fy}" text-anchor="end" style="font-size:${ts}px">${fl}</text>
      <path d="M${cx - 30} ${yp}H${cx - x3}" stroke="var(--fg)" stroke-width="1.2"/>${arrowHead(cx - x3 - 6, yp, -1, 0, 'var(--fg)', 7)}<text x="${cx - x3 - 8}" y="${yp + ts + 6}" style="font-size:${ts}px">${p.n[2]}</text>
      <path d="M${cx + ar} ${yp}A${ar} ${ar} 0 0 ${u1[1] < 0 ? 0 : 1} ${cx + ar * u1[0]} ${yp + ar * u1[1]}" fill="none" stroke="var(--fg)" stroke-width="1"/>
      <text x="${cx + ta[1] * Math.cos(ta[0])}" y="${yp - ta[1] * Math.sin(ta[0]) + ts * 0.35}" style="font-size:${ts}px">θ₁₂</text>
      ${vec(Q[0], 0, p.n[0], '', yp, rr)}${vec(Q[1], 1, p.n[1], '', yp, rr)}<circle cx="${cx}" cy="${yp}" r="3" fill="var(--fg)"/>`;
    out.innerHTML = `<span class="s">${this.lab('12')} = ${f(x, 4)}</span><span class="s">${this.lab('23')} = ${f(y, 4)}</span><span class="x">${this.lab('13')} = ${f(s13of(M, m, x, y), 4)} GeV²/c⁴</span>
      <b>cos θ₁₂ = ${f(c)}</b><span class="x">θ₁₂ = ${f(th * 180 / Math.PI, 1)}°</span><span class="x">p* = ${f(ps)} GeV/c in the ${p.pairs[12]} frame</span>`;
  }
}
if (globalThis.customElements && !customElements.get('dalitz-point')) customElements.define('dalitz-point', DalitzPoint);
export default { render({ el }) { el.append(document.createElement('dalitz-point')); } };
