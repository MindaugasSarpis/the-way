// Coordinates of one vector in a basis: the custom element <lin-basis>. No framework: the notes page loads it
// through MyST's widget interface (render({el})), a slide uses the tag itself. Three handles: the basis vectors
// b1, b2 and the vector v. The skew grid is the grid of the basis; the readout gives the components of v and its
// coordinates (c1, c2) with v = c1 b1 + c2 b2, and the dashed path goes c1 b1 and then c2 b2. When b1 and b2 lie
// on one line they are not a basis, and the coordinates are not defined.
const CSS = `
:host{color-scheme:light;display:block;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){color-scheme:dark;--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.wrap{display:flex;flex-wrap:wrap;align-items:center;gap:12px 26px}
svg.plot{flex:1 1 300px;max-width:430px;height:auto;display:block;overflow:visible;user-select:none;-webkit-user-select:none}
svg.clip{overflow:hidden} text{fill:var(--fg);font-size:13px} .d{fill:var(--dim);font-size:11px}
.lab{font:700 17px var(--tb-serif,Georgia,serif)} .lab .s{font-weight:400;font-size:75%} .lab.b1{fill:var(--acc)} .lab.b2{fill:var(--c2)} .lab.v{fill:var(--fg)}
.h{cursor:grab;touch-action:none;outline:none} .h:active{cursor:grabbing} .hit{fill:transparent} .ring{fill:none;stroke:none}
.h:focus-visible .ring{stroke:var(--fg);stroke-width:1.5;stroke-dasharray:3 3}
.ctl{flex:1 1 240px;min-width:0}
i{font-family:var(--tb-serif,Georgia,serif)} b.vec{font-family:var(--tb-serif,Georgia,serif);font-weight:700}
.out{display:flex;flex-direction:column;gap:6px;font-variant-numeric:tabular-nums}
.out .c1{color:var(--acc)} .out .c2{color:var(--c2)} .out .st{color:var(--dim)} .out .res{font-weight:600}
/* <lin-basis slide>: for a lecture room. Larger strokes, no tick numbers; no text under 16 px at 980 px width. */
:host([slide]){font-size:23px} :host([slide]) svg.plot{flex:0 0 400px;max-width:400px} :host([slide]) .wrap{flex-wrap:nowrap}
:host([slide]) .d{display:none} :host([slide]) .lab{font-size:23px} :host([slide]) .out{gap:12px} :host([slide]) .out .res{font-size:27px}`;
const MINUS = '\u2212';
const f = (x, n = 2) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('-', MINUS);
const C = 200, U = 200 / 4.6, X = (x) => C + U * x, Y = (y) => C - U * y, LIM = 4;
const snap = (x) => Math.max(-LIM, Math.min(LIM, Math.round(x * 10) / 10)) + 0;
const NAME = { b1: 'b1', b2: 'b2', v: 'v' };
const arrow = (x0, y0, x1, y1, c, w, hl, dash = '') => {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 0.5) return '';
  const ux = dx / L, uy = dy / L, h = Math.min(hl, 0.7 * L), bx = x1 - ux * h, by = y1 - uy * h, hw = 0.4 * h;
  return `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`
    + `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${(bx - uy * hw).toFixed(1)} ${(by + ux * hw).toFixed(1)}L${(bx + uy * hw).toFixed(1)} ${(by - ux * hw).toFixed(1)}z" fill="${c}"/>`;
};
// A label beside the tip p of an arrow, on the side away from the point o; kept inside the view.
const label = (p, o, t, cls, big) => {
  const L = Math.hypot(p[0], p[1]); if (L < 1e-9) return '';
  const u = [p[0] / L, p[1] / L], fs = big ? 23 : 17;
  let n = [-u[1], u[0]]; if (n[0] * o[0] + n[1] * o[1] > 0) n = [-n[0], -n[1]];
  const sx = X(p[0] + n[0] * 0.45 + u[0] * 0.15), sy = Y(p[1] + n[1] * 0.45 + u[1] * 0.15) + 0.35 * fs;
  const anchor = n[0] > 0.35 ? 'start' : n[0] < -0.35 ? 'end' : 'middle', w = t.replace(/<[^>]+>/g, '').length * 0.55 * fs;
  const sh = anchor === 'start' ? 0 : anchor === 'end' ? w : w / 2;
  return `<text class="lab ${cls}" x="${Math.min(396 - w + sh, Math.max(4 + sh, sx)).toFixed(1)}" y="${Math.min(396, Math.max(fs, sy)).toFixed(1)}" text-anchor="${anchor}">${t}</text>`;
};
const sub = (n) => `<tspan class="s" dy="0.28em">${n}</tspan>`;
class LinBasis extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' }), big = this.hasAttribute('slide');
    this.s = { b1: [2, 1], b2: [-1, 2], v: [1, 3] };
    const col = { b1: '--acc', b2: '--c2', v: '--fg' };
    const handle = (k) => `<g class="h" data-k="${k}" tabindex="0" role="button" aria-roledescription="draggable point"><circle class="hit" r="${big ? 26 : 20}"/><circle class="ring" r="${big ? 15 : 11}"/><circle class="dot" r="${big ? 7.5 : 5}" fill="var(${col[k]})"/></g>`;
    r.innerHTML = `<style>${CSS}</style><div class="wrap">
      <svg class="plot" viewBox="0 0 400 400" role="group" aria-label="The plane with a basis b1, b2 and a vector v"><svg class="clip" x="0" y="0" width="400" height="400" viewBox="0 0 400 400"><g class="grid"></g><g class="arr"></g></svg><g class="labs"></g>${handle('b1')}${handle('b2')}${handle('v')}</svg>
      <div class="ctl"><div class="out" aria-live="polite"></div></div></div>`;
    const svg = r.querySelector('svg.plot');
    const at = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [snap((p.x - C) / U), snap((C - p.y) / U)]; };
    r.querySelectorAll('.h').forEach((h) => {
      const k = h.dataset.k;
      h.addEventListener('pointerdown', (e) => { e.preventDefault(); h.focus(); h.setPointerCapture(e.pointerId); this.s[k] = at(e); this.draw(); });
      h.addEventListener('pointermove', (e) => { if (!h.hasPointerCapture(e.pointerId)) return; const p = at(e), q = this.s[k]; if (p[0] !== q[0] || p[1] !== q[1]) { this.s[k] = p; this.draw(); } });
      h.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
      const end = (e) => { if (h.hasPointerCapture(e.pointerId)) h.releasePointerCapture(e.pointerId); };
      h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
      h.addEventListener('keydown', (e) => {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return;
        e.preventDefault(); const q = this.s[k]; this.s[k] = [snap(q[0] + 0.1 * d[0]), snap(q[1] + 0.1 * d[1])]; this.draw();
      });
    });
    this.draw();
    const sync = () => this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  disconnectedCallback() { this.mo?.disconnect(); }
  draw() {
    const { b1, b2, v } = this.s, r = this.shadowRoot, big = this.hasAttribute('slide');
    const det = b1[0] * b2[1] - b1[1] * b2[0], ok = Math.abs(det) >= 0.005, l1 = Math.hypot(...b1), l2 = Math.hypot(...b2);   // dragged entries are multiples of 0.1: a determinant that is not 0 is at least 0.01
    // Cramer's rule for v = c1 b1 + c2 b2 (section 6); with det = 0 there is no basis.
    const c1 = ok ? (v[0] * b2[1] - v[1] * b2[0]) / det : NaN, c2 = ok ? (b1[0] * v[1] - b1[1] * v[0]) / det : NaN;
    let g = '';
    for (let k = -5; k <= 5; k++) g += `<path d="M${X(k)} ${Y(-5)}V${Y(5)}M${X(-5)} ${Y(k)}H${X(5)}" stroke="var(--hair)" stroke-width="${big ? 1.3 : 1}"/>`;
    g += `<path d="M${X(-4.6)} ${C}H${X(4.6)}M${C} ${Y(-4.6)}V${Y(4.6)}" stroke="var(--dim)" stroke-opacity=".55" stroke-width="${big ? 1.4 : 1}"/>`;
    for (const k of [-4, -2, 2, 4]) g += `<text class="d" x="${X(k)}" y="${C + 16}" text-anchor="middle">${f(k, 0)}</text><text class="d" x="${C - 7}" y="${Y(k) + 4}" text-anchor="end">${f(k, 0)}</text>`;
    const line = (p, d, T) => `M${X(p[0] - d[0] * T).toFixed(1)} ${Y(p[1] - d[1] * T).toFixed(1)}L${X(p[0] + d[0] * T).toFixed(1)} ${Y(p[1] + d[1] * T).toFixed(1)}`;
    if (ok) {
      let d = '';
      for (let m = -8; m <= 8; m++) d += line([m * b1[0], m * b1[1]], b2, 40 / l2) + line([m * b2[0], m * b2[1]], b1, 40 / l1);
      g += `<path d="${d}" stroke="var(--acc)" stroke-opacity=".4" stroke-width="${big ? 1.4 : 1}" fill="none"/>`;
    } else if (Math.max(l1, l2) > 1e-9) g += `<path d="${line([0, 0], l1 >= l2 ? b1 : b2, 40 / Math.max(l1, l2))}" stroke="var(--dim)" stroke-width="${big ? 3 : 2}" stroke-opacity=".7"/>`;
    r.querySelector('.grid').innerHTML = g;
    const sw = big ? 4 : 2.4, hl = big ? 19 : 13, dash = big ? '9 6' : '6 4';
    let a = '';
    if (ok) {
      const p = [c1 * b1[0], c1 * b1[1]];
      a += arrow(C, C, X(p[0]), Y(p[1]), 'var(--acc)', sw * 0.8, hl * 0.85, dash) + arrow(X(p[0]), Y(p[1]), X(v[0]), Y(v[1]), 'var(--c2)', sw * 0.8, hl * 0.85, dash);
    }
    a += arrow(C, C, X(v[0]), Y(v[1]), 'var(--fg)', sw * 1.1, hl * 1.1) + arrow(C, C, X(b1[0]), Y(b1[1]), 'var(--acc)', sw, hl) + arrow(C, C, X(b2[0]), Y(b2[1]), 'var(--c2)', sw, hl);
    r.querySelector('.arr').innerHTML = a;
    r.querySelector('.labs').innerHTML = label(b1, b2, 'b' + sub(1), 'b1', big) + label(b2, b1, 'b' + sub(2), 'b2', big) + label(v, b1, 'v', 'v', big);
    r.querySelectorAll('.h').forEach((h) => {
      const p = this.s[h.dataset.k];
      h.setAttribute('transform', `translate(${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)})`);
      h.setAttribute('aria-label', `Tip of ${NAME[h.dataset.k]} at (${f(p[0])}, ${f(p[1])}). Arrow keys move it by 0.1.`);
    });
    const V = '<b class="vec">v</b>', B = (n) => `<b class="vec">b</b><sub>${n}</sub>`;
    r.querySelector('.out').innerHTML = `<span>${V} = (${f(v[0])}, ${f(v[1])})</span>`
      + (ok ? `<span class="res">coordinates in the basis: (<span class="c1">${f(c1)}</span>, <span class="c2">${f(c2)}</span>)</span>`
        + `<span>${V} = <span class="c1">${f(c1)}</span> ${B(1)} ${c2 < -0.005 ? MINUS : '+'} <span class="c2">${f(Math.abs(c2))}</span> ${B(2)}</span>`
        : `<span class="st">${B(1)} and ${B(2)} lie on one line: they are not a basis, and ${V} has no coordinates in them.</span>`);
  }
}
if (globalThis.customElements && !customElements.get('lin-basis')) customElements.define('lin-basis', LinBasis);
export default { render({ el }) { el.append(document.createElement('lin-basis')); } };
