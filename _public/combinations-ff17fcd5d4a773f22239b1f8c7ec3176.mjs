// Linear combinations a v + b w of two plane vectors: the custom element <lin-combinations>. No
// framework: the notes page loads it through MyST's widget interface (render({el})), a slide uses
// the tag itself. The grid shows the combinations m v + n w with whole numbers m, n; when v and w
// lie on one line (det(v, w) = 0) the grid collapses onto that line, which is then the whole span.
const CSS = `
:host{color-scheme:light;display:block;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){color-scheme:dark;--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.wrap{display:flex;flex-wrap:wrap;align-items:center;gap:12px 26px}
svg.plot{flex:1 1 300px;max-width:430px;height:auto;display:block;overflow:visible;user-select:none;-webkit-user-select:none}
svg.clip{overflow:hidden} text{fill:var(--fg);font-size:13px} .d{fill:var(--dim);font-size:11px}
.lab{font:italic 700 17px var(--tb-serif,Georgia,serif)} .lab.v{fill:var(--acc)} .lab.w{fill:var(--c2)}
.h{cursor:grab;touch-action:none;outline:none} .h:active{cursor:grabbing} .hit{fill:transparent} .ring{fill:none;stroke:none}
.h:focus:not(.ptr) .ring{stroke:var(--fg);stroke-width:1.5;stroke-dasharray:3 3}
.ctl{flex:1 1 240px;min-width:0}
label{display:grid;grid-template-columns:1.4em 1fr 3.6em;gap:10px;align-items:center;min-height:34px}
label output{text-align:right;font-variant-numeric:tabular-nums} input{width:100%;height:28px;margin:0;accent-color:var(--acc);touch-action:pan-y}
i{font-family:var(--tb-serif,Georgia,serif)} b.vec{font-family:var(--tb-serif,Georgia,serif);font-weight:700}
.out{display:flex;flex-direction:column;gap:3px;margin-top:10px;font-variant-numeric:tabular-nums}
.out .res{font-weight:600} .out .sp{color:var(--dim);margin-top:4px;min-height:2.8em}
/* <lin-combinations slide>: for a lecture room. Larger strokes, no tick numbers, two readout lines; no text under 16 px at 980 px width. */
:host([slide]){font-size:23px} :host([slide]) svg.plot{flex:0 0 390px;max-width:390px} :host([slide]) .wrap,:host([slide]) .row{flex-wrap:nowrap}
:host([slide]) .d,:host([slide]) .out .vw{display:none} :host([slide]) .lab{font-size:23px}
:host([slide]) label{grid-template-columns:1.2em 1fr 3.4em;min-height:46px} :host([slide]) input{height:40px} :host([slide]) .out{gap:8px;margin-top:16px}
:host([slide]) .out .res{font-size:28px}`;
const MINUS = '\u2212';
const f = (x, n = 2) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('-', MINUS);
const C = 200, U = 200 / 4.6, X = (x) => C + U * x, Y = (y) => C - U * y, LIM = 4;
const snap = (x) => Math.max(-LIM, Math.min(LIM, Math.round(x * 10) / 10)) + 0;
const NAME = { v: 'v', w: 'w' };
// An arrow from (x0, y0) to (x1, y1) in view coordinates; the head is solid even on a dashed shaft.
const arrow = (x0, y0, x1, y1, c, w, hl, dash = '') => {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 0.5) return '';
  const ux = dx / L, uy = dy / L, h = Math.min(hl, 0.7 * L), bx = x1 - ux * h, by = y1 - uy * h, hw = 0.4 * h;
  return `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`
    + `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${(bx - uy * hw).toFixed(1)} ${(by + ux * hw).toFixed(1)}L${(bx + uy * hw).toFixed(1)} ${(by - ux * hw).toFixed(1)}z" fill="${c}"/>`;
};
// A label for the tip p of a vector: the middle of its box (w by h) lies in the direction of the vector turned by
// `turn` degrees (anticlockwise), `clear` view units beyond the tip, and is held inside the view. The place
// changes continuously with p and turn, so a label follows a dragged tip without a jump.
const label = (p, t, cls, big, turn, clear) => {
  const L = Math.hypot(p[0], p[1]); if (L < 1e-9) return '';
  const fs = big ? 23 : 17, w = t.replace(/<[^>]+>/g, '').length * 0.55 * fs, h = fs, c = Math.cos(turn * Math.PI / 180), sn = Math.sin(turn * Math.PI / 180);
  const d = [(p[0] * c - p[1] * sn) / L, -(p[0] * sn + p[1] * c) / L], r = clear + Math.abs(d[0]) * w / 2 + Math.abs(d[1]) * h / 2;   // d on the screen, y down
  const x = Math.min(396 - w / 2, Math.max(4 + w / 2, X(p[0]) + d[0] * r)), y = Math.min(396 - h / 2, Math.max(4 + h / 2, Y(p[1]) + d[1] * r));
  return `<text class="lab ${cls}" x="${x.toFixed(1)}" y="${(y + 0.34 * fs).toFixed(1)}" text-anchor="middle">${t}</text>`;
};
// The label of v keeps to the right of its arrow and the label of w to the left (side = -1, +1). While the other
// vector o passes close by on that side, the label swings forward out of its way and back: by `turn` degrees
// from the direction of p, a continuous function of the angle between the two.
const turnOf = (p, o, side) => {
  const q = side * Math.atan2(p[0] * o[1] - p[1] * o[0], p[0] * o[0] + p[1] * o[1]) * 180 / Math.PI;   // angle from p to o, positive on the label's side
  const dodge = Math.hypot(o[0], o[1]) < 1e-9 || q <= 0 ? 0 : q < 20 ? q / 20 : q < 55 ? (55 - q) / 35 : 0;
  return side * (90 - 60 * dodge);
};
class LinCombinations extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' }), big = this.hasAttribute('slide');
    this.s = { v: [2, 1], w: [-1, 1.5], a: 1.5, b: 1 };
    const handle = (k) => `<g class="h" data-k="${k}" tabindex="0" role="button" aria-roledescription="draggable point"><circle class="hit" r="${big ? 26 : 20}"/><circle class="ring" r="${big ? 15 : 11}"/><circle class="dot" r="${big ? 8.5 : 6}" fill="var(${k === 'v' ? '--acc' : '--c2'})"/></g>`;
    r.innerHTML = `<style>${CSS}</style><div class="wrap">
      <svg class="plot" viewBox="0 0 400 400" role="group" aria-label="The plane with the vectors v, w and a v + b w"><svg class="clip" x="0" y="0" width="400" height="400" viewBox="0 0 400 400"><g class="grid"></g><g class="arr"></g></svg><g class="labs"></g>${handle('v')}${handle('w')}</svg>
      <div class="ctl"><label><i>a</i><input type="range" data-k="a" min="-3" max="3" step="0.1" aria-label="Coefficient a of v"><output></output></label>
      <label><i>b</i><input type="range" data-k="b" min="-3" max="3" step="0.1" aria-label="Coefficient b of w"><output></output></label>
      <div class="out" aria-live="polite"></div></div></div>`;
    r.querySelectorAll('input').forEach((i) => i.addEventListener('input', () => { this.s[i.dataset.k] = +i.value; this.draw(); }));
    const svg = r.querySelector('svg.plot');
    const at = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [(p.x - C) / U, (C - p.y) / U]; };
    r.querySelectorAll('.h').forEach((h) => {
      const k = h.dataset.k; let off = [0, 0];   // from the pointer to the tip, fixed when the handle is pressed
      h.addEventListener('pointerdown', (e) => { e.preventDefault(); h.classList.add('ptr'); h.focus(); h.setPointerCapture(e.pointerId); const p = at(e), q = this.s[k]; off = [q[0] - p[0], q[1] - p[1]]; });
      h.addEventListener('pointermove', (e) => { if (!h.hasPointerCapture(e.pointerId)) return; const m = at(e), p = [snap(m[0] + off[0]), snap(m[1] + off[1])], q = this.s[k]; if (p[0] !== q[0] || p[1] !== q[1]) { this.s[k] = p; this.draw(); } });
      h.addEventListener('blur', () => h.classList.remove('ptr'));
      // touch-action on an SVG child is not honoured by every browser: stop the page pan here instead.
      h.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
      const end = (e) => { if (h.hasPointerCapture(e.pointerId)) h.releasePointerCapture(e.pointerId); };
      h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
      h.addEventListener('keydown', (e) => {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return;
        e.preventDefault(); h.classList.remove('ptr'); const q = this.s[k]; this.s[k] = [snap(q[0] + 0.1 * d[0]), snap(q[1] + 0.1 * d[1])]; this.draw();
      });
    });
    this.draw();
    const sync = () => this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  disconnectedCallback() { this.mo?.disconnect(); }
  draw() {
    const { v, w, a, b } = this.s, r = this.shadowRoot, big = this.hasAttribute('slide');
    const det = v[0] * w[1] - v[1] * w[0], lv = Math.hypot(...v), lw = Math.hypot(...w), indep = Math.abs(det) >= 0.005;   // dragged entries are multiples of 0.1: a determinant that is not 0 is at least 0.01
    const av = [a * v[0], a * v[1]], res = [av[0] + b * w[0], av[1] + b * w[1]];
    r.querySelectorAll('input').forEach((i) => { i.value = this.s[i.dataset.k]; i.nextElementSibling.textContent = f(this.s[i.dataset.k]); });
    // Faint axes with integer ticks, then the grid of whole-number combinations (or the line they collapse to).
    let g = `<path d="M${X(-4.6)} ${C}H${X(4.6)}M${C} ${Y(-4.6)}V${Y(4.6)}" stroke="var(--dim)" stroke-opacity=".55" stroke-width="${big ? 1.4 : 1}"/>`;
    for (let k = -4; k <= 4; k++) if (k) g += `<path d="M${X(k)} ${C - 3}v6M${C - 3} ${Y(k)}h6" stroke="var(--dim)" stroke-opacity=".55"/>`;
    for (const k of [-4, -2, 2, 4]) g += `<text class="d" x="${X(k)}" y="${C + 16}" text-anchor="middle">${f(k, 0)}</text><text class="d" x="${C - 7}" y="${Y(k) + 4}" text-anchor="end">${f(k, 0)}</text>`;
    const line = (p, d, T) => `M${X(p[0] - d[0] * T).toFixed(1)} ${Y(p[1] - d[1] * T).toFixed(1)}L${X(p[0] + d[0] * T).toFixed(1)} ${Y(p[1] + d[1] * T).toFixed(1)}`;
    if (indep) {
      let d = '';
      for (let m = -6; m <= 6; m++) d += line([m * v[0], m * v[1]], w, 40 / lw) + line([m * w[0], m * w[1]], v, 40 / lv);
      g += `<path d="${d}" stroke="var(--hair)" stroke-width="${big ? 1.4 : 1}" fill="none"/>`;
    } else if (Math.max(lv, lw) > 1e-9) {
      g += `<path d="${line([0, 0], lv >= lw ? v : w, 40 / Math.max(lv, lw))}" stroke="var(--dim)" stroke-width="${big ? 3 : 2}" stroke-opacity=".7"/>`;
    } else g += `<circle cx="${C}" cy="${C}" r="${big ? 6 : 4.5}" fill="var(--dim)"/>`;
    r.querySelector('.grid').innerHTML = g;
    // a v dashed, then b w dashed from its tip, the result solid; v and w on top.
    const sw = big ? 4 : 2.4, hl = big ? 19 : 13, dash = big ? '9 6' : '6 4';
    r.querySelector('.arr').innerHTML = arrow(C, C, X(av[0]), Y(av[1]), 'var(--acc)', sw * 0.8, hl * 0.85, dash)
      + arrow(X(av[0]), Y(av[1]), X(res[0]), Y(res[1]), 'var(--c2)', sw * 0.8, hl * 0.85, dash)
      + arrow(C, C, X(res[0]), Y(res[1]), 'var(--fg)', sw * 1.1, hl * 1.1)
      + arrow(C, C, X(v[0]), Y(v[1]), 'var(--acc)', sw, hl) + arrow(C, C, X(w[0]), Y(w[1]), 'var(--c2)', sw, hl);
    const inView = (p) => Math.abs(p[0]) < 4.2 && Math.abs(p[1]) < 4.2;
    const clear = (big ? 8.5 : 6) + 5;   // the handle and a gap
    r.querySelector('.labs').innerHTML = label(v, 'v', 'v', big, turnOf(v, w, -1), clear) + label(w, 'w', 'w', big, turnOf(w, v, 1), clear)
      + (inView(res) && Math.hypot(res[0] - v[0], res[1] - v[1]) > 0.6 && Math.hypot(res[0] - w[0], res[1] - w[1]) > 0.6 ? label(res, '<tspan font-weight="400">a</tspan>v + <tspan font-weight="400">b</tspan>w', 'r', big, 0, 7) : '');
    r.querySelectorAll('.h').forEach((h) => {
      const p = this.s[h.dataset.k];
      h.setAttribute('transform', `translate(${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)})`);
      h.setAttribute('aria-label', `Tip of ${NAME[h.dataset.k]} at (${f(p[0])}, ${f(p[1])}). Arrow keys move it by 0.1.`);
    });
    const say = indep ? 'are independent: their span is the whole plane'
      : Math.max(lv, lw) > 1e-9 ? 'lie on one line: their span is that line' : 'are both zero: their span is the point 0';
    r.querySelector('.out').innerHTML = `<span class="vw"><b class="vec">v</b> = (${f(v[0])}, ${f(v[1])})</span><span class="vw"><b class="vec">w</b> = (${f(w[0])}, ${f(w[1])})</span>`
      + `<span class="res"><i>a</i>&#8202;<b class="vec">v</b> + <i>b</i>&#8202;<b class="vec">w</b> = (${f(res[0])}, ${f(res[1])})</span>`
      + `<span class="sp"><b class="vec">v</b> and <b class="vec">w</b> ${say}</span>`;
  }
}
if (globalThis.customElements && !customElements.get('lin-combinations')) customElements.define('lin-combinations', LinCombinations);
export default { render({ el }) { el.append(document.createElement('lin-combinations')); } };
