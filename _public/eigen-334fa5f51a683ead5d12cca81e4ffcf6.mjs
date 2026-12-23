// A 2 × 2 matrix A applied to a vector v of length one: the custom element <lin-eigen>. No framework: the notes
// page loads it through MyST's widget interface (render({el})), a slide uses the tag itself. v is turned round the
// unit circle by dragging its tip, with the slider or with the arrow keys; A v is drawn from the origin, and the
// thick curve is the image of the circle. When v comes within 3° of a real eigen-direction it snaps onto it, and the
// direction is marked with its eigenvalue for as long as the same matrix is shown.
// Only lines on the ground colour: the axes and their ticks are hairlines, the choice of the matrix is four plain
// words, and v is upright bold as in the notes.
const CSS = `
:host{color-scheme:light;display:block;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){color-scheme:dark;--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.wrap{display:flex;flex-wrap:wrap;align-items:center;gap:12px 26px}
svg.plot{flex:1 1 280px;max-width:380px;height:auto;display:block;overflow:visible;user-select:none;-webkit-user-select:none}
text{fill:var(--fg);font-size:13px} .d{fill:var(--dim);font-size:12px} .hl{stroke:var(--hair);stroke-width:1.2;fill:none}
.lab{font:700 17px var(--tb-serif,Georgia,serif)} .lab .a{font-style:italic;font-weight:400} .lab.v{fill:var(--acc)} .lab.av{fill:var(--c2)} .lab.e{font:400 15px var(--tb-font,system-ui,sans-serif)}
.h{cursor:grab;touch-action:none;outline:none} .h:active{cursor:grabbing} .hit{fill:transparent} .ring{fill:none;stroke:none}
.h:focus-visible .ring{stroke:var(--fg);stroke-width:1.5;stroke-dasharray:3 3}
.ctl{flex:1 1 250px;min-width:0}
.pre{display:flex;flex-wrap:wrap;gap:2px 20px;margin-bottom:10px}
button{font:inherit;color:var(--dim);background:none;border:0;border-radius:0;padding:2px 0;cursor:pointer;text-decoration:underline;text-decoration-color:var(--hair);text-decoration-thickness:1px;text-underline-offset:5px}
button:hover{color:var(--fg)} button:focus-visible{outline:2px solid var(--acc);outline-offset:3px}
button[aria-pressed="true"]{color:var(--acc);text-decoration-color:var(--acc);text-decoration-thickness:1.5px}
label{display:grid;grid-template-columns:1.6em 1fr 3.8em;gap:10px;align-items:center;min-height:34px}
label output{text-align:right;font-variant-numeric:tabular-nums} input{width:100%;accent-color:var(--acc)}
label.beta[hidden]{display:none}
i{font-family:var(--tb-serif,Georgia,serif)} b.vec{font-family:var(--tb-serif,Georgia,serif);font-weight:700}
.mat{display:inline-grid;grid-template-columns:auto auto;gap:0 14px;padding:0 8px;border-left:1.5px solid var(--fg);border-right:1.5px solid var(--fg);border-radius:6px;font-variant-numeric:tabular-nums;text-align:right;vertical-align:middle}
.out{display:flex;flex-direction:column;gap:3px;margin-top:10px;font-variant-numeric:tabular-nums}
.out .res{font-weight:600} .out .sp{color:var(--dim);margin-top:4px}
/* <lin-eigen slide>: for a lecture room. Larger strokes and text, no tick numbers; no text under 16 px at 980 px width. */
:host([slide]){font-size:22px} :host([slide]) svg.plot{flex:0 0 410px;max-width:410px} :host([slide]) .wrap{flex-wrap:nowrap;gap:12px 44px} :host([slide]) .hl{stroke-width:1.5}
:host([slide]) .d,:host([slide]) .out .vw{display:none} :host([slide]) .lab{font-size:23px} :host([slide]) .lab.e{font-size:20px}
:host([slide]) label{grid-template-columns:1.4em 1fr 3.6em;min-height:44px} :host([slide]) .pre{gap:4px 26px;margin-bottom:14px}
:host([slide]) .out{gap:8px;margin-top:12px} :host([slide]) .out .res{font-size:24px}`;
const MINUS = '\u2212', DEG = Math.PI / 180;
const f = (x, n = 2) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('-', MINUS);
const C = 200, U = 200 / 3.7, X = (x) => C + U * x, Y = (y) => C - U * y;
const PRESETS = {
  symmetric: { name: 'symmetric', A: () => [[2, 1], [1, 2]] },
  shear: { name: 'shear', A: () => [[1, 1], [0, 1]] },
  rotation: { name: 'rotation', A: () => { const t = 50 * DEG; return [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]]; } },
  boost: { name: 'boost', A: (b) => { const g = 1 / Math.sqrt(1 - b * b); return [[g, -g * b], [-g * b, g]]; } },
};
// Real eigen-directions of [[a, b], [c, d]]: angles in [0, π) with their eigenvalues; none when the roots are complex.
const eigen = ([[a, b], [c, d]]) => {
  const tr = a + d, det = a * d - b * c, disc = tr * tr - 4 * det;
  if (disc < -1e-12) return [];
  const s = Math.sqrt(Math.max(disc, 0)), out = [];
  for (const l of s < 1e-9 ? [tr / 2] : [(tr + s) / 2, (tr - s) / 2]) {
    let v = Math.abs(b) > 1e-9 ? [b, l - a] : Math.abs(c) > 1e-9 ? [l - d, c] : Math.abs(l - a) < 1e-9 ? [1, 0] : [0, 1];
    let t = Math.atan2(v[1], v[0]); t = ((t % Math.PI) + Math.PI) % Math.PI;
    if (!out.some((e) => Math.abs(e.t - t) < 1e-6)) out.push({ t, l });
  }
  return out;
};
// A multiple of the identity, such as the boost at β = 0: every direction is kept.
const isScalar = ([[a, b], [c, d]]) => Math.abs(b) < 1e-9 && Math.abs(c) < 1e-9 && Math.abs(a - d) < 1e-9;
const lineDist = (p, t) => { const x = (((p - t) % Math.PI) + Math.PI) % Math.PI; return Math.min(x, Math.PI - x); };
const arrow = (x0, y0, x1, y1, c, w, hl) => {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 0.5) return '';
  const ux = dx / L, uy = dy / L, h = Math.min(hl, 0.7 * L), bx = x1 - ux * h, by = y1 - uy * h, hw = 0.4 * h;
  return `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${c}" stroke-width="${w}"/>`
    + `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${(bx - uy * hw).toFixed(1)} ${(by + ux * hw).toFixed(1)}L${(bx + uy * hw).toFixed(1)} ${(by - ux * hw).toFixed(1)}z" fill="${c}"/>`;
};
class LinEigen extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' }), big = this.hasAttribute('slide');
    this.s = { preset: 'symmetric', beta: 0.6, phi: 20 * DEG, found: new Set() };
    r.innerHTML = `<style>${CSS}</style><div class="wrap">
      <svg class="plot" viewBox="0 0 400 400" role="group" aria-label="The unit circle, its image under A, a vector v of length one and A v"><g class="bg"></g><g class="arr"></g><g class="labs"></g>
      <g class="h" tabindex="0" role="slider" aria-roledescription="draggable point" aria-valuemin="0" aria-valuemax="360"><circle class="hit" r="${big ? 26 : 20}"/><circle class="ring" r="${big ? 15 : 11}"/><circle r="${big ? 8.5 : 6}" fill="var(--acc)"/></g></svg>
      <div class="ctl"><div class="pre" role="group" aria-label="Matrix">${Object.keys(PRESETS).map((k) => `<button data-p="${k}">${PRESETS[k].name}</button>`).join('')}</div>
      <label><i>&#966;</i><input type="range" data-k="phi" min="0" max="360" step="1" aria-label="Angle of v in degrees"><output></output></label>
      <label class="beta"><i>&#946;</i><input type="range" data-k="beta" min="-0.8" max="0.8" step="0.05" aria-label="Velocity beta of the boost"><output></output></label>
      <div class="out" aria-live="polite"></div></div></div>`;
    r.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { this.s.preset = b.dataset.p; this.s.found = new Set(); this.draw(); }));
    r.querySelector('input[data-k=phi]').addEventListener('input', (e) => this.turn(+e.target.value * DEG));
    r.querySelector('input[data-k=beta]').addEventListener('input', (e) => { this.s.beta = +e.target.value; this.s.found = new Set(); this.draw(); });
    const svg = r.querySelector('svg.plot'), h = r.querySelector('.h');
    const at = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return Math.atan2(C - p.y, p.x - C); };
    h.addEventListener('pointerdown', (e) => { e.preventDefault(); h.focus(); h.setPointerCapture(e.pointerId); });
    h.addEventListener('pointermove', (e) => { if (h.hasPointerCapture(e.pointerId)) this.turn(at(e)); });
    h.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    const end = (e) => { if (h.hasPointerCapture(e.pointerId)) h.releasePointerCapture(e.pointerId); };
    h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
    h.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: 1, ArrowUp: 1, ArrowRight: -1, ArrowDown: -1 }[e.key]; if (!d) return;
      e.preventDefault(); this.turn(this.s.phi + d * DEG);
    });
    this.draw();
    const sync = () => this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  disconnectedCallback() { this.mo?.disconnect(); }
  matrix() { const p = PRESETS[this.s.preset]; return p.A(this.s.beta); }
  // Set the angle of v. Coming within 3° of an eigen-direction, v snaps onto it (or onto its opposite); moving away
  // it does not, so that it can leave again. A direction is marked when v snaps onto it or turns across it.
  turn(phi) {
    phi = ((phi % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const prev = this.s.phi, side = (p, t) => { let x = (((p - t) % Math.PI) + Math.PI) % Math.PI; return x > Math.PI / 2 ? x - Math.PI : x; };
    const step = Math.abs(Math.atan2(Math.sin(phi - prev), Math.cos(phi - prev)));
    for (const e of isScalar(this.matrix()) ? [] : eigen(this.matrix())) {
      const dn = lineDist(phi, e.t), dp = lineDist(prev, e.t);
      if (dn < 3 * DEG && dn < dp) { phi = Math.cos(phi - e.t) > 0 ? e.t : e.t + Math.PI; this.s.found.add(e.t.toFixed(6)); }
      else if (dn < 1e-9 || (step < 30 * DEG && dn < 30 * DEG && dp < 30 * DEG && side(phi, e.t) * side(prev, e.t) < 0)) this.s.found.add(e.t.toFixed(6));
    }
    this.s.phi = ((phi % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); this.draw();
  }
  draw() {
    const r = this.shadowRoot, big = this.hasAttribute('slide'), A = this.matrix(), { phi } = this.s, all = isScalar(A), eig = all ? [] : eigen(A);
    const v = [Math.cos(phi), Math.sin(phi)], Av = [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]];
    r.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.p === this.s.preset)));
    const ip = r.querySelector('input[data-k=phi]'); ip.value = Math.round(phi / DEG) % 360; ip.nextElementSibling.textContent = `${Math.round(phi / DEG) % 360}°`;
    const ib = r.querySelector('input[data-k=beta]'); ib.value = this.s.beta; ib.nextElementSibling.textContent = f(this.s.beta);
    r.querySelector('label.beta').hidden = this.s.preset !== 'boost';
    // Axes, the unit circle, the marked eigen-directions, the image of the circle.
    const sw = big ? 1.6 : 1;
    let g = `<path class="hl" d="M${X(-3.7)} ${C}H${X(3.7)}M${C} ${Y(-3.7)}V${Y(3.7)}${[-3, -2, -1, 1, 2, 3].map((k) => `M${X(k).toFixed(1)} ${C - 4}v8M${C - 4} ${Y(k).toFixed(1)}h8`).join('')}"/>`;
    for (const k of [-2, 2]) g += `<text class="d" x="${X(k)}" y="${C + 16}" text-anchor="middle">${f(k, 0)}</text><text class="d" x="${C - 7}" y="${Y(k) + 4}" text-anchor="end">${f(k, 0)}</text>`;
    g += `<circle cx="${C}" cy="${C}" r="${U}" fill="none" stroke="var(--dim)" stroke-width="${sw}"/>`;
    let labs = '';
    for (const e of eig) {
      if (!this.s.found.has(e.t.toFixed(6))) continue;
      const d = [Math.cos(e.t), Math.sin(e.t)];
      g += `<path d="M${X(-3.1 * d[0])} ${Y(-3.1 * d[1])}L${X(3.1 * d[0])} ${Y(3.1 * d[1])}" stroke="var(--fg)" stroke-opacity=".75" stroke-width="${big ? 2 : 1.3}" stroke-dasharray="${big ? '9 6' : '6 4'}"/>`;
      const q = d[1] >= 0 ? d : [-d[0], -d[1]], px = X(3.1 * q[0]), py = Y(3.1 * q[1]);
      labs += `<text class="lab e" x="${(px + (q[0] >= 0 ? 8 : -8)).toFixed(1)}" y="${(py - 4).toFixed(1)}" text-anchor="${q[0] >= 0 ? 'start' : 'end'}"><tspan font-style="italic">λ</tspan> = ${f(e.l)}</text>`;
    }
    let path = '';
    for (let k = 0; k <= 180; k++) {
      const t = (k / 180) * 2 * Math.PI, w = [A[0][0] * Math.cos(t) + A[0][1] * Math.sin(t), A[1][0] * Math.cos(t) + A[1][1] * Math.sin(t)];
      path += `${k ? 'L' : 'M'}${X(w[0]).toFixed(1)} ${Y(w[1]).toFixed(1)}`;
    }
    g += `<path d="${path}Z" fill="none" stroke="var(--fg)" stroke-width="${big ? 3 : 2}"/>`;
    r.querySelector('.bg').innerHTML = g;
    const aw = big ? 4 : 2.4, hl = big ? 19 : 13;
    r.querySelector('.arr').innerHTML = arrow(C, C, X(Av[0]), Y(Av[1]), 'var(--c2)', aw, hl) + arrow(C, C, X(v[0]), Y(v[1]), 'var(--acc)', aw, hl);
    // Labels: v beside its tip on the side away from A v, A v beyond its tip.
    let n = [-v[1], v[0]]; if (n[0] * Av[0] + n[1] * Av[1] > 0) n = [-n[0], -n[1]];
    const lav = Math.hypot(...Av), ua = lav > 1e-9 ? [Av[0] / lav, Av[1] / lav] : n;
    labs += `<text class="lab v" x="${X(0.55 * v[0] + 0.42 * n[0]).toFixed(1)}" y="${(Y(0.55 * v[1] + 0.42 * n[1]) + 6).toFixed(1)}" text-anchor="middle">v</text>`;
    const tx = Math.min(380, Math.max(20, X(Av[0] + 0.4 * ua[0]))), ty = Math.min(392, Math.max(18, Y(Av[1] + 0.4 * ua[1]) + 6));
    labs += `<text class="lab av" x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle"><tspan class="a">A</tspan>v</text>`;
    r.querySelector('.labs').innerHTML = labs;
    const h = r.querySelector('.h');
    h.setAttribute('transform', `translate(${X(v[0]).toFixed(1)} ${Y(v[1]).toFixed(1)})`);
    h.setAttribute('aria-valuenow', String(Math.round(phi / DEG) % 360));
    h.setAttribute('aria-label', `Tip of v at angle ${Math.round(phi / DEG) % 360} degrees. Arrow keys turn it by one degree.`);
    // Readout.
    const cross = v[0] * Av[1] - v[1] * Av[0], par = Math.abs(cross) < 1e-6 * Math.max(1, lav), lam = v[0] * Av[0] + v[1] * Av[1];
    const found = eig.filter((e) => this.s.found.has(e.t.toFixed(6))).length;
    const state = par ? `<b class="vec">v</b> is an eigenvector: <i>A</i><b class="vec">v</b> = ${f(lam)} <b class="vec">v</b>`
      : `<i>A</i><b class="vec">v</b> is not parallel to <b class="vec">v</b>`;
    const count = all ? `<i>A</i> = ${f(A[0][0])} <i>I</i>: every direction is an eigen-direction, with <i>λ</i> = ${f(A[0][0])}.`
      : eig.length === 0 ? 'This matrix has no real eigenvalue: no direction is kept.'
      : `Eigen-directions found: ${found} of ${eig.length}`;
    const m = (x) => `<span>${f(x)}</span>`;
    r.querySelector('.out').innerHTML = `<span class="vw"><i>A</i> = <span class="mat">${m(A[0][0])}${m(A[0][1])}${m(A[1][0])}${m(A[1][1])}</span></span>`
      + `<span class="vw"><b class="vec">v</b> = (${f(v[0])}, ${f(v[1])}), <i>A</i><b class="vec">v</b> = (${f(Av[0])}, ${f(Av[1])})</span>`
      + `<span class="res">${state}</span><span class="sp">${count}</span>`;
  }
}
if (globalThis.customElements && !customElements.get('lin-eigen')) customElements.define('lin-eigen', LinEigen);
export default { render({ el }) { el.append(document.createElement('lin-eigen')); } };
