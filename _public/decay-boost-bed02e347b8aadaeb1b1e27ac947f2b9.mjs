// A two-body decay seen from the laboratory: the custom element <decay-boost>. No framework: the notes page loads it
// through MyST's widget interface (render({el})), a slide uses the tag itself. The physics is equations
// eq-P2-decay-lab, eq-P2-energy-flat and eq-P2-max-angle of section 4 of the notes.
const MASS = /*MASSES*/{"D*(2010)+": 2010.2699999999998, "D0": 1864.8400000000001, "pi+": 139.57038999999997, "K(S)0": 497.61100000000005, "B0": 5279.72, "K+": 493.67699999999996, "pi0": 134.9768, "gamma": 0.0}/*END*/;   // filled by checks/fill_masses.py from the PDG file
const PRESETS = [   // label, parent, daughter 1, daughter 2, names of the daughters
  ['D*⁺ → D⁰π⁺', 'D*(2010)+', 'D0', 'pi+', 'D⁰', 'π⁺'], ['K⁰ₛ → π⁺π⁻', 'K(S)0', 'pi+', 'pi+', 'π⁺', 'π⁻'],
  ['B⁰ → K⁺π⁻', 'B0', 'K+', 'pi+', 'K⁺', 'π⁻'], ['π⁰ → γγ', 'pi0', 'gamma', 'gamma', 'γ', 'γ']];
export const pstar = (M, a, b) => Math.sqrt(Math.max(0, (M * M - (a + b) ** 2) * (M * M - (a - b) ** 2))) / (2 * M);

// The parent (mass M, momentum P along z) decays with daughter 1 at the angle th to z in its rest frame and daughter 2
// opposite. For each daughter: E, pz, px in the laboratory (eq-P2-decay-lab), beta* in the parent's frame, the centre of
// its ellipse, the largest angle (eq-P2-max-angle) and the point where the line at that angle touches the ellipse.
export function decay(M, m1, m2, P, th) {
  const p = pstar(M, m1, m2), bg = P / M, g = Math.hypot(1, bg), b = bg / g, c = Math.cos(th), s = Math.sin(th);
  const one = (m, Es, k) => {
    const pz = g * (k * p * c + b * Es), px = k * p * s, bs = p / Es, on = b > bs;
    return { m, Es, bs, E: g * (Es + k * b * p * c), pz, px, p: Math.hypot(pz, px), th: Math.atan2(Math.abs(px), pz), centre: g * b * Es,
      thmax: on ? Math.asin(Math.min(1, p / (m * bg))) : null, touch: on ? [g * (b * Es - p * bs / b), p * Math.sqrt(1 - (bs / b) ** 2)] : null };
  };
  const E1 = (M * M + m1 * m1 - m2 * m2) / (2 * M);
  return { p, bg, g, b, d: [one(m1, E1, 1), one(m2, M - E1, -1)] };
}

// Ranges of the laboratory panel for a plot area of w x h px: pz from lo to hi, px from -ym to ym. Equal scales while
// they fit; once the ellipses are long (large gamma) the px axis is stretched by k = sy/sx.
export function frame(r, w, h) {
  const a = r.g * r.p, c = r.d.map((d) => d.centre);
  let lo = Math.min(0, ...c.map((x) => x - a)), hi = Math.max(0, ...c.map((x) => x + a)); const pad = 0.05 * (hi - lo); lo -= pad; hi += pad;
  const ym = 1.15 * r.p, sy = h / (2 * ym); let sx = w / (hi - lo);
  if (sx > sy) { const mid = (lo + hi) / 2; sx = sy; lo = mid - w / sx / 2; hi = mid + w / sx / 2; }
  return { lo, hi, ym, sx, sy, k: sy / sx };
}
// Round tick values between lo and hi, at most n of them.
const ticks = (lo, hi, n) => {
  const e = 10 ** Math.floor(Math.log10((hi - lo) / n)), step = [1, 2, 5, 10, 20].map((q) => q * e).find((q) => (hi - lo) / q <= n), out = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) out.push(Math.abs(v) < 1e-9 * step ? 0 : v);
  return { step, out };
};
const num = (x, n) => { const [w, d] = x.toFixed(n).split('.'), a = w.replace('-', ''); return (w[0] === '-' && +x.toFixed(n) !== 0 ? '−' : '') + (a.length > 4 ? a.replace(/\B(?=(\d{3})+$)/g, '\u2009') : a) + (d ? '.' + d : ''); };
const sig = (x, s = 3) => num(x, Math.max(0, s - 1 - Math.floor(Math.log10(Math.abs(x) || 1))));
const energy = (x, u = '') => x >= 1000 ? `${sig(x / 1000, 4)} GeV${u}` : `${sig(x, 4)} MeV${u}`;
const angle = (t) => t < 0.1 ? `${sig(t * 1000, 3)} mrad` : `${num(t * 180 / Math.PI, 1)}°`;
// The parent's momentum on a scale that is linear near 0 and logarithmic above: P = A (10^(n u) - 1), u in [0, 1].
const A = 10, PMAX = 100000, LN = Math.log10(PMAX / A + 1), toP = (u) => A * (10 ** (LN * u) - 1), toU = (P) => Math.log10(P / A + 1) / LN;

const CSS = `
:host{display:block;container-type:inline-size;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.row{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
button{font:inherit;color:var(--fg);background:none;border:1px solid var(--hair);padding:5px 9px;cursor:pointer;min-height:34px}
button[aria-pressed=true]{border-color:var(--acc);color:var(--acc)}
label{display:grid;grid-template-columns:2.2em 1fr 8.2em;gap:10px;align-items:center;min-height:32px}
label output{text-align:right;font-variant-numeric:tabular-nums} input{width:100%;accent-color:var(--acc)}
i{font-family:serif} .pics{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:14px;margin-top:8px}
@container (max-width:520px){.pics{grid-template-columns:1fr} .rest{max-width:300px;margin:auto} .wide{display:none} table td,table th{padding-left:12px} table :first-child:is(td,th){padding-left:0} td .no{white-space:normal}}
@container (max-width:345px){table{font-size:.9em} table td:not(:first-child),table th:not(:first-child){padding-left:8px}}
.h{color:var(--dim);margin-bottom:2px}
svg{width:100%;height:auto;display:block;overflow:visible} text{fill:var(--fg);font-size:13px} .d{fill:var(--dim)} .a1{fill:var(--acc)} .a2{fill:var(--c2)}
.top{display:flex;flex-wrap:wrap;gap:4px 22px;margin-top:10px;font-variant-numeric:tabular-nums} .top b{color:var(--acc);font-weight:600}
table{border-collapse:collapse;margin-top:6px;font-variant-numeric:tabular-nums}
th{font-weight:400;color:var(--dim);text-align:right;padding:2px 0 2px 22px} th:first-child,td:first-child{text-align:left;padding-left:0}
td{text-align:right;padding:2px 0 2px 22px;border-top:1px solid var(--hair);white-space:nowrap} .n1{color:var(--acc)} .n2{color:var(--c2)} .no{color:var(--dim)}
/* <decay-boost slide>: for a lecture room. Panels side by side, the angles in large type; no text under 16 px at 980 px width. */
:host([slide]){font-size:20px} :host([slide]) .row{gap:10px;margin-bottom:6px} :host([slide]) button{padding:3px 14px;min-height:0}
:host([slide]) label{grid-template-columns:1.6em 1fr 11.6em;min-height:34px} :host([slide]) .pics{margin-top:2px;gap:18px} :host([slide]) .h:not(.sc){display:none}
:host([slide]){position:relative} :host([slide]) .sc{position:absolute;right:0;bottom:0;width:13em;text-align:right;margin:0}   /* beside the table, under the laboratory panel */
:host([slide]) .wide{display:none} :host([slide]) .top{display:none} :host([slide]) .ps{display:none} :host([slide]) table{margin-top:0} :host([slide]) td,:host([slide]) th{padding:0 0 0 26px}`;

class DecayBoost extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' }), big = this.hasAttribute('slide');
    this.H = big ? 126 : 190;   // height of both panels in SVG units
    r.innerHTML = `<style>${CSS}</style><div class="row" role="group" aria-label="Decays"></div>
      <label><i>P</i><input type="range" data-k="P" min="0" max="1" step="any" aria-label="Momentum of the parent in the laboratory"><output></output></label>
      <label><i>θ*</i><input type="range" data-k="t" min="0" max="180" step="1" aria-label="Angle of daughter 1 to the flight direction in the rest frame of the parent"><output></output></label>
      <div class="pics"><div><div class="h"></div><svg class="rest" viewBox="0 0 200 ${this.H}" role="img"></svg></div>
      <div><div class="h">In the laboratory</div><svg class="lab" viewBox="0 0 300 ${this.H}" role="img"></svg><div class="h sc"></div></div></div>
      <div class="out" aria-live="polite"></div>`;
    this.s = { n: 0, P: 30000, t: 60 };
    const row = r.querySelector('.row');
    PRESETS.forEach(([t], n) => {
      const el = document.createElement('button'); el.textContent = t; el.dataset.n = n;
      el.onclick = () => { this.s.n = n; this.draw(); }; row.append(el);
    });
    r.querySelectorAll('input').forEach((i) => i.addEventListener('input', () => { this.s[i.dataset.k] = i.dataset.k === 'P' ? toP(+i.value) : +i.value; this.draw(); }));
    this.draw();
    const sync = () => this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  disconnectedCallback() { this.mo?.disconnect(); }
  // set the state from outside (the still and the check use it): set({ n, P in MeV/c, t in degrees })
  set(s) { Object.assign(this.s, s); this.draw(); }
  draw() {
    const R = this.shadowRoot, big = this.hasAttribute('slide'), H = this.H, { n, P, t } = this.s, [, kP, k1, k2, d1, d2] = PRESETS[n];
    const M = MASS[kP], r = decay(M, MASS[k1], MASS[k2], P, t * Math.PI / 180), names = [d1, d2];
    R.querySelectorAll('button').forEach((e) => e.setAttribute('aria-pressed', String(+e.dataset.n === n)));
    const [iP, iT] = R.querySelectorAll('input'); iP.value = toU(P); iT.value = t;
    iP.nextElementSibling.textContent = (P < 1000 ? `${P < 0.5 ? '0' : sig(P, P < 10 ? 1 : 3)} MeV/c` : `${sig(P / 1000, 3)} GeV/c`) + (big ? `, βγ = ${sig(r.bg, 3)}` : '');
    iT.nextElementSibling.textContent = `${t}°`;
    const head = (x, y, ux, uy, c) => { const L = Math.hypot(ux, uy); if (L < 1e-9) return ''; ux /= L; uy /= L; return `<path d="M${x} ${y}l${(-9 * ux - 4 * uy).toFixed(2)} ${(-9 * uy + 4 * ux).toFixed(2)}l${(8 * uy).toFixed(2)} ${(-8 * ux).toFixed(2)}z" fill="${c}"/>`; };
    const arrow = (x0, y0, x1, y1, c) => { const L = Math.hypot(x1 - x0, y1 - y0); if (L < 1) return ''; const s = Math.max(0, L - 7) / L;
      return `<line x1="${x0}" y1="${y0}" x2="${(x0 + s * (x1 - x0)).toFixed(2)}" y2="${(y0 + s * (y1 - y0)).toFixed(2)}" stroke="${c}" stroke-width="2.2"/>${L > 9 ? head(x1, y1, x1 - x0, y1 - y0, c) : ''}`; };
    const C = ['var(--acc)', 'var(--c2)'];

    // the rest frame of the parent: two arrows of length p*, the circle of all directions, the flight direction
    R.querySelector('.h').textContent = `In the rest frame of the ${PRESETS[n][0].split(' ')[0]}`;
    const cx = 100, cy = big ? H / 2 - 2 : 84, Rr = big ? 46 : 58, th = t * Math.PI / 180, ux = Math.cos(th), uy = -Math.sin(th);
    const lab = (k, x, y) => `<text class="a${k + 1}" x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle">${names[k]}</text>`;
    const arc = th > 0.02 ? `<path d="M${cx + 20} ${cy}A20 20 0 0 0 ${(cx + 20 * ux).toFixed(2)} ${(cy + 20 * uy).toFixed(2)}" fill="none" stroke="var(--dim)"/>` : '';
    const ta = th < 0.7 ? th + 0.32 : th / 2, tr = 31;
    R.querySelector('.rest').innerHTML = `<circle cx="${cx}" cy="${cy}" r="${Rr}" fill="none" stroke="var(--hair)"/>
      <line x1="${cx - Rr - 22}" y1="${cy}" x2="${cx + Rr + 26}" y2="${cy}" stroke="var(--dim)" stroke-dasharray="4 3"/>${head(cx + Rr + 32, cy, 1, 0, 'var(--dim)')}
      <text class="d" x="${cx + Rr + 32}" y="${cy + 20}" text-anchor="end">flight</text>
      ${arc}<text class="d" x="${(cx + tr * Math.cos(ta)).toFixed(1)}" y="${(cy - tr * Math.sin(ta) + 4).toFixed(1)}" text-anchor="middle"><tspan font-style="italic">θ</tspan>*</text>
      ${arrow(cx, cy, cx + Rr * ux, cy + Rr * uy, C[0])}${arrow(cx, cy, cx - Rr * ux, cy - Rr * uy, C[1])}
      ${lab(0, cx + (Rr + 15) * ux, cy + (Rr + 15) * uy)}${lab(1, cx - (Rr + 15) * ux, cy - (Rr + 15) * uy)}<circle cx="${cx}" cy="${cy}" r="3.5" fill="var(--fg)"/>
      <text class="d ps" x="${cx}" y="${H - 4}" text-anchor="middle">both arrows: <tspan font-style="italic">p</tspan>* = ${sig(r.p, 4)} MeV/<tspan font-style="italic">c</tspan></text>`;

    // the laboratory: axes with numbers in both directions, the two ellipses (dashed), the two momenta, the largest angles (dotted)
    const X0 = big ? 58 : 46, X1 = 284, Y0 = big ? 6 : 22, Y1 = H - (big ? 38 : 42), f = frame(r, X1 - X0, Y1 - Y0);
    const X = (v) => X0 + (v - f.lo) * f.sx, Y = (v) => (Y0 + Y1) / 2 - v * f.sy, cut = (x) => +x.toFixed(2);
    const unit = (m) => m >= 2000 ? [1000, 'GeV/'] : [1, 'MeV/'];
    const [qx, ux_] = unit(Math.max(Math.abs(f.lo), Math.abs(f.hi))), [qy, uy_] = unit(f.ym);
    const tx = ticks(f.lo / qx, f.hi / qx, big ? 5 : 6), ty = ticks(-f.ym / qy, f.ym / qy, 5);
    const dec = (s) => Math.max(0, -Math.floor(Math.log10(s) + 1e-9));
    let g = `<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" fill="none" stroke="var(--fg)" stroke-width=".8"/>`;
    for (const v of tx.out) g += `<path d="M${cut(X(v * qx))} ${Y1}v-5" stroke="var(--fg)"/><text class="d tx" data-v="${v * qx}" x="${cut(X(v * qx))}" y="${Y1 + 15}" text-anchor="middle">${num(v, dec(tx.step))}</text>`;
    for (const v of ty.out) g += `<path d="M${X0} ${cut(Y(v * qy))}h5" stroke="var(--fg)"/><text class="d ty" data-v="${v * qy}" x="${X0 - 5}" y="${cut(Y(v * qy)) + 4.5}" text-anchor="end">${num(v, dec(ty.step))}</text>`;
    g += `<line x1="${cut(X(0))}" x2="${cut(X(0))}" y1="${Y0}" y2="${Y1}" stroke="var(--hair)"/><line x1="${X0}" x2="${X1}" y1="${cut(Y(0))}" y2="${cut(Y(0))}" stroke="var(--hair)"/>`;
    g += `<text x="${X1}" y="${Y1 + 33}" text-anchor="end"><tspan font-style="italic">p<tspan font-size="76%" dy="3">z</tspan></tspan><tspan dy="-3"> along the flight (${ux_}</tspan><tspan font-style="italic">c</tspan>)</text>`;
    g += big ? `<text transform="rotate(-90 ${X0 - 44} ${(Y0 + Y1) / 2})" x="${X0 - 44}" y="${(Y0 + Y1) / 2}" text-anchor="middle"><tspan font-style="italic">p<tspan font-size="76%" dy="3">x</tspan></tspan><tspan dy="-3"> (${uy_}</tspan><tspan font-style="italic">c</tspan>)</text>`
      : `<text x="${X0 - 40}" y="${Y0 - 8}"><tspan font-style="italic">p<tspan font-size="76%" dy="3">x</tspan></tspan><tspan dy="-3"> across (${uy_}</tspan><tspan font-style="italic">c</tspan>)</text>`;
    R.querySelector('.sc').textContent = f.k > 1.005 ? `The vertical scale is ${sig(f.k, f.k < 10 ? 2 : 3)} times the horizontal one.` : 'The same scale in both directions.';
    const o = [cut(X(0)), cut(Y(0))];
    r.d.forEach((d, k) => {
      g += `<ellipse cx="${cut(X(d.centre))}" cy="${o[1]}" rx="${cut(r.g * r.p * f.sx)}" ry="${cut(r.p * f.sy)}" fill="none" stroke="${C[k]}" stroke-width="1.2" stroke-dasharray="5 4" opacity=".85"/>`;
      if (d.touch) for (const sgn of [1, -1]) {   // the line from the decay point that touches the ellipse, drawn to the edge of the plot
        const [z, x] = d.touch, s = Math.min(f.hi / z, f.ym / x);
        g += `<line class="tm" x1="${o[0]}" y1="${o[1]}" x2="${cut(X(s * z))}" y2="${cut(Y(sgn * s * x))}" stroke="${C[k]}" stroke-width="1" stroke-dasharray="1.5 3"/>`;
      }
    });
    // The name of each daughter stands near the tip of its arrow, inside the frame, at the place where it covers least
    // of what is drawn: sample points along the arrows (weight 4), the ellipses (2), the dotted lines (1), the two
    // zero lines (0.5), and the other name. Among equal places, the one closest to the tip and ahead of the arrow.
    const tips = r.d.map((d) => [X(d.pz), Y(d.px)]), seen = [], boxes = [];
    const along = (x0, y0, x1, y1, w) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3)); for (let i = 0; i <= n; i++) seen.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w]); };
    r.d.forEach((d, k) => {
      along(o[0], o[1], tips[k][0], tips[k][1], 4);
      for (let i = 0; i < 180; i++) { const q = Math.PI * i / 90; seen.push([X(d.centre + r.g * r.p * Math.cos(q)), Y(r.p * Math.sin(q)), 2]); }
      if (d.touch) for (const sgn of [1, -1]) { const [z, x] = d.touch, s = Math.min(f.hi / z, f.ym / x); along(o[0], o[1], X(s * z), Y(sgn * s * x), 1); }
    });
    along(o[0], Y0, o[0], Y1, 0.5); along(X0, o[1], X1, o[1], 0.5);
    r.d.forEach((d, k) => {
      const [x1, y1] = tips[k], L = Math.hypot(x1 - o[0], y1 - o[1]), a0 = L > 1 ? Math.atan2(y1 - o[1], x1 - o[0]) : (k ? Math.PI : 0);
      const hw = 3 + 3.6 * names[k].length, hh = 7.5; let best = null;
      g += `<g class="v" data-k="${k}" data-x="${x1}" data-y="${y1}">${arrow(o[0], o[1], x1, y1, C[k])}</g>`;
      for (const gap of [4, 9, 15, 22, 30]) for (let j = 0; j < 16; j++) {
        const a = a0 + j * Math.PI / 8, cx = x1 + Math.cos(a) * (hw + gap), cy = y1 + Math.sin(a) * (hh + gap);
        let pen = 0.2 * gap + 1.5 * (1 - Math.cos(a - a0));
        pen += 40 * (Math.max(0, X0 + 3 - (cx - hw), cx + hw - (X1 - 3)) + Math.max(0, Y0 + 2 - (cy - hh), cy + hh - (Y1 - 2)));
        for (const [x, y, w] of seen) if (Math.abs(x - cx) < hw + 2 && Math.abs(y - cy) < hh + 2) pen += w;
        for (const [bx, by, bw] of boxes) if (Math.abs(bx - cx) < bw + hw + 2 && Math.abs(by - cy) < 2 * hh + 2) pen += 200;
        if (!best || pen < best[0] - 1e-9) best = [pen, cx, cy];
      }
      boxes.push([best[1], best[2], hw]); g += lab(k, best[1], best[2]);
    });
    g += `<circle cx="${o[0]}" cy="${o[1]}" r="3" fill="var(--fg)"/>`;
    R.querySelector('.lab').innerHTML = g;

    // readouts
    const cell = (d, k) => `<tr><td class="n${k + 1}">${k + 1}&nbsp;&nbsp;${names[k]}</td><td class="wide">${energy(d.E)}</td><td>${energy(d.p, '/c')}</td><td>${angle(d.th)}</td>
      <td>${d.thmax != null ? angle(d.thmax) : `<span class="no">none${big ? '' : ` (β ≤ β* = ${num(d.bs, 3)})`}</span>`}</td></tr>`;
    R.querySelector('.out').innerHTML = `<div class="top"><b>βγ = ${sig(r.bg, 4)}</b><span>γ = ${sig(r.g, 4)}</span><span class="wide">β = ${r.b > 0.999 ? num(r.b, 6) : num(r.b, 4)}</span></div>
      <table><thead><tr><th>daughter</th><th class="wide">E</th><th>p</th><th>θ to the flight</th><th>θ<sub>max</sub> (dotted)</th></tr></thead><tbody>${r.d.map(cell).join('')}</tbody></table>`;
  }
}
if (globalThis.customElements && !customElements.get('decay-boost')) customElements.define('decay-boost', DecayBoost);
export default { render({ el }) { el.append(document.createElement('decay-boost')); } };
