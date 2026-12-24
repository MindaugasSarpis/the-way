// A small loop in a planar field: the custom element <m3-loop>. No framework: the notes page loads it through MyST's
// widget interface (render({el})), a slide uses the tag itself. The reader picks a field, drags the loop (a square or a
// circle) by its centre and resizes it by the handle on its edge. On the loop the field is drawn again, as arrows that
// start on it (the grid arrows inside the loop and next to it are left out): where they point out of the loop there is flux, where they run along it there is circulation. Shown
// beside the picture: the outward flux through the loop and the circulation around it (counterclockwise), each
// divided by the enclosed area, with div F and (curl F)_z at the centre; under each pair a scale on which the value of
// the loop (dot) runs into the value at the centre (bar) as the loop shrinks. Both integrals are computed numerically
// along the loop (Gauss-Legendre, 8 nodes on each of 512 pieces, enough for 3 decimals when the origin of the
// vortex field is 0.03 from the largest loop).
const CSS = `
:host{display:block;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.wrap{display:flex;flex-wrap:wrap;align-items:center;gap:12px 26px}
svg.plot{flex:1 1 280px;max-width:430px;min-width:0;height:auto;display:block;overflow:visible;user-select:none;-webkit-user-select:none}
svg.clip{overflow:hidden}
.h{cursor:grab;touch-action:none;outline:none} .h:active{cursor:grabbing} .hit{fill:transparent} .ring{fill:none;stroke:none}
.h:focus-visible .ring{stroke:var(--fg);stroke-width:1.5;stroke-dasharray:3 3}
.ctl{flex:1 1 240px;min-width:0}
.row{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
button{font:inherit;color:var(--fg);background:transparent;border:1px solid var(--hair);border-radius:6px;padding:2px 9px;cursor:pointer}
button[aria-pressed="true"]{border-color:var(--acc);color:var(--acc);font-weight:600}
button:focus-visible,input:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
label{display:grid;grid-template-columns:3em 1fr 3.4em;gap:10px;align-items:center;min-height:34px}
label output{text-align:right;font-variant-numeric:tabular-nums} input{width:100%;accent-color:var(--acc)}
i{font-family:var(--tb-serif,Georgia,serif)} b.vec{font-family:var(--tb-serif,Georgia,serif);font-weight:700}
.out{margin-top:8px;font-variant-numeric:tabular-nums;max-width:340px} .pair + .pair{margin-top:8px}
.rw{display:grid;grid-template-columns:20px 1fr auto;align-items:center;gap:0 4px;min-height:25px} .rw .n{font-weight:600;text-align:right}
.key{justify-self:start;display:block} .key.a{width:11px;height:11px;border-radius:50%;background:var(--acc)} .key.b{width:3.5px;height:15px;margin-left:4px;background:var(--c2)}
svg.gauge{display:block;width:100%;height:auto;margin-top:1px}
.sp{color:var(--dim);margin-top:8px} .fld{color:var(--dim);margin-bottom:2px}
/* <m3-loop slide>: for a lecture room. Larger picture, strokes and text; no text under 16 px at 980 px width. */
:host([slide]){font-size:21px} :host([slide]) svg.plot{flex:0 0 400px;max-width:400px} :host([slide]) .wrap{flex-wrap:nowrap;gap:36px;align-items:center}
:host([slide]) .sp{display:none} :host([slide]) label{grid-template-columns:2.6em 1fr 2.8em;min-height:38px} :host([slide]) .row{margin-bottom:7px}
:host([slide]) button{padding:2px 10px} :host([slide]) .out{max-width:430px;margin-top:6px} :host([slide]) .rw{min-height:33px;grid-template-columns:26px 1fr auto}
:host([slide]) .rw .n{font-size:25px} :host([slide]) .key.a{width:14px;height:14px} :host([slide]) .key.b{width:4.5px;height:19px;margin-left:5px}`;
const MINUS = '\u2212';
const f = (x, n = 2) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('-', MINUS);
const C = 200, VIEW = 3.2, U = 200 / VIEW, X = (x) => C + U * x, Y = (y) => C - U * y, EDGE = 3.1;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// Each field: F(x, y), its divergence and the z component of its curl (null where they are not defined).
const FIELDS = {
  source: { name: 'source', formula: '(<i>x</i>, <i>y</i>)', F: (x, y) => [x, y], div: () => 2, curl: () => 0 },
  rotation: { name: 'rotation', formula: '(\u2212<i>y</i>, <i>x</i>)', F: (x, y) => [-y, x], div: () => 0, curl: () => 2 },
  shear: { name: 'shear', formula: '(<i>y</i>, 0)', F: (x, y) => [y, 0], div: () => 0, curl: () => -1 },
  uniform: { name: 'uniform', formula: '(1, 0.5)', F: () => [1, 0.5], div: () => 0, curl: () => 0 },
  waves: { name: 'waves', formula: '(sin <i>x</i> + cos <i>y</i>, sin <i>x</i> + sin <i>y</i>)', F: (x, y) => [Math.sin(x) + Math.cos(y), Math.sin(x) + Math.sin(y)],
    div: (x, y) => Math.cos(x) + Math.cos(y), curl: (x, y) => Math.cos(x) + Math.sin(y) },
  vortex: { name: 'vortex', formula: '(\u2212<i>y</i>, <i>x</i>)/(<i>x</i>\u00b2 + <i>y</i>\u00b2)', F: (x, y) => { const q = x * x + y * y; return [-y / q, x / q]; },
    div: (x, y) => (x * x + y * y < 1e-12 ? null : 0), curl: (x, y) => (x * x + y * y < 1e-12 ? null : 0) },
};
// Gauss-Legendre nodes and weights on [-1, 1], 8 points.
const GX = [-0.9602898564975363, -0.7966664774136267, -0.5255324099163290, -0.1834346424956498, 0.1834346424956498, 0.5255324099163290, 0.7966664774136267, 0.9602898564975363];
const GW = [0.1012285362903763, 0.2223810344533745, 0.3137066458778873, 0.3626837833783620, 0.3626837833783620, 0.3137066458778873, 0.2223810344533745, 0.1012285362903763];
// The loop as a map from [0, 1) to the plane, run counterclockwise: position and velocity.
function path(shape, cx, cy, h) {
  if (shape === 'circle') return (s) => { const t = 2 * Math.PI * s; return [[cx + h * Math.cos(t), cy + h * Math.sin(t)], [-2 * Math.PI * h * Math.sin(t), 2 * Math.PI * h * Math.cos(t)]]; };
  const P = [[cx + h, cy - h], [cx + h, cy + h], [cx - h, cy + h], [cx - h, cy - h], [cx + h, cy - h]];
  return (s) => { const k = Math.min(3, Math.floor(4 * s)), u = 4 * s - k, a = P[k], b = P[k + 1]; return [[a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])], [4 * (b[0] - a[0]), 4 * (b[1] - a[1])]]; };
}
// Outward flux: F . (y', -x') ds; circulation: F . (x', y') ds, both integrated over s in [0, 1].
function integrals(F, r) {
  let flux = 0, circ = 0; const n = 512;
  for (let k = 0; k < n; k++) for (let j = 0; j < 8; j++) {
    const s = (k + 0.5 + 0.5 * GX[j]) / n, w = GW[j] / (2 * n), [p, v] = r(s), q = F(p[0], p[1]);
    flux += w * (q[0] * v[1] - q[1] * v[0]); circ += w * (q[0] * v[0] + q[1] * v[1]);
  }
  return [flux, circ];
}
const arrow = (x0, y0, x1, y1, c, w, hl) => {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 0.5) return '';
  const ux = dx / L, uy = dy / L, h = Math.min(hl, 0.7 * L), bx = x1 - ux * h, by = y1 - uy * h, hw = 0.4 * h;
  return `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${c}" stroke-width="${w}"/>`
    + `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${(bx - uy * hw).toFixed(1)} ${(by + ux * hw).toFixed(1)}L${(bx + uy * hw).toFixed(1)} ${(by - ux * hw).toFixed(1)}z" fill="${c}"/>`;
};
// An arrow of the field at a point: its length grows with |F| up to a cap, in units of the plane.
const LEN = 0.2, CAP = 0.44, shaft = (q) => { const L = Math.hypot(q[0], q[1]); if (!isFinite(L) || L < 1e-9) return null; const s = Math.min(LEN * L, CAP) / L; return [q[0] * s, q[1] * s]; };
// The scale under a pair of numbers: zero in the middle, the value at the centre as a bar, the value of the loop as a dot
// (a triangle at the end of the scale when it lies beyond it).
const GMAX = 3.2, gx = (v) => 130 + 38 * clamp(v, -GMAX, GMAX);
function gauge(loop, centre, what) {
  let g = `<path d="M8 11H252" stroke="var(--hair)" stroke-width="2"/><path d="M130 6V16" stroke="var(--dim)" stroke-width="1.5"/>`;
  if (centre !== null) g += `<rect x="${(gx(centre) - 1.75).toFixed(1)}" y="2" width="3.5" height="18" fill="var(--c2)"/>`;
  if (isFinite(loop)) g += Math.abs(loop) > GMAX ? `<path d="M${loop > 0 ? '257 11L246 5V17' : '3 11L14 5V17'}Z" fill="var(--acc)"/>` : `<circle cx="${gx(loop).toFixed(1)}" cy="11" r="5.5" fill="var(--acc)"/>`;
  return `<svg class="gauge" viewBox="0 0 260 22" role="img" aria-label="${what} on a scale from ${MINUS}3.2 to 3.2">${g}</svg>`;
}
class M3Loop extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' }), big = this.hasAttribute('slide');
    this.s = { field: this.getAttribute('field') ?? 'waves', shape: 'square', c: [0.8, 0.6], h: 0.6 };
    const handle = (k, fill, stroke) => `<g class="h" data-k="${k}" tabindex="0" role="button" aria-roledescription="draggable point"><circle class="hit" r="${big ? 24 : 18}"/><circle class="ring" r="${big ? 15 : 11}"/><circle r="${big ? 8 : 6}" fill="var(${fill})" stroke="var(${stroke})" stroke-width="${big ? 2 : 1.5}"/></g>`;
    const fb = Object.entries(FIELDS).map(([k, v]) => `<button data-field="${k}" title="${v.formula.replace(/<[^>]+>/g, '')}">${v.name}</button>`).join('');
    r.innerHTML = `<style>${CSS}</style><div class="wrap">
      <svg class="plot" viewBox="0 0 400 400" role="group" aria-label="A planar field and a small loop in it"><svg class="clip" x="0" y="0" width="400" height="400" viewBox="0 0 400 400"><defs><mask id="near" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="400"><rect width="400" height="400" fill="#fff"/><g class="hole"></g></mask></defs><path d="M${X(-VIEW)} ${C}H${X(VIEW)}M${C} ${Y(-VIEW)}V${Y(VIEW)}" stroke="var(--dim)" stroke-opacity=".4" stroke-width="1"/><g class="field" mask="url(#near)"></g><g class="loop"></g></svg>${handle('c', '--c2', '--fg')}${handle('h', '--acc', '--fg')}</svg>
      <div class="ctl"><div class="row" role="group" aria-label="Field">${fb}</div>
      <div class="fld"></div>
      <div class="row" role="group" aria-label="Shape of the loop"><button data-shape="square">square</button><button data-shape="circle">circle</button></div>
      <label><span>size</span><input type="range" min="0.05" max="1.5" step="0.01" aria-label="Half-width of the square, or radius of the circle"><output></output></label>
      <div class="out" aria-live="polite"></div><div class="sp"></div></div></div>`;
    r.querySelectorAll('button[data-field]').forEach((b) => b.addEventListener('click', () => { this.s.field = b.dataset.field; this.draw(); }));
    r.querySelectorAll('button[data-shape]').forEach((b) => b.addEventListener('click', () => { this.s.shape = b.dataset.shape; this.draw(); }));
    const inp = r.querySelector('input'); inp.addEventListener('input', () => { this.s.h = +inp.value; this.draw(); });
    const svg = r.querySelector('svg.plot');
    const at = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [(p.x - C) / U, (C - p.y) / U]; };
    const move = (k, p) => { if (k === 'c') this.s.c = [p[0], p[1]]; else this.s.h = Math.abs(p[0] - this.s.c[0]); this.later(); };
    r.querySelectorAll('.h').forEach((h) => {
      const k = h.dataset.k; let grab = k;
      // on a small loop the two handles overlap and the size handle lies on top: take the one whose dot is nearer
      const near = (q, e) => { const b = r.querySelector(`.h[data-k="${q}"]`).getBoundingClientRect(); return Math.hypot(e.clientX - b.x - b.width / 2, e.clientY - b.y - b.height / 2); };
      h.addEventListener('pointerdown', (e) => { e.preventDefault(); grab = near('c', e) <= near('h', e) ? 'c' : 'h'; r.querySelector(`.h[data-k="${grab}"]`).focus(); h.setPointerCapture(e.pointerId); });
      h.addEventListener('pointermove', (e) => { if (h.hasPointerCapture(e.pointerId)) move(grab, at(e)); });
      h.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
      const end = (e) => { if (h.hasPointerCapture(e.pointerId)) h.releasePointerCapture(e.pointerId); };
      h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
      h.addEventListener('keydown', (e) => {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return;
        e.preventDefault();
        if (k === 'c') this.s.c = [this.s.c[0] + 0.05 * d[0], this.s.c[1] + 0.05 * d[1]]; else this.s.h += 0.01 * (d[0] + d[1]);
        this.draw();
      });
    });
    this.draw();
    const sync = () => this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  disconnectedCallback() { this.mo?.disconnect(); }
  // one drawing a frame while a handle is dragged
  later() { if (this.raf) return; this.raf = requestAnimationFrame(() => { this.raf = 0; this.draw(); }); }
  draw() {
    const s = this.s, r = this.shadowRoot, big = this.hasAttribute('slide'), FD = FIELDS[s.field];
    // the size in steps of 0.01, the centre in steps of 0.05, and the whole loop inside the picture
    s.h = clamp(Math.round(s.h * 100) / 100, 0.05, 1.5);
    s.c = s.c.map((v) => clamp(Math.round(v / 0.05) * 0.05, -(EDGE - s.h), EDGE - s.h) + 0);
    const { field, shape, c, h } = s;
    r.querySelectorAll('button[data-field]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.field === field)));
    r.querySelectorAll('button[data-shape]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.shape === shape)));
    const inp = r.querySelector('input'); inp.value = h; inp.nextElementSibling.textContent = f(h);
    // The field: arrows on a grid, length proportional to |F| up to a cap, centred on their grid point. Drawn once for a field.
    if (this.shown !== field) {
      this.shown = field; r.querySelector('.fld').innerHTML = `<b class="vec">F</b> = ${FD.formula}`;
      let g = '';
      for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) {
        const x = i * 0.5, y = j * 0.5, d = shaft(FD.F(x, y)); if (!d) continue;
        g += arrow(X(x - d[0] / 2), Y(y - d[1] / 2), X(x + d[0] / 2), Y(y + d[1] / 2), 'var(--dim)', big ? 2 : 1.4, big ? 9 : 7);
      }
      r.querySelector('.field').innerHTML = g;
    }
    // The loop, filled, with arrowheads showing the direction of running, and the field at points of it.
    const rr = path(shape, c[0], c[1], h), pts = [];
    for (let i = 0; i <= 96; i++) { const p = rr(i / 96)[0]; pts.push(`${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`); }
    let lp = `<polygon points="${pts.join(' ')}" fill="var(--acc)" fill-opacity=".14" stroke="var(--acc)" stroke-width="${big ? 3 : 2.2}"/>`;
    for (const t of [1 / 12, 4 / 12, 7 / 12, 10 / 12]) {
      const [p, v] = rr(t), L = Math.hypot(...v), u = [v[0] / L, v[1] / L], a = Math.min(0.13, 0.5 * h);
      lp += arrow(X(p[0] - a * u[0]), Y(p[1] - a * u[1]), X(p[0] + a * u[0]), Y(p[1] + a * u[1]), 'var(--acc)', big ? 3 : 2.2, big ? 15 : 11);
    }
    const n = h < 0.15 ? 4 : h < 0.4 ? 8 : 12;
    for (let i = 0; i < n; i++) {
      const p = rr((i + 0.5) / n)[0], d = shaft(FD.F(p[0], p[1])); if (!d) continue;
      lp += arrow(X(p[0]), Y(p[1]), X(p[0] + d[0]), Y(p[1] + d[1]), 'var(--fg)', big ? 2.6 : 1.9, big ? 11 : 8.5);
    }
    // the grid arrows inside the loop and next to it are left out, so that the arrows on the loop are read alone
    r.querySelector('.hole').innerHTML = `<polygon points="${pts.join(' ')}" fill="#000" stroke="#000" stroke-width="${(2 * 0.3 * U).toFixed(1)}" stroke-linejoin="round"/>`;
    r.querySelector('.loop').innerHTML = lp;
    const put = (key, p) => r.querySelector(`.h[data-k="${key}"]`).setAttribute('transform', `translate(${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)})`);
    put('c', c); put('h', [c[0] + h, c[1]]);
    r.querySelector('.h[data-k="c"]').setAttribute('aria-label', `Centre of the loop at (${f(c[0])}, ${f(c[1])}). Arrow keys move it by 0.05.`);
    r.querySelector('.h[data-k="h"]').setAttribute('aria-label', `Size of the loop ${f(h)}. Arrow keys change it by 0.01.`);
    // The numbers. Near the singular point of the vortex field the integrals along a loop through it are not defined.
    const area = shape === 'circle' ? Math.PI * h * h : 4 * h * h;
    const dist = shape === 'circle' ? Math.hypot(c[0], c[1]) - h : Math.max(Math.abs(c[0]), Math.abs(c[1])) - h;
    const through = field === 'vortex' && Math.abs(dist) < 0.03;
    const [flux, circ] = through ? [NaN, NaN] : integrals(FD.F, rr);
    const dv = FD.div(c[0], c[1]), cu = FD.curl(c[0], c[1]), nd = 'not defined';
    const rw = (key, a, b) => `<div class="rw"><span class="key ${key}"></span><span>${a}</span><span class="n">${b}</span></div>`;
    r.querySelector('.out').innerHTML = `<div class="pair">${rw('a', 'flux out / area', isFinite(flux) ? f(flux / area, 3) : nd)}${rw('b', 'div <b class="vec">F</b> at the centre', dv === null ? nd : f(dv, 3))}${gauge(flux / area, dv, 'Flux out of the loop per area (dot) and the divergence at the centre (bar)')}</div>`
      + `<div class="pair">${rw('a', 'circulation / area', isFinite(circ) ? f(circ / area, 3) : nd)}${rw('b', '(curl <b class="vec">F</b>)<sub><i>z</i></sub> at the centre', cu === null ? nd : f(cu, 3))}${gauge(circ / area, cu, 'Circulation around the loop per area (dot) and the z component of the curl at the centre (bar)')}</div>`;
    const around = field === 'vortex' && !through && dist < 0;
    r.querySelector('.sp').textContent = through ? 'The loop passes through the origin, where the field is not defined.'
      : around ? `The loop goes round the origin: circulation = ${f(circ, 3)}, which is 2\u03c0, at any size.`
        : `Area ${f(area, 3)}. Make the loop smaller: each dot runs into its bar, the value at the centre.`;
  }
}
if (globalThis.customElements && !customElements.get('m3-loop')) customElements.define('m3-loop', M3Loop);
export default { render({ el }) { el.append(document.createElement('m3-loop')); } };
