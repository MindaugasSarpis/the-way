// The change of variables: the custom element <m3-jacobian>. No framework: the notes page loads it through MyST's
// widget interface (render({el})), a slide uses the tag itself. A small cell of (r, theta, phi) space,
// r..r+h, theta..theta+h, phi..phi+h, is mapped to space by x = r sin(theta) cos(phi), y = r sin(theta) sin(phi),
// z = r cos(theta). Its image (solid edges, the edges behind it faint) is drawn with the parallelepiped spanned by the
// columns of the Jacobian matrix times h (dashed; the three columns themselves are arrows from the corner, labelled
// with their lengths dr, r dtheta, r sin(theta) dphi), in an orthographic projection that the reader turns by
// dragging. The view is magnified so that the cell always fills it; a small picture in the corner shows the cell at
// its place, with the axes (1.3 long) and the line from the origin. The readout compares the exact volume of the image,
// divided by h^3, with det J = r^2 sin(theta) at the corner, and a small graph shows the same ratio for every size
// of the cell: it runs into det J as h shrinks. A second tab does the same for polar coordinates in the plane:
// area of the image / h^2 = r + h/2 against det J = r.
const CSS = `
:host{display:block;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.tabs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px} .tabs button{font:inherit;color:var(--fg);background:none;border:1px solid var(--hair);border-radius:4px;padding:3px 12px;cursor:pointer}
.tabs button[aria-pressed=true]{border-color:var(--acc);color:var(--acc);font-weight:600}
button:focus-visible,input:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.wrap{display:flex;flex-wrap:wrap;align-items:center;gap:12px 26px}
svg.plot{flex:1 1 300px;max-width:430px;height:auto;display:block;user-select:none;-webkit-user-select:none;touch-action:none;cursor:grab;outline:none}
svg.plot.flat{cursor:default;touch-action:auto} svg.plot:active{cursor:grabbing} svg.plot:focus-visible{outline:1.5px dashed var(--fg)}
text{fill:var(--fg);font-size:16px} .d{fill:var(--dim);font-size:16px} .ax{font:italic 17px var(--tb-serif,Georgia,serif);fill:var(--dim)}
.lab{fill:var(--c2);font-size:17px;font-weight:600} .it{font-style:italic;font-family:var(--tb-serif,Georgia,serif)}
.ctl{flex:1 1 250px;min-width:0}
label{display:grid;grid-template-columns:4.2em 1fr 3.6em;gap:10px;align-items:center;min-height:34px}
label output{text-align:right;font-variant-numeric:tabular-nums} input{width:100%;accent-color:var(--acc)}
i{font-family:var(--tb-serif,Georgia,serif)} .note{color:var(--dim);font-size:13px}
.out{display:flex;flex-direction:column;gap:3px;margin-top:10px;font-variant-numeric:tabular-nums}
.out .res{font-weight:600} .out .vw{color:var(--dim)} .key{display:inline-block;width:26px;height:0;vertical-align:middle;margin-right:8px}
.key.a{border-top:2.4px solid var(--acc)} .key.b{border-top:2.4px dashed var(--c2)}
svg.conv{display:block;width:100%;max-width:300px;height:auto;margin:4px 0 2px} svg.conv text{font-size:12px;fill:var(--dim)} svg.conv text.now{fill:var(--fg);font-weight:600}
/* <m3-jacobian slide>: for a lecture room. The picture on the left, tabs, sliders, the two numbers and the graph on
   the right; larger strokes; no text under 16 px at 980 px width. */
:host([slide]){font-size:22px} :host([slide]) .root{display:grid;grid-template-columns:400px 1fr;grid-template-rows:auto 1fr;column-gap:36px;align-items:start}
:host([slide]) .wrap{display:contents} :host([slide]) svg.plot{grid-column:1;grid-row:1/3;width:400px;max-width:none;align-self:center}
:host([slide]) .tabs{grid-column:2;grid-row:1} :host([slide]) .ctl{grid-column:2;grid-row:2}
:host([slide]) .d,:host([slide]) .out .vw,:host([slide]) .note{display:none} :host([slide]) .ax{font-size:20px} :host([slide]) .lab{font-size:19px}
:host([slide]) label{grid-template-columns:3.4em 1fr 3.4em;min-height:38px}
:host([slide]) .out{gap:4px;margin-top:8px} :host([slide]) .out .res{font-size:26px} :host([slide]) .tabs button{padding:4px 14px}
:host([slide]) svg.conv{max-width:390px}`;
const MINUS = '\u2212';
const f = (x, n = 3) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('-', MINUS);
const W = 400, C = W / 2, CX = C + 22, CY = C - 22;   // the cell sits up and to the right, the small picture of its place below left
const sph = (r, t, p) => [r * Math.sin(t) * Math.cos(p), r * Math.sin(t) * Math.sin(p), r * Math.cos(t)];
const add = (a, b, s = 1) => a.map((x, i) => x + s * b[i]);
// The size of the cell from a slider position k in 0..100: h from 0.01 to 0.6, evenly on a logarithmic scale.
const H = (k) => 0.01 * 60 ** (k / 100);
// theta stops at 2.5 so that theta + h stays below pi: beyond the pole the map is no longer one-to-one.
const SLIDERS = {
  sph: [['r', '<i>r</i>', 0.3, 2, 0.05], ['t', '<i>θ</i>', 0.1, 2.5, 0.05], ['p', '<i>φ</i>', 0, 6.25, 0.05], ['k', 'size', 0, 100, 1]],
  pol: [['r', '<i>r</i>', 0.3, 2, 0.05], ['p', '<i>φ</i>', 0, 6.25, 0.05], ['k', 'size', 0, 100, 1]],
};
const I = (t) => `<tspan class="it">${t}</tspan>`;
const arrow = (a, b, c, w, hl) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 1) return '';
  const ux = dx / L, uy = dy / L, h = Math.min(hl, 0.6 * L), bx = b[0] - ux * h, by = b[1] - uy * h, hw = 0.42 * h;
  return `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`
    + `<path d="M${b[0].toFixed(1)} ${b[1].toFixed(1)}L${(bx - uy * hw).toFixed(1)} ${(by + ux * hw).toFixed(1)}L${(bx + uy * hw).toFixed(1)} ${(by - ux * hw).toFixed(1)}z" fill="${c}"/>`;
};
class M3Jacobian extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' });
    this.s = { mode: 'sph', r: 1.2, t: 0.9, p: 0.6, k: 73, yaw: 0.6, pitch: 0.35 };
    r.innerHTML = `<style>${CSS}</style><div class="root"><div class="tabs" role="group" aria-label="Coordinates"><button data-m="sph">Spherical (<i>r</i>, <i>θ</i>, <i>φ</i>)</button><button data-m="pol">Polar (<i>r</i>, <i>φ</i>)</button></div>
      <div class="wrap"><svg class="plot" viewBox="0 0 ${W} ${W}" role="img"></svg><div class="ctl"><div class="sl"></div><div class="note"></div><div class="out" aria-live="polite"></div></div></div></div>`;
    r.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => { this.s.mode = b.dataset.m; this.build(); }));
    const svg = r.querySelector('svg.plot'); let last = null;
    svg.addEventListener('pointerdown', (e) => { if (this.s.mode !== 'sph') return; e.preventDefault(); svg.focus(); svg.setPointerCapture(e.pointerId); last = [e.clientX, e.clientY]; });
    svg.addEventListener('pointermove', (e) => {
      if (!last || !svg.hasPointerCapture(e.pointerId)) return;
      const k = W / svg.getBoundingClientRect().width / 160;
      this.s.yaw -= (e.clientX - last[0]) * k; this.s.pitch = Math.max(-1.45, Math.min(1.45, this.s.pitch + (e.clientY - last[1]) * k));
      last = [e.clientX, e.clientY]; this.later();
    });
    const end = (e) => { if (svg.hasPointerCapture(e.pointerId)) svg.releasePointerCapture(e.pointerId); last = null; };
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
    svg.addEventListener('touchstart', (e) => { if (this.s.mode === 'sph') e.preventDefault(); }, { passive: false });
    svg.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d || this.s.mode !== 'sph') return;
      e.preventDefault(); this.s.yaw -= 0.1 * d[0]; this.s.pitch = Math.max(-1.45, Math.min(1.45, this.s.pitch + 0.1 * d[1])); this.draw();
    });
    this.build();
    const sync = () => this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  disconnectedCallback() { this.mo?.disconnect(); }
  // one drawing a frame while the view is dragged
  later() { if (this.raf) return; this.raf = requestAnimationFrame(() => { this.raf = 0; this.draw(); }); }
  // the sliders of the current tab
  build() {
    const r = this.shadowRoot, m = this.s.mode, svg = r.querySelector('svg.plot');
    r.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
    svg.classList.toggle('flat', m === 'pol'); svg.setAttribute('tabindex', m === 'sph' ? '0' : '-1');
    svg.setAttribute('aria-label', m === 'sph'
      ? 'The image of a small cell of spherical coordinates and the parallelepiped spanned by the columns of the Jacobian matrix times the size of the cell. Drag, or use the arrow keys, to turn the view.'
      : 'The image of a small rectangle of polar coordinates and the parallelogram spanned by the columns of the Jacobian matrix times the size of the rectangle.');
    r.querySelector('.sl').innerHTML = SLIDERS[m].map(([k, name, lo, hi, st]) =>
      `<label><span>${name}</span><input type="range" data-k="${k}" min="${lo}" max="${hi}" step="${st}" aria-label="${k === 'k' ? 'Size of the cell' : name.replace(/<[^>]+>/g, '')}"><output></output></label>`).join('');
    r.querySelector('.note').innerHTML = m === 'sph' ? 'size = d<i>r</i> = d<i>θ</i> = d<i>φ</i>; drag the picture to turn it' : 'size = d<i>r</i> = d<i>φ</i>';
    r.querySelectorAll('.sl input').forEach((i) => i.addEventListener('input', () => { this.s[i.dataset.k] = +i.value; this.draw(); }));
    this.draw();
  }
  draw() {
    const s = this.s, r = this.shadowRoot, big = this.hasAttribute('slide'), flat = s.mode === 'pol', h = H(s.k);
    s.t = Math.min(s.t, 2.5);
    r.querySelectorAll('.sl input').forEach((i) => { i.value = s[i.dataset.k]; i.nextElementSibling.textContent = i.dataset.k === 'k' ? f(h, h < 0.1 ? 3 : 2) : f(s[i.dataset.k], 2); });
    const sw = big ? 3 : 2, dash = big ? '9 6' : '6 4', q = [...Array(25).keys()].map((i) => i / 24);
    // the map from the cell [0, 1]^n, the columns of the Jacobian matrix at the corner, and the volume ratio for a cell of size e
    let map, cols, ratioAt, det, unit, names;
    if (!flat) {
      const { r: R, t: T, p: P } = s, st = Math.sin(T), ct = Math.cos(T), sp = Math.sin(P), cp = Math.cos(P);
      map = (u) => sph(R + h * u[0], T + h * u[1], P + h * u[2]);
      cols = [[st * cp, st * sp, ct], [R * ct * cp, R * ct * sp, -R * st], [-R * st * sp, R * st * cp, 0]];
      ratioAt = (e) => (((R + e) ** 3 - R ** 3) / 3) * (Math.cos(T) - Math.cos(T + e)) / e ** 2;
      det = R * R * st; unit = 'd<i>r</i>&#8202;d<i>θ</i>&#8202;d<i>φ</i>';
      names = [`d${I('r')}`, `${I('r')} d${I('θ')}`, `${I('r')} sin ${I('θ')} d${I('φ')}`];
    } else {
      const { r: R, p: P } = s;
      map = (u) => [(R + h * u[0]) * Math.cos(P + h * u[1]), (R + h * u[0]) * Math.sin(P + h * u[1]), 0];
      cols = [[Math.cos(P), Math.sin(P), 0], [-R * Math.sin(P), R * Math.cos(P), 0]];
      ratioAt = (e) => R + e / 2; det = R; unit = 'd<i>r</i>&#8202;d<i>φ</i>';
      names = [`d${I('r')}`, `${I('r')} d${I('φ')}`];
    }
    const n = cols.length, x0 = map(Array(n).fill(0)), lin = (u) => cols.reduce((a, c, i) => add(a, c, h * u[i]), x0);
    const corners = [...Array(2 ** n).keys()].map((m) => cols.map((_, i) => (m >> i) & 1));
    const edges = corners.flatMap((c) => cols.map((_, i) => [i, c])).filter(([i, c]) => !c[i]);
    const along = (c, i, t) => c.map((v, j) => (j === i ? t : v));
    // the view: turned (spherical) or flat (polar), centred on the cell, magnified to fill the picture
    const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw), cb = Math.cos(s.pitch), sb = Math.sin(s.pitch);
    const proj = flat ? (p) => [p[0], p[1]] : (p) => [p[0] * cy - p[1] * sy, (p[0] * sy + p[1] * cy) * sb + p[2] * cb];
    const depth = flat ? () => 0 : (p) => -(p[0] * sy + p[1] * cy) * cb + p[2] * sb;   // larger: nearer to the eye
    const curves = edges.map(([i, c]) => q.map((t) => map(along(c, i, t)))), para = edges.map(([i, c]) => [lin(c), lin(along(c, i, 1))]);
    const all = curves.flat().map(proj), mx = all.reduce((a, p) => a + p[0], 0) / all.length, my = all.reduce((a, p) => a + p[1], 0) / all.length;
    const ext = Math.max(...all.concat(para.flat().map(proj)).map((p) => Math.max(Math.abs(p[0] - mx), Math.abs(p[1] - my)))), U = 0.29 * W / ext;
    const X = (p) => { const [a, b] = proj(p); return [CX + U * (a - mx), CY - U * (b - my)]; };
    const path = (pts, T = X) => 'M' + pts.map((p) => T(p).map((v) => v.toFixed(1)).join(' ')).join('L');
    // an edge is behind the solid when it ends in the corner farthest from the eye
    const far = (pt) => (flat ? null : corners.reduce((a, c) => (depth(pt(c)) < depth(pt(a)) ? c : a)));
    const behind = (fc) => ([i, c]) => fc && c.every((v, j) => j === i || v === fc[j]);
    const hidC = edges.map(behind(far(map))), hidP = edges.map(behind(far(lin)));
    // the faces of the image, each as its closed boundary, filled faintly so that the cell reads as a solid
    const sq = q.map((t) => [t, 0]).concat(q.map((t) => [1, t]), q.map((t) => [1 - t, 1]), q.map((t) => [0, 1 - t]));
    const faces = flat ? [sq.map(map)] : [0, 1, 2].flatMap((i) => [0, 1].map((e) => sq.map(([a, b]) => map(i === 0 ? [e, a, b] : i === 1 ? [a, e, b] : [a, b, e]))));
    let g = faces.map((c) => `<path d="${path(c)}Z" fill="var(--acc)" fill-opacity="${flat ? 0.16 : 0.07}" stroke="none"/>`).join('');
    const line = (pts, hid, col, w, extra = '') => `<path d="${path(pts)}" fill="none" stroke="var(${col})" stroke-width="${hid ? w * 0.6 : w}" stroke-opacity="${hid ? 0.4 : 1}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
    g += curves.map((c, k) => (hidC[k] ? line(c, true, '--acc', sw) : '')).join('') + para.map((c, k) => (hidP[k] ? line(c, true, '--c2', sw * 0.85, ` stroke-dasharray="${dash}"`) : '')).join('');
    // of the parallelepiped the three (two) edges from the corner are the columns of J times the size: arrows, not dashes
    g += para.map((c, k) => (hidP[k] || edges[k][1].every((v) => !v) ? '' : line(c, false, '--c2', sw * 0.85, ` stroke-dasharray="${dash}"`))).join('');
    g += curves.map((c, k) => (hidC[k] ? '' : line(c, false, '--acc', sw))).join('');
    const c0 = X(x0), tips = cols.map((c) => X(add(x0, c, h)));
    g += tips.map((t) => arrow(c0, t, 'var(--c2)', sw * 1.1, big ? 15 : 11)).join('');
    g += `<circle cx="${c0[0].toFixed(1)}" cy="${c0[1].toFixed(1)}" r="${big ? 6 : 4.5}" fill="var(--fg)"/>`;
    // the length of each column times the size, written beyond its tip, away from the middle of the cell
    const fs = big ? 19 : 17;
    tips.forEach((t, i) => {
      const dx = t[0] - CX, dy = t[1] - CY, L = Math.hypot(dx, dy) || 1, ox = dx / L, oy = dy / L;
      const x = Math.max(8, Math.min(W - 8, t[0] + ox * 10)), y = Math.max(fs, Math.min(W - 8, t[1] + oy * 12 + (oy > 0.3 ? fs * 0.8 : oy < -0.3 ? 0 : fs * 0.35)));
      g += `<text class="lab" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${ox > 0.3 ? 'start' : ox < -0.3 ? 'end' : 'middle'}">${names[i]}</text>`;
    });
    // in the corner: the cell at its place, with the directions of x, y, z and the line from the origin
    const o = [66, W - 66], k = 25, In = (p) => { const [a, b] = proj(p); return [o[0] + k * a, o[1] - k * b]; };
    const axes = flat ? [[[1, 0, 0], 'x'], [[0, 1, 0], 'y']] : [[[1, 0, 0], 'x'], [[0, 1, 0], 'y'], [[0, 0, 1], 'z']], L = 1.3;
    for (const [e, name] of axes) {
      const [a, b] = proj(e), t = In(e.map((v) => v * L));
      g += `<line x1="${o[0]}" y1="${o[1]}" x2="${t[0].toFixed(1)}" y2="${t[1].toFixed(1)}" stroke="var(--dim)" stroke-width="${big ? 1.8 : 1.2}"/>`;
      if (Math.hypot(a, b) > 0.25) g += `<text class="ax" x="${(o[0] + (k * L + (big ? 13 : 11)) * a).toFixed(1)}" y="${(o[1] - (k * L + (big ? 13 : 11)) * b + 6).toFixed(1)}" text-anchor="middle">${name}</text>`;
    }
    const i0 = In(x0);
    g += `<line x1="${o[0]}" y1="${o[1]}" x2="${i0[0].toFixed(1)}" y2="${i0[1].toFixed(1)}" stroke="var(--fg)" stroke-width="${big ? 1.6 : 1.1}"/>`
      + faces.map((c) => `<path d="${path(c, In)}Z" fill="var(--acc)" fill-opacity=".45" stroke="var(--acc)" stroke-width="1"/>`).join('')
      + `<circle cx="${i0[0].toFixed(1)}" cy="${i0[1].toFixed(1)}" r="${big ? 2.6 : 2}" fill="var(--fg)"/>`;
    const mag = U / k;
    g += `<text class="d" x="${W - 8}" y="${W - 10}" text-anchor="end">cell magnified ×${mag < 10 ? f(mag, 1) : f(mag, 0)}</text>`;
    r.querySelector('svg.plot').innerHTML = g;
    // the numbers, and the same ratio for every size of the cell: the curve runs into det J (dashed) as the cell shrinks
    const ratio = ratioAt(h), rel = ratio / det - 1, what = flat ? 'area' : 'volume', pct = `${rel < 0 ? MINUS : '+'}${f(Math.abs(100 * rel), Math.abs(rel) < 0.1 ? 2 : 1)} %`;
    const PW = 260, PH = 86, xa = 12, xb = 248, ya = 24, yb = 58, hs = [...Array(41).keys()].map((i) => H(2.5 * i)), rs = hs.map((e) => ratioAt(e) / det);
    const lo = Math.min(1, ...rs), hi = Math.max(1, ...rs), xs = (e) => xa + (xb - xa) * Math.log(e / 0.01) / Math.log(60), ys = (v) => yb - (yb - ya) * (v - lo) / Math.max(hi - lo, 1e-9);
    const px = xs(h), py = ys(1 + rel), up = rel >= 0;
    const conv = `<svg class="conv" viewBox="0 0 ${PW} ${PH}" role="img" aria-label="The ratio ${what} over ${flat ? 'dr dφ' : 'dr dθ dφ'} for every size of the cell from 0.01 to 0.6, against det J. At the present size it differs from det J by ${pct}.">`
      + `<path d="M${xa} ${ys(1).toFixed(1)}H${xb}" stroke="var(--c2)" stroke-width="2" stroke-dasharray="6 4" fill="none"/>`
      + `<path d="M${hs.map((e, i) => `${xs(e).toFixed(1)} ${ys(rs[i]).toFixed(1)}`).join('L')}" stroke="var(--acc)" stroke-width="2.2" fill="none" stroke-linejoin="round"/>`
      + `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.5" fill="var(--fg)"/>`
      + `<text class="now" x="${(px > 150 ? px - 9 : px + 9).toFixed(1)}" y="${(up ? Math.max(11, py - 7) : Math.min(PH - 16, py + 16)).toFixed(1)}" text-anchor="${px > 150 ? 'end' : 'start'}">${pct}</text>`
      + `<text x="${xa}" y="${PH - 4}">size 0.01</text><text x="${xb}" y="${PH - 4}" text-anchor="end">0.6</text></svg>`;
    r.querySelector('.out').innerHTML = `<span class="res"><span class="key a"></span>${what}&#8202;/&#8202;(${unit}) = ${f(ratio)}</span>`
      + `<span class="res"><span class="key b"></span>det <i>J</i> = ${flat ? '<i>r</i>' : '<i>r</i>²&#8202;sin&#8202;<i>θ</i>'} = ${f(det)}</span>` + conv
      + `<span class="vw"><span class="key a"></span>image of the cell, and its ${what} for every size</span><span class="vw"><span class="key b"></span>spanned by the columns of <i>J</i> times the size</span>`;
  }
}
if (globalThis.customElements && !customElements.get('m3-jacobian')) customElements.define('m3-jacobian', M3Jacobian);
export default { render({ el }) { el.append(document.createElement('m3-jacobian')); } };
