// Gram–Schmidt for two vectors of the plane: the custom element <lin-gram-schmidt>. No framework: the notes
// page loads it through MyST's widget interface (render({el})), a slide uses the tag itself. The step control
// goes through the procedure: (0) v1 and v2; (1) e1 = v1/|v1|; (2) the projection <e1, v2> e1 and the rest
// w2 = v2 - <e1, v2> e1, at a right angle to e1; (3) e2 = w2/|w2|. When v2 lies on the line of v1, w2 = 0.
// Only lines on the ground colour: the axes, the unit circle and the line of e1 are hairlines; the projection of v2 is a
// pale band in the colour of v2 on the line of e1, from the origin to the foot of w2; the tips that can be dragged
// carry a ring, so that the arrow heads stay visible.
const CSS = `
:host{color-scheme:light;display:block;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--c3:var(--tb-c3,#2f7048);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){color-scheme:dark;--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--c3:#8ff2b0;--hair:#343b44}
.wrap{display:flex;flex-wrap:wrap;align-items:center;gap:12px 26px}
svg.plot{flex:1 1 300px;max-width:430px;height:auto;display:block;overflow:visible;user-select:none;-webkit-user-select:none}
svg.clip{overflow:hidden} text{fill:var(--fg);font-size:13px} .d{fill:var(--dim);font-size:11px}
.lab{font:italic 700 17px var(--tb-serif,Georgia,serif)} .lab.a{fill:var(--acc)} .lab.b{fill:var(--c2)} .lab.c{fill:var(--c3)}
.lab tspan.s{font-size:.74em;font-style:normal;font-weight:400}
.hl{stroke:var(--hair);stroke-width:1.2;fill:none} .ra{stroke:var(--dim);stroke-width:1;fill:none}
.h{cursor:grab;touch-action:none;outline:none} .h:active{cursor:grabbing} .hit{fill:transparent} .ring{fill:none;stroke:none} .dot{fill:none;stroke-width:1.6}
.h:focus-visible .ring{stroke:var(--fg);stroke-width:1.5;stroke-dasharray:3 3}
.ctl{flex:1 1 240px;min-width:0}
label{display:grid;grid-template-columns:2.6em 1fr 2.6em;gap:10px;align-items:center;min-height:34px}
label output{text-align:right;font-variant-numeric:tabular-nums} input{width:100%;accent-color:var(--acc)}
i{font-family:var(--tb-serif,Georgia,serif)} b.vec{font-family:var(--tb-serif,Georgia,serif);font-weight:700}
.out{display:flex;flex-direction:column;gap:3px;margin-top:10px;font-variant-numeric:tabular-nums}
.out .what{font-weight:600} .out .sp{color:var(--dim);margin-top:4px}
/* <lin-gram-schmidt slide>: for a lecture room. Larger strokes, no tick numbers; no text under 16 px at 980 px width. */
:host([slide]){font-size:23px} :host([slide]) svg.plot{flex:0 0 390px;max-width:390px} :host([slide]) .wrap{flex-wrap:nowrap}
:host([slide]) .d,:host([slide]) .out .vw{display:none} :host([slide]) .lab{font-size:23px} :host([slide]) .hl,:host([slide]) .ra{stroke-width:1.6} :host([slide]) .dot{stroke-width:2.2}
:host([slide]) label{grid-template-columns:2.6em 1fr 2em;min-height:46px} :host([slide]) .out{gap:8px;margin-top:16px}`;
const MINUS = '\u2212';
const f = (x, n = 2) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('-', MINUS);
const C = 200, U = 200 / 3.4, X = (x) => C + U * x, Y = (y) => C - U * y, LIM = 3;
const snap = (x) => Math.max(-LIM, Math.min(LIM, Math.round(x * 10) / 10)) + 0;
const STEPS = ['the vectors v₁ and v₂', 'normalise v₁', 'remove from v₂ its projection onto e₁', 'normalise what is left'];
// An arrow from (x0, y0) to (x1, y1) in view coordinates; the head is solid even on a dashed shaft.
const arrow = (x0, y0, x1, y1, c, w, hl, dash = '', op = 1) => {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 0.5) return '';
  const ux = dx / L, uy = dy / L, h = Math.min(hl, 0.7 * L), bx = x1 - ux * h, by = y1 - uy * h, hw = 0.4 * h;
  return `<g opacity="${op}"><line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`
    + `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${(bx - uy * hw).toFixed(1)} ${(by + ux * hw).toFixed(1)}L${(bx + uy * hw).toFixed(1)} ${(by - ux * hw).toFixed(1)}z" fill="${c}"/></g>`;
};
// A label near the point p (plane coordinates), pushed by the unit offset n; kept inside the view.
const label = (p, n, t, cls, big) => {
  const fs = big ? 23 : 17, k = big ? 0.42 : 0.32, chars = t.replace(/<[^>]+>/g, '').length, w = chars * 0.55 * fs;
  const sx = X(p[0] + n[0] * k), sy = Y(p[1] + n[1] * k) + 0.35 * fs;
  const anchor = n[0] > 0.35 ? 'start' : n[0] < -0.35 ? 'end' : 'middle', sh = anchor === 'start' ? 0 : anchor === 'end' ? w : w / 2;
  const x = Math.min(396 - w + sh, Math.max(4 + sh, sx)), y = Math.min(396, Math.max(fs, sy));
  return `<text class="lab ${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}">${t}</text>`;
};
const sub = (b, s) => `${b}<tspan class="s" dy="0.25em">${s}</tspan><tspan dy="-0.25em"></tspan>`;
const unit = (p) => { const L = Math.hypot(p[0], p[1]); return L < 1e-9 ? [0, 0] : [p[0] / L, p[1] / L]; };
const side = (p, o) => { // the unit normal of p on the side away from o
  const u = unit(p); let n = [-u[1], u[0]]; if (n[0] * o[0] + n[1] * o[1] > 0) n = [-n[0], -n[1]]; return n;
};
class LinGramSchmidt extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' }), big = this.hasAttribute('slide');
    this.s = { v1: [2.2, 0.6], v2: [0.9, 2.1], step: 2 };
    const handle = (k) => `<g class="h" data-k="${k}" tabindex="0" role="button" aria-roledescription="draggable point"><circle class="hit" r="${big ? 26 : 20}"/><circle class="ring" r="${big ? 18 : 13.5}"/><circle class="dot" r="${big ? 11.5 : 8.5}" stroke="var(${k === 'v1' ? '--acc' : '--c2'})"/></g>`;
    r.innerHTML = `<style>${CSS}</style><div class="wrap">
      <svg class="plot" viewBox="0 0 400 400" role="group" aria-label="The plane with the vectors v1, v2 and the steps of Gram–Schmidt"><svg class="clip" x="0" y="0" width="400" height="400" viewBox="0 0 400 400"><g class="grid"></g><g class="arr"></g></svg><g class="labs"></g>${handle('v1')}${handle('v2')}</svg>
      <div class="ctl"><label><span>step</span><input type="range" data-k="step" min="0" max="3" step="1" aria-label="Step of the procedure"><output></output></label>
      <div class="out" aria-live="polite"></div></div></div>`;
    r.querySelectorAll('input').forEach((i) => i.addEventListener('input', () => { this.s.step = +i.value; this.draw(); }));
    const svg = r.querySelector('svg.plot');
    const at = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [snap((p.x - C) / U), snap((C - p.y) / U)]; };
    r.querySelectorAll('.h').forEach((h) => {
      const k = h.dataset.k;
      h.addEventListener('pointerdown', (e) => { e.preventDefault(); h.focus(); h.setPointerCapture(e.pointerId); this.s[k] = at(e); this.draw(); });
      h.addEventListener('pointermove', (e) => { if (!h.hasPointerCapture(e.pointerId)) return; const p = at(e), q = this.s[k]; if (p[0] !== q[0] || p[1] !== q[1]) { this.s[k] = p; this.draw(); } });
      // touch-action on an SVG child is not honoured by every browser: stop the page pan here instead.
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
    const { v1, v2, step } = this.s, r = this.shadowRoot, big = this.hasAttribute('slide');
    const n1 = Math.hypot(...v1), e1 = unit(v1), c = e1[0] * v2[0] + e1[1] * v2[1], pr = [c * e1[0], c * e1[1]];
    const w2 = [v2[0] - pr[0], v2[1] - pr[1]], nw = Math.hypot(...w2), e2 = unit(w2);
    // The tips lie on the 0.1 grid, so the cross product of v1 and v2 is zero exactly when they are dependent.
    const zero1 = n1 < 0.05, dep = !zero1 && Math.abs(v1[0] * v2[1] - v1[1] * v2[0]) < 1e-6;
    const inp = r.querySelector('input'); inp.value = step; inp.nextElementSibling.textContent = `${step + 1}/4`;
    // Hairline axes with integer ticks and the unit circle, on which e1 and e2 end.
    let g = `<path class="hl" d="M${X(-3.4)} ${C}H${X(3.4)}M${C} ${Y(-3.4)}V${Y(3.4)}${[-3, -2, -1, 1, 2, 3].map((k) => `M${X(k).toFixed(1)} ${C - 3}v6M${C - 3} ${Y(k).toFixed(1)}h6`).join('')}"/>`;
    for (const k of [-2, 2]) g += `<text class="d" x="${X(k)}" y="${C + 16}" text-anchor="middle">${f(k, 0)}</text><text class="d" x="${C - 7}" y="${Y(k) + 4}" text-anchor="end">${f(k, 0)}</text>`;
    if (step >= 1) g += `<circle class="hl" cx="${C}" cy="${C}" r="${U.toFixed(1)}"/>`;
    // The line of e1, along which the projection lies.
    if (step >= 2 && !zero1) g += `<path class="hl" d="M${X(-4 * e1[0]).toFixed(1)} ${Y(-4 * e1[1]).toFixed(1)}L${X(4 * e1[0]).toFixed(1)} ${Y(4 * e1[1]).toFixed(1)}"/>`;
    r.querySelector('.grid').innerHTML = g;
    const sw = big ? 4 : 2.4, hl = big ? 19 : 13, fade = step >= 3 ? 0.35 : 1;
    // The projection of v2 onto e1: a band on the line of e1 from the origin to the foot of w2, under the arrows.
    let a = step >= 2 && !zero1 ? `<path d="M${C} ${C}L${X(pr[0]).toFixed(1)} ${Y(pr[1]).toFixed(1)}" stroke="var(--c2)" stroke-opacity="${(0.34 * fade).toFixed(2)}" stroke-width="${big ? 15 : 10}"/>` : '';
    a += arrow(C, C, X(v1[0]), Y(v1[1]), 'var(--acc)', sw * 0.8, hl, '', step >= 1 ? 0.35 : 1)
      + arrow(C, C, X(v2[0]), Y(v2[1]), 'var(--c2)', sw * 0.8, hl, '', fade);
    if (step >= 2 && !zero1) {
      if (!dep) {
        a += arrow(X(pr[0]), Y(pr[1]), X(v2[0]), Y(v2[1]), 'var(--c3)', sw, hl, '', step >= 3 ? 0.5 : 1);
        const s = big ? 0.2 : 0.16, q = [pr[0] + s * e2[0], pr[1] + s * e2[1]], sgn = c >= 0 ? -1 : 1;
        a += `<path class="ra" d="M${X(q[0])} ${Y(q[1])}L${X(q[0] + sgn * s * e1[0])} ${Y(q[1] + sgn * s * e1[1])}L${X(pr[0] + sgn * s * e1[0])} ${Y(pr[1] + sgn * s * e1[1])}"/>`;
      }
    }
    if (step >= 1 && !zero1) a += arrow(C, C, X(e1[0]), Y(e1[1]), 'var(--acc)', sw * 1.25, hl * 1.1);
    if (step >= 3 && !zero1 && !dep) a += arrow(C, C, X(e2[0]), Y(e2[1]), 'var(--c3)', sw * 1.25, hl * 1.1);
    r.querySelector('.arr').innerHTML = a;
    // Labels: v1, v2 beside their tips; e1, e2 just beyond the unit circle; w2 beside its middle.
    let L = '';
    if (!zero1) L += label(v1, side(v1, v2), sub('v', '1'), 'a', big);
    if (Math.hypot(...v2) > 0.05) L += label(v2, side(v2, v1), sub('v', '2'), 'b', big);
    // When v2 lies exactly on the line of v1, side() puts the labels of v2 and e1 on the same side: e1 takes the other one.
    const ne1 = Math.hypot(...v2) > 0.05 && Math.abs(e1[0] * v2[1] - e1[1] * v2[0]) < 1e-9 ? side(v2, v1).map((x) => -x) : side(e1, v2);
    if (step >= 1 && !zero1 && Math.abs(n1 - 1) > 0.5) L += label(e1, ne1, sub('e', '1'), 'a', big);
    if (step === 2 && !zero1 && !dep) L += label([(pr[0] + v2[0]) / 2, (pr[1] + v2[1]) / 2], [e1[0] * (c >= 0 ? 1 : -1), e1[1] * (c >= 0 ? 1 : -1)], sub('w', '2'), 'c', big);
    if (step >= 3 && !zero1 && !dep) L += label(e2, [e1[0] * (c >= 0 ? 1 : -1), e1[1] * (c >= 0 ? 1 : -1)], sub('e', '2'), 'c', big);
    r.querySelector('.labs').innerHTML = L;
    r.querySelectorAll('.h').forEach((h) => {
      const p = this.s[h.dataset.k];
      h.setAttribute('transform', `translate(${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)})`);
      h.setAttribute('aria-label', `Tip of ${h.dataset.k === 'v1' ? 'v₁' : 'v₂'} at (${f(p[0])}, ${f(p[1])}). Arrow keys move it by 0.1.`);
    });
    const V = (p) => `(${f(p[0])}, ${f(p[1])})`, bv = (x, s) => `<b class="vec">${x}</b><sub>${s}</sub>`;
    let out = `<span class="what">Step ${step + 1}: ${STEPS[step]}</span>`;
    if (zero1) out += `<span class="sp">${bv('v', 1)} = <b class="vec">0</b>: there is nothing to normalise.</span>`;
    else {
      if (step >= 1) out += `<span class="vw">${bv('e', 1)} = ${V(e1)}</span>`;
      if (step >= 2) out += `<span>⟨${bv('e', 1)}, ${bv('v', 2)}⟩ = ${f(c)}</span><span class="vw">${bv('w', 2)} = ${V(w2)}</span>`;
      if (step >= 3 && !dep) out += `<span class="vw">${bv('e', 2)} = ${V(e2)}</span><span>${bv('e', 1)} · ${bv('e', 2)} = ${f(e1[0] * e2[0] + e1[1] * e2[1])}</span>`;
      if (step >= 2 && dep) out += `<span class="sp">${bv('w', 2)} = <b class="vec">0</b>: ${bv('v', 2)} lies on the line of ${bv('v', 1)}, the two are dependent, and the procedure stops.</span>`;
    }
    r.querySelector('.out').innerHTML = out;
  }
}
if (globalThis.customElements && !customElements.get('lin-gram-schmidt')) customElements.define('lin-gram-schmidt', LinGramSchmidt);
export default { render({ el }) { el.append(document.createElement('lin-gram-schmidt')); } };
