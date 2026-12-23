// The determinant of a 2 x 2 matrix as the signed area of the parallelogram with its columns as sides: the custom
// element <lin-determinant>. No framework: the notes page loads it through MyST's widget interface (render({el})),
// a slide uses the tag itself. The unit square is drawn dashed; the parallelogram is its image under A. Its fill
// has one colour when det A > 0 (the turn from a1 to a2 is counterclockwise) and another when det A < 0. The plane
// carries two hairline axes with a tick at every unit and nothing else; the numbers are in the readout.
const CSS = `
:host{color-scheme:light;display:block;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){color-scheme:dark;--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.wrap{display:flex;flex-wrap:wrap;align-items:center;gap:12px 26px}
svg.plot{flex:1 1 300px;max-width:430px;height:auto;display:block;overflow:visible;user-select:none;-webkit-user-select:none}
svg.clip{overflow:hidden} text{fill:var(--fg);font-size:13px}
.lab{font:italic 700 17px var(--tb-serif,Georgia,serif)} .lab.a{fill:var(--acc)} .lab.b{fill:var(--c2)}
.h{cursor:grab;touch-action:none;outline:none} .h:active{cursor:grabbing} .hit{fill:transparent} .ring{fill:none;stroke:none}
.h:focus:not(.ptr) .ring{stroke:var(--fg);stroke-width:1.5;stroke-dasharray:3 3}
.ctl{flex:1 1 240px;min-width:0}
.mat{display:flex;align-items:center;gap:10px;font-variant-numeric:tabular-nums}
.mat table{font-size:inherit;border-collapse:separate;border-spacing:0;border-left:1.6px solid var(--fg);border-right:1.6px solid var(--fg);border-radius:12px/50%;padding:2px 4px}
.mat td{padding:1px 8px;text-align:right;min-width:2.6em} .mat td.a{color:var(--acc)} .mat td.b{color:var(--c2)}
i{font-family:var(--tb-serif,Georgia,serif)}
.out{display:flex;flex-direction:column;gap:4px;margin-top:12px;font-variant-numeric:tabular-nums}
.out .res{font-weight:600} .out .sp{color:var(--dim);min-height:4.2em} .out .sh{display:none}
/* <lin-determinant slide>: for a lecture room. Larger strokes, each readout on one line; no text under 16 px at 980 px width. */
:host([slide]){font-size:23px} :host([slide]) svg.plot{flex:0 0 400px;max-width:400px} :host([slide]) .wrap{flex-wrap:nowrap}
:host([slide]) .lab{font-size:23px} :host([slide]) .out{gap:10px;margin-top:20px} :host([slide]) .out .res{font-size:28px}
:host([slide]) .out .lg{display:none} :host([slide]) .out .sh{display:inline} :host([slide]) .out .sp{min-height:0;font-size:21px;white-space:nowrap}`;
const MINUS = '\u2212';
const f = (x, n = 2) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('-', MINUS);
const C = 200, U = 200 / 3.6, X = (x) => C + U * x, Y = (y) => C - U * y, LIM = 3.2;
const snap = (x) => Math.max(-LIM, Math.min(LIM, Math.round(x * 10) / 10)) + 0;
const arrow = (x0, y0, x1, y1, c, w, hl) => {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 0.5) return '';
  const ux = dx / L, uy = dy / L, h = Math.min(hl, 0.7 * L), bx = x1 - ux * h, by = y1 - uy * h, hw = 0.4 * h;
  return `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${c}" stroke-width="${w}"/>`
    + `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${(bx - uy * hw).toFixed(1)} ${(by + ux * hw).toFixed(1)}L${(bx + uy * hw).toFixed(1)} ${(by - ux * hw).toFixed(1)}z" fill="${c}"/>`;
};
// A label for the tip p of a column: the middle of its box (w by h) lies in the direction of the column turned by
// `turn` degrees (anticlockwise), `clear` view units beyond the tip. The place changes continuously with p and
// turn, so a label follows a dragged tip without a jump. It may reach a few units past the edge of the view.
const label = (p, t, cls, big, turn, clear) => {
  const L = Math.hypot(p[0], p[1]); if (L < 1e-9) return '';
  const fs = big ? 23 : 17, w = 1.15 * fs, h = fs, c = Math.cos(turn * Math.PI / 180), sn = Math.sin(turn * Math.PI / 180);
  const d = [(p[0] * c - p[1] * sn) / L, -(p[0] * sn + p[1] * c) / L], r = clear + Math.abs(d[0]) * w / 2 + Math.abs(d[1]) * h / 2;   // d on the screen, y down
  const x = Math.min(408 - w / 2, Math.max(w / 2 - 8, X(p[0]) + d[0] * r)), y = Math.min(408 - h / 2, Math.max(h / 2 - 8, Y(p[1]) + d[1] * r));
  return `<text class="lab ${cls}" x="${(x - 0.1 * fs).toFixed(1)}" y="${(y + 0.3 * fs).toFixed(1)}" text-anchor="middle">${t}</text>`;
};
// The label of a column stands beside its tip, at a right angle to the column and outside the parallelogram: on
// the far side from the other column o. With side s = -1 for a1 and +1 for a2 that is the clockwise side of a1 and
// the anticlockwise side of a2 while det A > 0. q is the angle from p to o, counted positive towards the side s.
// When o crosses p (q = 0, the flat parallelogram) the label is still at a right angle, clear of the line; in the
// next 25 degrees it swings round the tip to the other side. Near q = 180 degrees it stands straight beyond the tip.
// The turn is a continuous function of q, so a label follows a dragged tip without a jump.
const turnOf = (p, o, s) => {
  if (Math.hypot(o[0], o[1]) < 1e-9) return 90 * s;
  const q = s * Math.atan2(p[0] * o[1] - p[1] * o[0], p[0] * o[0] + p[1] * o[1]) * 180 / Math.PI;
  return s * (q < -155 ? 3.6 * (180 + q) : q <= 0 ? 90 : q < 25 ? 90 - 7.2 * q : q <= 155 ? -90 : -3.6 * (180 - q));
};
class LinDeterminant extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' }), big = this.hasAttribute('slide');
    this.s = { a: [2, 0.5], b: [0.7, 1.6] };
    const handle = (k) => `<g class="h" data-k="${k}" tabindex="0" role="button" aria-roledescription="draggable point"><circle class="hit" r="${big ? 26 : 20}"/><circle class="ring" r="${big ? 15 : 11}"/><circle class="dot" r="${big ? 8.5 : 6}" fill="var(${k === 'a' ? '--acc' : '--c2'})"/></g>`;
    r.innerHTML = `<style>${CSS}</style><div class="wrap">
      <svg class="plot" viewBox="0 0 400 400" role="group" aria-label="The plane with the unit square and the parallelogram with the columns of A as sides"><svg class="clip" x="0" y="0" width="400" height="400" viewBox="0 0 400 400"><g class="grid"></g><g class="area"></g><g class="arr"></g></svg><g class="labs"></g>${handle('a')}${handle('b')}</svg>
      <div class="ctl"><div class="mat"><i>A</i> =<table><tr><td class="a"></td><td class="b"></td></tr><tr><td class="a"></td><td class="b"></td></tr></table></div>
      <div class="out" aria-live="polite"></div></div></div>`;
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
    const { a, b } = this.s, r = this.shadowRoot, big = this.hasAttribute('slide');
    const det = a[0] * b[1] - a[1] * b[0], flat = Math.abs(det) < 0.005, col = det > 0 ? 'var(--acc)' : 'var(--c2)';
    // Two hairline axes with a tick at every unit, and the unit square dashed.
    let g = `<path d="M${X(-3.6)} ${C}H${X(3.6)}M${C} ${Y(-3.6)}V${Y(3.6)}`;
    for (let k = -3; k <= 3; k++) if (k) g += `M${X(k)} ${C - 3}v6M${C - 3} ${Y(k)}h6`;
    g += `" stroke="var(--hair)" stroke-width="${big ? 1.5 : 1.1}" fill="none"/>`;
    g += `<path d="M${X(0)} ${Y(0)}H${X(1)}V${Y(1)}H${X(0)}z" fill="none" stroke="var(--fg)" stroke-opacity=".6" stroke-width="${big ? 1.6 : 1.1}" stroke-dasharray="${big ? '7 5' : '5 4'}"/>`;
    r.querySelector('.grid').innerHTML = g;
    // The parallelogram 0, a, a + b, b, filled by the sign of det A; a short arc from a towards b shows the turn.
    const P = [[0, 0], a, [a[0] + b[0], a[1] + b[1]], b].map((p) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ');
    let ar = `<polygon points="${P}" fill="${flat ? 'none' : col}" fill-opacity=".2" stroke="${flat ? 'var(--fg)' : col}" stroke-width="${big ? 2 : 1.3}" stroke-linejoin="round"/>`;
    const la = Math.hypot(...a), lb = Math.hypot(...b);
    if (!flat && la > 0.3 && lb > 0.3) {
      const t0 = Math.atan2(a[1], a[0]); let dt = Math.atan2(b[1], b[0]) - t0; while (dt > Math.PI) dt -= 2 * Math.PI; while (dt < -Math.PI) dt += 2 * Math.PI;
      const R = Math.min(0.55, 0.45 * Math.min(la, lb)), pts = []; for (let i = 0; i <= 24; i++) { const t = t0 + dt * i / 24 * 0.85; pts.push([R * Math.cos(t), R * Math.sin(t)]); }
      // the head: a small triangle at the end of the arc, pointing along the turn (view coordinates, y down)
      const te = t0 + dt * 0.85, sg = Math.sign(dt), ex = X(R * Math.cos(te)), ey = Y(R * Math.sin(te));
      const tx = -Math.sin(te) * sg, ty = -Math.cos(te) * sg, hh = big ? 13 : 9, hw = 0.45 * hh;
      ar += `<polyline points="${pts.map((p) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ')}" fill="none" stroke="var(--fg)" stroke-width="${big ? 2 : 1.3}"/>`
        + `<path d="M${(ex + tx * hh).toFixed(1)} ${(ey + ty * hh).toFixed(1)}L${(ex - ty * hw).toFixed(1)} ${(ey + tx * hw).toFixed(1)}L${(ex + ty * hw).toFixed(1)} ${(ey - tx * hw).toFixed(1)}z" fill="var(--fg)"/>`;
    }
    r.querySelector('.area').innerHTML = ar;
    const sw = big ? 4 : 2.4, hl = big ? 19 : 13;
    r.querySelector('.arr').innerHTML = arrow(C, C, X(a[0]), Y(a[1]), 'var(--acc)', sw, hl) + arrow(C, C, X(b[0]), Y(b[1]), 'var(--c2)', sw, hl);
    const clear = (big ? 8.5 : 6) + 5;   // the handle and a gap
    r.querySelector('.labs').innerHTML = label(a, 'a<tspan dy="4" font-size=".7em">1</tspan>', 'a', big, turnOf(a, b, -1), clear) + label(b, 'a<tspan dy="4" font-size=".7em">2</tspan>', 'b', big, turnOf(b, a, 1), clear);
    r.querySelectorAll('.h').forEach((h) => {
      const p = this.s[h.dataset.k];
      h.setAttribute('transform', `translate(${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)})`);
      h.setAttribute('aria-label', `Tip of column ${h.dataset.k === 'a' ? 1 : 2} at (${f(p[0], 1)}, ${f(p[1], 1)}). Arrow keys move it by 0.1.`);
    });
    const td = r.querySelectorAll('td'); td[0].textContent = f(a[0], 1); td[1].textContent = f(b[0], 1); td[2].textContent = f(a[1], 1); td[3].textContent = f(b[1], 1);
    // The sentence in full for the notes, and short enough for one line on a slide.
    const [say, short] = flat ? ['The columns lie on one line: the parallelogram is flat.', 'the columns lie on one line']
      : det > 0 ? ['The turn from the first column to the second is counterclockwise: orientation kept.', 'counterclockwise: orientation kept']
        : ['The turn from the first column to the second is clockwise: orientation reversed.', 'clockwise: orientation reversed'];
    r.querySelector('.out').innerHTML = `<span class="res">det <i>A</i> = ${f(det)}</span><span>area = ${f(Math.abs(det))}, the unit square had 1</span><span class="sp"><span class="lg">${say}</span><span class="sh">${short}</span></span>`;
  }
}
if (globalThis.customElements && !customElements.get('lin-determinant')) customElements.define('lin-determinant', LinDeterminant);
export default { render({ el }) { el.append(document.createElement('lin-determinant')); } };
