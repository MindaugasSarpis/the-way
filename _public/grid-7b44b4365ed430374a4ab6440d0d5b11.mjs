// A 2 x 2 matrix acting on the plane: the custom element <lin-grid>. No framework: the notes page loads it
// through MyST's widget interface (render({el})), a slide uses the tag itself. The two handles are the images of
// e1 and e2, the columns of the matrix. The faint grid is the plane before the map, the drawn grid its image,
// the shaded parallelogram the image of the unit square. When the columns lie on one line the image collapses
// onto that line, which is drawn and labelled, and so is the kernel: a line (it can be the image line itself), or
// the whole plane for the zero matrix. Presets: rotation, shear, reflection, projection, boost (beta).
const CSS = `
:host{color-scheme:light;display:block;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--c3:var(--tb-c3,#2f7048);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){color-scheme:dark;--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--c3:#8ff2b0;--hair:#343b44}
.wrap{display:flex;flex-wrap:wrap;align-items:center;gap:12px 26px}
svg.plot{flex:1 1 300px;max-width:430px;height:auto;display:block;overflow:visible;user-select:none;-webkit-user-select:none}
svg.clip{overflow:hidden} text{fill:var(--fg);font-size:13px} .d{fill:var(--dim);font-size:11px}
.lab{font:italic 400 17px var(--tb-serif,Georgia,serif)} .lab .e{font-style:normal;font-weight:700} .lab .s{font-style:normal;font-size:75%}
.lab.a{fill:var(--acc)} .lab.b{fill:var(--c2)} .lab.k{fill:var(--c3)} .lab.i{fill:var(--acc)}
.h{cursor:grab;touch-action:none;outline:none} .h:active{cursor:grabbing} .hit{fill:transparent} .ring{fill:none;stroke:none}
.h:focus-visible .ring{stroke:var(--fg);stroke-width:1.5;stroke-dasharray:3 3}
.ctl{flex:1 1 240px;min-width:0}
.btns{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
button{font:inherit;color:var(--fg);background:transparent;border:1px solid var(--hair);border-radius:3px;padding:3px 10px;cursor:pointer}
button:hover{border-color:var(--dim)} button.on{border-color:var(--acc);color:var(--acc)} button:focus-visible{outline:1.5px dashed var(--fg);outline-offset:2px}
label{display:grid;grid-template-columns:1.4em 1fr 3.6em;gap:10px;align-items:center;min-height:34px}
label output{text-align:right;font-variant-numeric:tabular-nums} input{width:100%;accent-color:var(--acc)}
i{font-family:var(--tb-serif,Georgia,serif)} b.vec{font-family:var(--tb-serif,Georgia,serif);font-weight:700}
.mat{display:inline-grid;grid-template-columns:auto auto;gap:0 14px;padding:2px 8px;border-left:1.2px solid var(--fg);border-right:1.2px solid var(--fg);border-radius:7px/50%;font-variant-numeric:tabular-nums;text-align:right;vertical-align:middle}
.mat .c1{color:var(--acc)} .mat .c2{color:var(--c2)}
.out{display:flex;flex-direction:column;gap:4px;margin-top:10px;font-variant-numeric:tabular-nums}
.out .st{color:var(--dim)} .out .ar{color:var(--dim)}
/* <lin-grid slide>: for a lecture room. Larger strokes, no tick numbers; no text under 16 px at 980 px width. */
:host([slide]){font-size:21px} :host([slide]) svg.plot{flex:0 0 380px;max-width:380px} :host([slide]) .wrap{flex-wrap:nowrap}
:host([slide]) .d,:host([slide]) .out .ar{display:none} :host([slide]) .lab{font-size:23px}
:host([slide]) label{grid-template-columns:1.2em 1fr 3.4em;min-height:44px} :host([slide]) button{padding:4px 12px}
:host([slide]) .out{gap:8px;margin-top:12px}`;
const MINUS = '\u2212';
const f = (x, n = 2) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('-', MINUS);
const C = 200, U = 200 / 4.6, X = (x) => C + U * x, Y = (y) => C - U * y, LIM = 4;
const snap = (x) => Math.max(-LIM, Math.min(LIM, Math.round(x * 10) / 10)) + 0;
const arrow = (x0, y0, x1, y1, c, w, hl, dash = '') => {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 0.5) return '';
  const ux = dx / L, uy = dy / L, h = Math.min(hl, 0.7 * L), bx = x1 - ux * h, by = y1 - uy * h, hw = 0.4 * h;
  return `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`
    + `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${(bx - uy * hw).toFixed(1)} ${(by + ux * hw).toFixed(1)}L${(bx + uy * hw).toFixed(1)} ${(by - ux * hw).toFixed(1)}z" fill="${c}"/>`;
};
// The label of a column at its tip, on the side away from the other column; kept inside the view.
const label = (p, o, t, cls, big) => {
  const L = Math.hypot(p[0], p[1]); if (L < 1e-9) return '';
  const u = [p[0] / L, p[1] / L], fs = big ? 23 : 17;
  let n = [-u[1], u[0]]; if (n[0] * o[0] + n[1] * o[1] > 0) n = [-n[0], -n[1]];
  const sx = X(p[0] + n[0] * 0.45 + u[0] * 0.15), sy = Y(p[1] + n[1] * 0.45 + u[1] * 0.15) + 0.35 * fs;
  const anchor = n[0] > 0.35 ? 'start' : n[0] < -0.35 ? 'end' : 'middle', w = t.replace(/<[^>]+>/g, '').length * 0.52 * fs;
  const sh = anchor === 'start' ? 0 : anchor === 'end' ? w : w / 2;
  return `<text class="lab ${cls}" x="${Math.min(396 - w + sh, Math.max(4 + sh, sx)).toFixed(1)}" y="${Math.min(396, Math.max(fs, sy)).toFixed(1)}" text-anchor="${anchor}">${t}</text>`;
};
const COL = (n) => `A<tspan class="e">e</tspan><tspan class="s" dy="0.28em">${n}</tspan>`;
const boost = (b) => { const g = 1 / Math.sqrt(1 - b * b); return [[g, -g * b], [-g * b, g]]; };
const PRESETS = {
  rotation: () => { const t = Math.PI / 6; return [[Math.cos(t), Math.sin(t)], [-Math.sin(t), Math.cos(t)]]; },
  shear: () => [[1, 0], [1, 1]], reflection: () => [[1, 0], [0, -1]], projection: () => [[1, 0], [0, 0]],
};
class LinGrid extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' }), big = this.hasAttribute('slide');
    this.s = { a: [1.5, 0.5], b: [-0.5, 1.2], beta: 0.6, mode: '' };   // a, b: the columns A e1, A e2
    const handle = (k) => `<g class="h" data-k="${k}" tabindex="0" role="button" aria-roledescription="draggable point"><circle class="hit" r="${big ? 26 : 20}"/><circle class="ring" r="${big ? 15 : 11}"/><circle class="dot" r="${big ? 7.5 : 5}" fill="var(${k === 'a' ? '--acc' : '--c2'})"/></g>`;
    r.innerHTML = `<style>${CSS}</style><div class="wrap">
      <svg class="plot" viewBox="0 0 400 400" role="group" aria-label="The plane, a square grid and its image under the matrix"><svg class="clip" x="0" y="0" width="400" height="400" viewBox="0 0 400 400"><g class="grid"></g><g class="arr"></g></svg><g class="labs"></g>${handle('a')}${handle('b')}</svg>
      <div class="ctl"><div class="btns">${['rotation', 'shear', 'reflection', 'projection', 'boost'].map((m) => `<button data-m="${m}">${m}</button>`).join('')}</div>
      <label><i>β</i><input type="range" min="-0.9" max="0.9" step="0.05" aria-label="Velocity beta of the boost"><output></output></label>
      <div class="out" aria-live="polite"></div></div></div>`;
    r.querySelectorAll('button').forEach((bt) => bt.addEventListener('click', () => {
      const m = bt.dataset.m, M = m === 'boost' ? boost(this.s.beta) : PRESETS[m]();
      this.s.a = M[0].slice(); this.s.b = M[1].slice(); this.s.mode = m; this.draw();
    }));
    const inp = r.querySelector('input');
    inp.addEventListener('input', () => { this.s.beta = +inp.value; const M = boost(this.s.beta); this.s.a = M[0]; this.s.b = M[1]; this.s.mode = 'boost'; this.draw(); });
    const svg = r.querySelector('svg.plot');
    const at = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [snap((p.x - C) / U), snap((C - p.y) / U)]; };
    r.querySelectorAll('.h').forEach((h) => {
      const k = h.dataset.k;
      const set = (p) => { this.s[k] = p; this.s.mode = ''; this.draw(); };
      h.addEventListener('pointerdown', (e) => { e.preventDefault(); h.focus(); h.setPointerCapture(e.pointerId); set(at(e)); });
      h.addEventListener('pointermove', (e) => { if (!h.hasPointerCapture(e.pointerId)) return; const p = at(e), q = this.s[k]; if (p[0] !== q[0] || p[1] !== q[1]) set(p); });
      h.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
      const end = (e) => { if (h.hasPointerCapture(e.pointerId)) h.releasePointerCapture(e.pointerId); };
      h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
      h.addEventListener('keydown', (e) => {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return;
        e.preventDefault(); const q = this.s[k]; set([snap(q[0] + 0.1 * d[0]), snap(q[1] + 0.1 * d[1])]);
      });
    });
    this.draw();
    const sync = () => this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  disconnectedCallback() { this.mo?.disconnect(); }
  draw() {
    const { a, b, beta, mode } = this.s, r = this.shadowRoot, big = this.hasAttribute('slide');
    const det = a[0] * b[1] - a[1] * b[0], la = Math.hypot(...a), lb = Math.hypot(...b), full = Math.abs(det) >= 0.005;   // dragged entries are multiples of 0.1: a determinant that is not 0 is at least 0.01
    const M = (p) => [a[0] * p[0] + b[0] * p[1], a[1] * p[0] + b[1] * p[1]];
    r.querySelectorAll('button').forEach((bt) => bt.classList.toggle('on', bt.dataset.m === mode));
    const inp = r.querySelector('input'); inp.value = beta; inp.nextElementSibling.textContent = f(beta);
    // The plane before the map: faint square grid and axes, the unit square shaded grey.
    let g = '';
    for (let k = -5; k <= 5; k++) g += `<path d="M${X(k)} ${Y(-5)}V${Y(5)}M${X(-5)} ${Y(k)}H${X(5)}" stroke="var(--hair)" stroke-width="${big ? 1.3 : 1}"/>`;
    g += `<path d="M${X(-4.6)} ${C}H${X(4.6)}M${C} ${Y(-4.6)}V${Y(4.6)}" stroke="var(--dim)" stroke-opacity=".55" stroke-width="${big ? 1.4 : 1}"/>`;
    for (const k of [-4, -2, 2, 4]) g += `<text class="d" x="${X(k)}" y="${C + 16}" text-anchor="middle">${f(k, 0)}</text><text class="d" x="${C - 7}" y="${Y(k) + 4}" text-anchor="end">${f(k, 0)}</text>`;
    g += `<path d="M${X(0)} ${Y(0)}H${X(1)}V${Y(1)}H${X(0)}z" fill="var(--dim)" fill-opacity=".16"/>`;
    // The image: grid lines A(k, t) and A(t, k), and the image of the unit square.
    const seg = (p, q) => `M${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}L${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)}`;
    let d = '';
    for (let k = -12; k <= 12; k++) d += seg(M([k, -12]), M([k, 12])) + seg(M([-12, k]), M([12, k]));
    g += `<path d="${d}" stroke="var(--acc)" stroke-opacity=".55" stroke-width="${big ? 1.4 : 1}" fill="none"/>`;
    const sq = [[0, 0], [1, 0], [1, 1], [0, 1]].map(M);
    g += `<path d="M${sq.map((p) => `${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('L')}z" fill="var(--acc)" fill-opacity=".25"/>`;
    // A singular matrix: the image is a line (or the origin), and the kernel is drawn.
    let ker = null, img = null;
    if (!full) {
      const r1 = [a[0], b[0]], r2 = [a[1], b[1]], n1 = Math.hypot(...r1), n2 = Math.hypot(...r2);
      if (Math.max(n1, n2) > 1e-9) { const rr = n1 >= n2 ? r1 : r2; ker = [rr[1], -rr[0]]; if (ker[0] < -1e-9 || (Math.abs(ker[0]) < 1e-9 && ker[1] < 0)) ker = [-ker[0], -ker[1]]; const m = Math.max(Math.abs(ker[0]), Math.abs(ker[1])); ker = [ker[0] / m, ker[1] / m]; }
      const ku = ker && [ker[0] / Math.hypot(...ker), ker[1] / Math.hypot(...ker)];
      // the image: the line of the longer column, drawn under the kernel so that both show when they are one line
      if (ker) { img = la >= lb ? [a[0] / la, a[1] / la] : [b[0] / lb, b[1] / lb]; g += `<path d="${seg([-12 * img[0], -12 * img[1]], [12 * img[0], 12 * img[1]])}" stroke="var(--acc)" stroke-width="${big ? 3 : 2}"/>`; }
      if (ker) g += `<path d="${seg([-12 * ku[0], -12 * ku[1]], [12 * ku[0], 12 * ku[1]])}" stroke="var(--c3)" stroke-width="${big ? 3 : 2}" stroke-dasharray="${big ? '10 6' : '7 4'}"/>`;
      else g += `<rect x="0" y="0" width="400" height="400" fill="var(--c3)" fill-opacity=".1"/>`;   // the zero matrix: the kernel is the whole plane
    }
    r.querySelector('.grid').innerHTML = g;
    const sw = big ? 4 : 2.4, hl = big ? 19 : 13;
    r.querySelector('.arr').innerHTML = arrow(C, C, X(a[0]), Y(a[1]), 'var(--acc)', sw, hl) + arrow(C, C, X(b[0]), Y(b[1]), 'var(--c2)', sw, hl);
    const ku = ker && [ker[0] / Math.hypot(...ker), ker[1] / Math.hypot(...ker)];
    // "kernel" at the upper end of its line and "image" at the lower end of its own, so that they stay apart on one line
    const end = (u, up, t, cls) => {
      const o = u[1] > 1e-9 || (Math.abs(u[1]) <= 1e-9 && u[0] > 0) ? 1 : -1, s = o * (up ? 3.3 : -3.3), fs = big ? 23 : 17;
      let n = [-u[1], u[0]]; if (n[1] < -1e-9 || (Math.abs(n[1]) <= 1e-9 && n[0] < 0)) n = [-n[0], -n[1]];        // the normal that points up: the label stands beside its line
      const anchor = n[0] > 0.35 ? 'start' : n[0] < -0.35 ? 'end' : 'middle', d = (anchor === 'middle' ? 0.3 : 0.24) * fs / 17 * (big ? 0.85 : 1);
      return `<text class="lab ${cls}" x="${X(s * u[0] + d * n[0]).toFixed(1)}" y="${(Y(s * u[1] + d * n[1]) + (anchor === 'middle' ? 0 : 0.32 * fs)).toFixed(1)}" text-anchor="${anchor}">${t}</text>`; };
    const kl = ker ? end(ku, true, 'kernel', 'k') : '', il = img ? end(img, false, 'image', 'i') : '';
    r.querySelector('.labs').innerHTML = label(a, b, COL(1), 'a', big) + label(b, a, COL(2), 'b', big) + kl + il;
    r.querySelectorAll('.h').forEach((h) => {
      const p = this.s[h.dataset.k];
      h.setAttribute('transform', `translate(${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)})`);
      h.setAttribute('aria-label', `Image of e${h.dataset.k === 'a' ? 1 : 2} at (${f(p[0])}, ${f(p[1])}). Arrow keys move it by 0.1.`);
    });
    const say = full ? 'Columns independent: the image is the whole plane, the kernel only 0.'
      : ker ? `Columns on one line: the image is a line, the kernel the line through (${f(ker[0])}, ${f(ker[1])}).`
      : 'The zero matrix: the image is 0, the kernel the whole plane.';
    r.querySelector('.out').innerHTML = `<span><i>A</i> = <span class="mat"><span class="c1">${f(a[0])}</span><span class="c2">${f(b[0])}</span><span class="c1">${f(a[1])}</span><span class="c2">${f(b[1])}</span></span></span>`
      + `<span class="ar">area of the image of the unit square: ${f(Math.abs(det))}</span><span class="st">${say}</span>`;
  }
}
if (globalThis.customElements && !customElements.get('lin-grid')) customElements.define('lin-grid', LinGrid);
export default { render({ el }) { el.append(document.createElement('lin-grid')); } };
