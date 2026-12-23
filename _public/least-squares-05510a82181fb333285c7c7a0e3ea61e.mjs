// Least squares for a straight track measured in four layers: the custom element <lin-least-squares>.
// No framework: the notes page loads it through MyST's widget interface (render({el})), a slide uses the tag
// itself. Left: the four measurements, drawn as their distance from the fixed line x = 2 mm + 0.01 z so that
// hundredths of a millimetre show; each can be dragged up or down. The least-squares line is solid, a trial line
// dashed, with the residuals of the trial line. Right: the plane of the two parameters (x0, tx) relative to the
// least-squares values, with ellipses of equal sum of squares S; the trial point can be dragged. The readout
// gives S and the two sums of the normal equations, sum r and sum z r, which are both zero only at the least-squares point
// (sum r alone is zero on the whole line x0 + 150 tx = 3.505 mm of the original data).
// Only lines and points on the ground colour: no frames round the pictures. The layers and the axes are hairlines,
// the scales are a few small numbers, and the two actions under the readout are plain words.
const CSS = `
:host{color-scheme:light;display:block;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){color-scheme:dark;--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.root{container-type:inline-size}
.pics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 22px}
@container (max-width:559px){.pics{grid-template-columns:minmax(0,1fr)}}
figure{margin:0} figcaption{color:var(--dim);font-size:14px;margin-bottom:2px}
.hl{stroke:var(--hair);stroke-width:1.2;fill:none}
svg{width:100%;height:auto;display:block;overflow:visible;user-select:none;-webkit-user-select:none} svg.clip{overflow:hidden}
text{fill:var(--fg);font-size:13px} .d{fill:var(--dim);font-size:11px} .n{fill:var(--dim);font-size:13px} .it{font-style:italic;font-family:var(--tb-serif,Georgia,serif)}
i{font-family:var(--tb-serif,Georgia,serif)}
.h{cursor:grab;touch-action:none;outline:none} .h:active{cursor:grabbing} .hit{fill:transparent} .ring{fill:none;stroke:none}
.h:focus-visible .ring{stroke:var(--fg);stroke-width:1.5}
.out{margin-top:8px;font-variant-numeric:tabular-nums;display:grid;gap:2px} .out .b{color:var(--acc)} .out .t{color:var(--c2)}
.bar{display:flex;flex-wrap:wrap;gap:2px 20px;margin-top:8px} button{font:inherit;font-size:14px;color:var(--dim);background:none;border:0;border-radius:0;padding:2px 0;cursor:pointer;text-decoration:underline;text-decoration-color:var(--hair);text-decoration-thickness:1px;text-underline-offset:5px}
button:hover{color:var(--fg)} button:focus-visible{outline:2px solid var(--acc);outline-offset:3px}
/* <lin-least-squares slide>: for a lecture room. Two pictures side by side, no tick numbers, a large readout. */
:host([slide]) .hl{stroke-width:1.5}
:host([slide]){font-size:20px} :host([slide]) .pics{grid-template-columns:repeat(2,minmax(0,380px));justify-content:center;gap:10px 50px}
:host([slide]) figcaption{font-size:18px;text-align:center} :host([slide]) .d{display:none} :host([slide]) text{font-size:18px}
:host([slide]) .out{text-align:center;font-size:22px;margin-top:4px} :host([slide]) .bar{display:none}`;
const MINUS = '\u2212';
const f = (x, n) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('-', MINUS);
const Z = [0, 100, 200, 300], X0 = [2.03, 2.98, 4.05, 4.96];
const REF = (z) => 2 + 0.01 * z;                      // the fixed line from which the deviations are drawn
// The normal equations for the model x0 + tx z: A^T A = [[4, 600], [600, 140000]] does not depend on the hits.
const M11 = 4, M12 = Z.reduce((s, z) => s + z, 0), M22 = Z.reduce((s, z) => s + z * z, 0), DET = M11 * M22 - M12 * M12;
export function fit(x) {
  const sx = x.reduce((s, v) => s + v, 0), szx = x.reduce((s, v, k) => s + Z[k] * v, 0);
  return { x0: (M22 * sx - M12 * szx) / DET, tx: (M11 * szx - M12 * sx) / DET };
}
export function sums(x, x0, tx) {
  const r = x.map((v, k) => v - (x0 + tx * Z[k]));
  return { S: r.reduce((s, v) => s + v * v, 0), sr: r.reduce((s, v) => s + v, 0), szr: r.reduce((s, v, k) => s + Z[k] * v, 0), r };
}
// Ellipse delta^T M delta = D in the (dx0, dtx) plane: delta = sqrt(D) L^-T u with M = L L^T (Cholesky).
const l11 = Math.sqrt(M11), l21 = M12 / l11, l22 = Math.sqrt(M22 - l21 * l21);
const ellipse = (D, n = 72) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (2 * Math.PI * i) / n, u = [Math.cos(a) * Math.sqrt(D), Math.sin(a) * Math.sqrt(D)];
  const dt = u[1] / l22, dx = (u[0] - l21 * dt) / l11; return [dx, dt];
});
// Views. Left: z in [-25, 325] mm across 40..310 px, deviation in [-0.2, 0.2] mm across 220..20 px.
const LX = (z) => 40 + ((z + 25) / 350) * 270, LY = (d) => 120 - (d / 0.2) * 100;
// Right: dx0 in [-0.12, 0.12] mm across 30..290 px, dtx in [-0.6e-3, 0.6e-3] across 220..20 px.
const RX = (d) => 160 + (d / 0.12) * 130, RY = (d) => 120 - (d / 0.6e-3) * 100;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
class LinLeastSquares extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' }), big = this.hasAttribute('slide');
    this.reset();
    const hr = big ? 24 : 18, rr = big ? 13 : 10, dr = big ? 7.5 : 5.5;
    const handle = (k, col) => `<g class="h" data-k="${k}" tabindex="0" role="button" aria-roledescription="draggable point"><circle class="hit" r="${hr}"/><circle class="ring" r="${rr}"/><circle class="dot" r="${dr}" fill="${col}"/></g>`;
    r.innerHTML = `<style>${CSS}</style><div class="root"><div class="pics">
      <figure><figcaption>Measured minus 2 mm + 0.01 <i>z</i></figcaption><svg class="left" viewBox="0 0 320 240" role="group" aria-label="The four measurements and the two lines"><g class="axes"></g><svg class="clip" x="40" y="20" width="270" height="200" viewBox="40 20 270 200"><g class="lines"></g></svg>${[0, 1, 2, 3].map((k) => handle(k, 'var(--fg)')).join('')}</svg></figure>
      <figure><figcaption>Parameters of the trial line</figcaption><svg class="right" viewBox="0 0 320 240" role="group" aria-label="The plane of the parameters x0 and tx"><g class="ell"></g>${handle('t', 'var(--c2)')}</svg></figure></div>
      <div class="out" aria-live="polite"></div>
      <div class="bar"><button class="best">Trial line to least squares</button><button class="rst">Start again</button></div></div>`;
    const L = r.querySelector('svg.left'), R = r.querySelector('svg.right');
    const pt = (svg, e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const set = (k, e) => {
      if (k === 't') { const p = pt(R, e); this.s.d = [clamp(((p.x - 160) / 130) * 0.12, -0.12, 0.12), clamp(((120 - p.y) / 100) * 0.6e-3, -0.6e-3, 0.6e-3)]; }
      else { const p = pt(L, e); this.s.x[k] = REF(Z[k]) + clamp(Math.round(((120 - p.y) / 100) * 0.2 * 1000) / 1000, -0.18, 0.18); }
      this.draw();
    };
    r.querySelectorAll('.h').forEach((h) => {
      const k = h.dataset.k === 't' ? 't' : +h.dataset.k;
      h.addEventListener('pointerdown', (e) => { e.preventDefault(); h.focus(); h.setPointerCapture(e.pointerId); set(k, e); });
      h.addEventListener('pointermove', (e) => { if (h.hasPointerCapture(e.pointerId)) set(k, e); });
      // touch-action on an SVG child is not honoured by every browser: stop the page pan here instead.
      h.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
      const end = (e) => { if (h.hasPointerCapture(e.pointerId)) h.releasePointerCapture(e.pointerId); };
      h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
      h.addEventListener('keydown', (e) => {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return;
        e.preventDefault();
        if (k === 't') this.s.d = [clamp(this.s.d[0] + 0.005 * d[0], -0.12, 0.12), clamp(this.s.d[1] + 0.025e-3 * d[1], -0.6e-3, 0.6e-3)];
        else if (d[1]) this.s.x[k] = REF(Z[k]) + clamp(Math.round((this.s.x[k] - REF(Z[k]) + 0.002 * d[1]) * 1000) / 1000, -0.18, 0.18);
        this.draw();
      });
    });
    r.querySelector('.best').addEventListener('click', () => { this.s.d = [0, 0]; this.draw(); });
    r.querySelector('.rst').addEventListener('click', () => { this.reset(); this.draw(); });
    this.draw();
    const sync = () => this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  disconnectedCallback() { this.mo?.disconnect(); }
  // Start: the measurements of the text, and as trial line the line through the first two points (as in M1).
  reset() {
    const x = X0.slice(), b = fit(x), t2 = (x[1] - x[0]) / 100;
    this.s = { x, d: [x[0] - b.x0, t2 - b.tx] };
  }
  draw() {
    const r = this.shadowRoot, big = this.hasAttribute('slide'), { x, d } = this.s, b = fit(x);
    const x0 = b.x0 + d[0], tx = b.tx + d[1], sb = sums(x, b.x0, b.tx), st = sums(x, x0, tx);
    const sw = big ? 3.4 : 2.2, dash = big ? '9 6' : '6 4';
    // Left: layers, zero line of the reference, the two lines, residual stems of the trial line.
    let ax = '';
    ax += `<path class="hl" d="${Z.map((z) => `M${LX(z).toFixed(1)} 20V220`).join('')}M40 ${LY(0)}H310"/>`;
    for (const z of Z) ax += `<text class="d" x="${LX(z).toFixed(1)}" y="236" text-anchor="middle">${z}${z === 300 ? ' mm' : ''}</text>`;
    for (const v of [-0.1, 0.1]) ax += `<text class="d" x="35" y="${LY(v) + 4}" text-anchor="end">${f(v, 1)}</text>`;
    ax += `<text class="d" x="35" y="${LY(0) + 4}" text-anchor="end">0</text>`;
    ax += `<text class="d" x="35" y="14" text-anchor="end">mm</text>`;
    r.querySelector('.axes').innerHTML = ax;
    const dev = (p, t, z) => p + t * z - REF(z);
    const line = (p, t, col, w, ds) => `<path d="M${LX(-25)} ${LY(dev(p, t, -25)).toFixed(1)}L${LX(325)} ${LY(dev(p, t, 325)).toFixed(1)}" stroke="${col}" stroke-width="${w}"${ds ? ` stroke-dasharray="${ds}"` : ''} fill="none"/>`;
    let ln = line(b.x0, b.tx, 'var(--acc)', sw, '');
    if (Math.hypot(d[0] / 0.12, d[1] / 0.6e-3) > 0.01) ln += line(x0, tx, 'var(--c2)', sw * 0.85, dash);
    for (let k = 0; k < 4; k++) ln += `<path d="M${LX(Z[k])} ${LY(x[k] - REF(Z[k])).toFixed(1)}V${LY(dev(x0, tx, Z[k])).toFixed(1)}" stroke="var(--c2)" stroke-width="${big ? 2.6 : 1.8}"/>`;
    r.querySelector('.lines').innerHTML = ln;
    r.querySelectorAll('svg.left .h').forEach((h) => {
      const k = +h.dataset.k; h.setAttribute('transform', `translate(${LX(Z[k])} ${LY(x[k] - REF(Z[k])).toFixed(1)})`);
      h.setAttribute('aria-label', `Measurement ${k + 1} at z = ${Z[k]} mm: x = ${f(x[k], 3)} mm. Up and down arrow keys move it by 0.002 mm.`);
    });
    // Right: axes through the least-squares point, ellipses of S = S_min + (0.02 k mm)^2, the trial point.
    let el = `<path class="hl" d="M30 120H290M160 20V220${big ? '' : `M${RX(0.1).toFixed(1)} 116v8M156 ${RY(-0.5e-3).toFixed(1)}h8`}"/>`;
    for (let k = 1; k <= 5; k++) el += `<path d="${ellipse((0.02 * k) ** 2).map(([u, v], i) => `${i ? 'L' : 'M'}${RX(u).toFixed(1)} ${RY(v).toFixed(1)}`).join('')}z" fill="none" stroke="var(--acc)" stroke-opacity="${0.85 - 0.12 * k}" stroke-width="${big ? 1.8 : 1.2}"/>`;
    el += `<circle cx="160" cy="120" r="${big ? 6 : 4.5}" fill="var(--acc)"/>`;
    // the names of the two axes (on a slide too), and one number on each (not on a slide)
    el += `<text class="n" x="290" y="${big ? 110 : 113}" text-anchor="end">Δ<tspan class="it">x</tspan>₀</text><text class="n" x="${big ? 170 : 167}" y="${big ? 34 : 31}">Δ<tspan class="it">t</tspan><tspan class="it" font-size="${big ? 14 : 9.5}" dy="3">x</tspan></text>`;
    if (!big) el += `<text class="d" x="${RX(0.1)}" y="137" text-anchor="middle">0.1 mm</text><text class="d" x="169" y="${(RY(-0.5e-3) + 4).toFixed(1)}">${MINUS}0.0005</text>`;
    r.querySelector('.ell').innerHTML = el;
    const th = r.querySelector('svg.right .h');
    th.setAttribute('transform', `translate(${RX(d[0]).toFixed(1)} ${RY(d[1]).toFixed(1)})`);
    th.setAttribute('aria-label', `Trial line: x0 = ${f(x0, 3)} mm, tx = ${f(tx, 5)}. Arrow keys move it.`);
    const sq = ' mm²';
    r.querySelector('.out').innerHTML = `<span class="b">Least squares: <i>x</i>₀ = ${f(b.x0, 3)} mm, <i>t<sub>x</sub></i> = ${f(b.tx, 5)}, <i>S</i> = ${f(sb.S, 5)}${sq}</span>`
      + `<span class="t">Trial line: <i>x</i>₀ = ${f(x0, 3)} mm, <i>t<sub>x</sub></i> = ${f(tx, 5)}, <i>S</i> = ${f(st.S, 5)}${sq}</span>`
      + `<span>Trial residuals: Σ <i>r</i> = ${f(st.sr, 3)} mm, Σ <i>z r</i> = ${f(st.szr, 1)} mm²</span>`;
  }
}
if (globalThis.customElements && !customElements.get('lin-least-squares')) customElements.define('lin-least-squares', LinLeastSquares);
export default { render({ el }) { el.append(document.createElement('lin-least-squares')); } };
