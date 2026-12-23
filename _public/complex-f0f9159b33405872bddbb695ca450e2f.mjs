// The product of two complex numbers: the custom element <lin-complex>. No framework: the notes page loads
// it through MyST's widget interface (render({el})), a slide uses the tag itself. Drag z and w; the product
// zw is drawn with its angle. The moduli multiply, and the arguments add, up to a multiple of 2 pi. Multiplying by w
// carries the triangle 0, 1, z to the triangle 0, w, zw, which is shaded like it. With "powers of w" switched
// on, the points 1, w, w^2, ..., w^8 are drawn; for w = e^{2 pi i/n} they are the n-th roots of unity.
const CSS = `
:host{color-scheme:light;display:block;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){color-scheme:dark;--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.wrap{display:flex;flex-wrap:wrap;align-items:center;gap:12px 26px}
svg.plot{flex:1 1 280px;max-width:390px;height:auto;display:block;overflow:visible;user-select:none;-webkit-user-select:none}
svg.clip{overflow:hidden} text{fill:var(--fg);font-size:13px} .d{fill:var(--dim);font-size:11px}
.lab{font:italic 17px var(--tb-serif,Georgia,serif)} .lab.z{fill:var(--acc)} .lab.w{fill:var(--c2)}
.h{cursor:grab;touch-action:none;outline:none} .h:active{cursor:grabbing} .hit{fill:transparent} .ring{fill:none;stroke:none}
.h:focus-visible .ring{stroke:var(--fg);stroke-width:1.5;stroke-dasharray:3 3}
.ctl{flex:1 1 220px;min-width:0}
i{font-family:var(--tb-serif,Georgia,serif)}
.out{display:flex;flex-direction:column;gap:4px;font-variant-numeric:tabular-nums}
.out .z{color:var(--acc)} .out .w{color:var(--c2)} .out .res{font-weight:600} .out .sp{color:var(--dim);margin-top:4px}
.opt{display:flex;align-items:center;gap:8px;margin-top:12px;min-height:30px} .opt input{accent-color:var(--acc);width:18px;height:18px;margin:0}
/* <lin-complex slide>: for a lecture room. Larger strokes, no tick numbers, fewer readout lines; no text under 16 px at 980 px width. */
:host([slide]){font-size:23px} :host([slide]) svg.plot{flex:0 0 400px;max-width:400px} :host([slide]) .wrap{flex-wrap:nowrap}
:host([slide]) .d,:host([slide]) .out .ab{display:none} :host([slide]) .lab{font-size:24px}
:host([slide]) .out{gap:10px} :host([slide]) .out .res{font-size:26px} :host([slide]) .opt input{width:24px;height:24px}`;
const MINUS = '\u2212';
const f = (x, n = 2) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('-', MINUS);
const C = 200, VIEW = 2.3, U = 200 / VIEW, X = (x) => C + U * x, Y = (y) => C - U * y, LIM = 1.8;
const snap = (x) => Math.max(-LIM, Math.min(LIM, Math.round(x * 20) / 20)) + 0;
// The argument in degrees, in (-180, 180], as the notes pick it.
const deg = (p) => Math.atan2(p[1], p[0]) * 180 / Math.PI;
const cplx = (p) => `${f(p[0])} ${p[1] < -0.005 ? MINUS : '+'} ${f(Math.abs(p[1]))}<i>i</i>`;
const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
// An arrow from (x0, y0) to (x1, y1) in view coordinates; the head is solid.
const arrow = (x0, y0, x1, y1, c, w, hl) => {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 0.5) return '';
  const ux = dx / L, uy = dy / L, h = Math.min(hl, 0.7 * L), bx = x1 - ux * h, by = y1 - uy * h, hw = 0.4 * h;
  return `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${c}" stroke-width="${w}"/>`
    + `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${(bx - uy * hw).toFixed(1)} ${(by + ux * hw).toFixed(1)}L${(bx + uy * hw).toFixed(1)} ${(by - ux * hw).toFixed(1)}z" fill="${c}"/>`;
};
// An arc of radius r (plane units) from the angle a0 to the angle a1 (degrees): counterclockwise if a1 > a0, else clockwise.
const arc = (r, a0, a1, c, w) => {
  if (Math.abs(a1 - a0) < 0.5 || r * U < 1) return '';
  const p = (a) => [X(r * Math.cos(a * Math.PI / 180)).toFixed(1), Y(r * Math.sin(a * Math.PI / 180)).toFixed(1)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `<path d="M${x0} ${y0}A${(r * U).toFixed(1)} ${(r * U).toFixed(1)} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 0 : 1} ${x1} ${y1}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
};
const label = (p, t, cls, big) => {
  const L = Math.hypot(p[0], p[1]); if (L < 1e-9) return '';
  const k = big ? 0.32 : 0.24, fs = big ? 24 : 17, q = [p[0] + p[0] / L * k, p[1] + p[1] / L * k];
  const x = Math.min(392, Math.max(8, X(q[0]))), y = Math.min(394, Math.max(fs, Y(q[1]) + 0.35 * fs));
  return `<text class="lab ${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle">${t}</text>`;
};
class LinComplex extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' }), big = this.hasAttribute('slide');
    this.s = { z: [1.3, 0.45], w: [0.7, 0.85], pw: false };
    const handle = (k) => `<g class="h" data-k="${k}" tabindex="0" role="button" aria-roledescription="draggable point"><circle class="hit" r="${big ? 26 : 20}"/><circle class="ring" r="${big ? 15 : 11}"/><circle class="dot" r="${big ? 8.5 : 6}" fill="var(${k === 'z' ? '--acc' : '--c2'})"/></g>`;
    r.innerHTML = `<style>${CSS}</style><div class="wrap">
      <svg class="plot" viewBox="0 0 400 400" role="group" aria-label="The complex plane with z, w and their product zw"><svg class="clip" x="0" y="0" width="400" height="400" viewBox="0 0 400 400"><g class="grid"></g><g class="pw"></g><g class="arr"></g></svg><g class="labs"></g>${handle('z')}${handle('w')}</svg>
      <div class="ctl"><div class="out" aria-live="polite"></div>
      <label class="opt"><input type="checkbox" aria-label="Show the powers of w"><span>powers of <i>w</i></span></label></div></div>`;
    r.querySelector('.opt input').addEventListener('change', (e) => { this.s.pw = e.target.checked; this.draw(); });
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
        e.preventDefault(); const q = this.s[k]; this.s[k] = [snap(q[0] + 0.05 * d[0]), snap(q[1] + 0.05 * d[1])]; this.draw();
      });
    });
    this.draw();
    const sync = () => this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  disconnectedCallback() { this.mo?.disconnect(); }
  draw() {
    const { z, w, pw } = this.s, r = this.shadowRoot, big = this.hasAttribute('slide'), p = mul(z, w);
    const lz = Math.hypot(...z), lw = Math.hypot(...w), lp = Math.hypot(...p);
    // Axes with integer ticks and the unit circle.
    let g = `<path d="M${X(-VIEW)} ${C}H${X(VIEW)}M${C} ${Y(-VIEW)}V${Y(VIEW)}" stroke="var(--hair)" stroke-width="${big ? 1.6 : 1.2}"/>`;
    for (let k = -2; k <= 2; k++) if (k) g += `<path d="M${X(k)} ${C - 3}v6M${C - 3} ${Y(k)}h6" stroke="var(--hair)" stroke-width="${big ? 1.6 : 1.2}"/>`;
    for (const k of [-2, -1, 1, 2]) g += `<text class="d" x="${X(k) + 3}" y="${C + 15}" text-anchor="start">${f(k, 0)}</text><text class="d" x="${C - 6}" y="${Y(k) - 5}" text-anchor="end">${k === 1 ? '' : k === -1 ? MINUS : f(k, 0)}<tspan font-style="italic">i</tspan></text>`;
    g += `<circle cx="${C}" cy="${C}" r="${U}" fill="none" stroke="var(--hair)" stroke-width="${big ? 1.6 : 1.2}"/>`;
    r.querySelector('.grid').innerHTML = g;
    // Powers 1, w, ..., w^8, joined in order.
    let q = '';
    if (pw) {
      const pts = [[1, 0]]; for (let k = 1; k <= 8; k++) pts.push(mul(pts[k - 1], w));
      q += `<path d="M${pts.map((t) => `${X(t[0]).toFixed(1)} ${Y(t[1]).toFixed(1)}`).join('L')}" fill="none" stroke="var(--c2)" stroke-opacity=".5" stroke-width="${big ? 2 : 1.2}"/>`;
      for (const t of pts) if (Math.hypot(t[0], t[1]) < 2 * VIEW) q += `<circle cx="${X(t[0]).toFixed(1)}" cy="${Y(t[1]).toFixed(1)}" r="${big ? 6 : 4}" fill="var(--c2)" fill-opacity=".8"/>`;
    }
    r.querySelector('.pw').innerHTML = q;
    // The triangle 0, 1, z and its image 0, w, zw under multiplication by w: the same shape, turned and scaled.
    const az = deg(z), aw = deg(w), ap = az + aw, sw = big ? 4 : 2.4, hl = big ? 19 : 13, aw2 = big ? 2.4 : 1.5;
    const tri = (b, c) => `<path d="M${C} ${C}L${X(b[0]).toFixed(1)} ${Y(b[1]).toFixed(1)}L${X(c[0]).toFixed(1)} ${Y(c[1]).toFixed(1)}z" fill="var(--acc)" fill-opacity=".12"/>`
      + `<line x1="${X(b[0]).toFixed(1)}" y1="${Y(b[1]).toFixed(1)}" x2="${X(c[0]).toFixed(1)}" y2="${Y(c[1]).toFixed(1)}" stroke="var(--acc)" stroke-width="${big ? 1.6 : 1}"/>`;
    let a = pw ? '' : tri([1, 0], z) + tri(w, p);
    // Angles: arg z and arg w near the origin, then arg z again from arg w up to arg zw (the first arc, turned and scaled).
    a += arc(0.35, 0, az, 'var(--acc)', aw2) + arc(0.5, 0, aw, 'var(--c2)', aw2) + (pw ? '' : arc(0.35 * lw, aw, ap, 'var(--acc)', aw2));
    // zw is an arrow; z and w end in their handles.
    const line = (t, c) => `<line x1="${C}" y1="${C}" x2="${X(t[0]).toFixed(1)}" y2="${Y(t[1]).toFixed(1)}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`;
    a += arrow(C, C, X(p[0]), Y(p[1]), 'var(--fg)', sw * 1.1, hl * 1.1) + line(z, 'var(--acc)') + line(w, 'var(--c2)');
    r.querySelector('.arr').innerHTML = a;
    const inView = (t) => Math.abs(t[0]) < VIEW - 0.2 && Math.abs(t[1]) < VIEW - 0.2;
    r.querySelector('.labs').innerHTML = label(z, 'z', 'z', big) + label(w, 'w', 'w', big)
      + (inView(p) && Math.hypot(p[0] - z[0], p[1] - z[1]) > 0.45 && Math.hypot(p[0] - w[0], p[1] - w[1]) > 0.45 ? label(p, 'zw', 'p', big) : '');
    r.querySelectorAll('.h').forEach((h) => {
      const t = this.s[h.dataset.k];
      h.setAttribute('transform', `translate(${X(t[0]).toFixed(1)} ${Y(t[1]).toFixed(1)})`);
      h.setAttribute('aria-label', `${h.dataset.k} = ${f(t[0])} + ${f(t[1])} i. Arrow keys move it by 0.05.`);
    });
    // The sums and products shown are those of the rounded numbers shown, so that the arithmetic on screen is exact.
    const rd = (x, n) => Math.round(x * 10 ** n) / 10 ** n, sz = rd(deg(z), 1), sw2 = rd(deg(w), 1), sp = rd(sz + sw2, 1);
    const A = (t, l) => (l < 1e-9 ? "no argument" : `${f(rd(deg(t), 1), 1)}°`);
    // arg z + arg w is an argument of zw; when it leaves (-180, 180], the value inside that range is shown as well.
    const turn = sp > 180 ? ` = ${f(sp - 360, 1)}° + 360°` : sp <= -180 ? ` = ${f(sp + 360, 1)}° ${MINUS} 360°` : '';
    r.querySelector('.out').innerHTML =
      `<span class="z ab"><i>z</i> = ${cplx(z)}</span><span class="w ab"><i>w</i> = ${cplx(w)}</span><span class="ab"><i>zw</i> = ${cplx(p)}</span>`
      + `<span class="res">|<i>zw</i>| = ${f(lz, 3)} × ${f(lw, 3)} = ${f(rd(lz, 3) * rd(lw, 3), 3)}</span>`
      + `<span class="res">arg <i>zw</i> = ${lz > 1e-9 && lw > 1e-9 ? `${f(sz, 1)}° ${sw2 < 0 ? MINUS : '+'} ${f(Math.abs(sw2), 1)}° = ${f(sp, 1)}°${turn}` : `${A(z, lz)} + ${A(w, lw)}`}</span>`
      + (pw ? `<span class="sp">|<i>w</i>| = ${f(lw)}: the powers ${Math.abs(lw - 1) < 0.03 ? 'stay on the unit circle' : lw > 1 ? 'spiral outwards' : 'spiral inwards'}</span>` : '');
  }
}
if (globalThis.customElements && !customElements.get('lin-complex')) customElements.define('lin-complex', LinComplex);
export default { render({ el }) { el.append(document.createElement('lin-complex')); } };
