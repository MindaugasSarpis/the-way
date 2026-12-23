// A vector of C^2 (x) C^2 shown by its 2 x 2 coefficient matrix: the custom element <lin-tensor>. No framework:
// the notes page loads it through MyST's widget interface (render({el})), a slide uses the tag itself.
// Mode "u ⊗ v": u = (cos a, sin a), v = (cos b, sin b) are set by their angles; the coefficients are u_i v_j and
// det C = 0 always. Mode "any vector": the four coefficients are set directly; the readout gives 2|det C| / |w|^2,
// which is 0 exactly for a product vector and at most 1 (section 6 of M2, the product test). Real numbers only.
// Only lines and tints on the ground colour: no panels or frames. The two modes are chosen by two words (the
// chosen one underlined). In the first mode the arrows u and v can also be turned by dragging, in the steps of the
// sliders. In the second mode the grid stands alone, in the middle.
const CSS = `
:host{color-scheme:light;display:block;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){color-scheme:dark;--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
button{font:inherit;background:none;border:0;border-radius:0;padding:2px 0;cursor:pointer;color:var(--dim)}
button:focus-visible{outline:2px solid var(--acc);outline-offset:3px}
.tabs{display:flex;gap:20px;margin-bottom:10px} .tabs button{border-bottom:2px solid transparent}
.tabs button[aria-pressed=true]{color:var(--fg);border-bottom-color:var(--acc)}
.wrap{display:flex;flex-wrap:wrap;align-items:center;gap:12px 26px}
svg{flex:1 1 300px;max-width:440px;height:auto;display:block;overflow:visible;user-select:none;-webkit-user-select:none}
text{fill:var(--fg);font-size:15px} .d{fill:var(--dim);font-size:13px} .lab,.it{font-style:italic;font-family:var(--tb-serif,Georgia,serif)} .lab{font-size:18px}
.cv{font-size:17px;font-variant-numeric:tabular-nums}
.grid{transition:transform .3s ease} @media (prefers-reduced-motion:reduce){.grid{transition:none}}
.h{cursor:grab;touch-action:none} .h:active{cursor:grabbing} .hit{fill:transparent}
.ctl{flex:1 1 250px;min-width:0}
label{display:grid;grid-template-columns:2.6em 1fr 3.6em;gap:10px;align-items:center;min-height:32px}
label output{text-align:right;font-variant-numeric:tabular-nums} input{width:100%;accent-color:var(--acc)}
i{font-family:var(--tb-serif,Georgia,serif)}
.pre{display:flex;flex-wrap:wrap;gap:2px 18px;margin:6px 0 2px} .pre button{text-decoration:underline;text-decoration-color:var(--hair);text-decoration-thickness:1px;text-underline-offset:5px}
.pre button:hover{color:var(--fg)}
.out{display:flex;flex-direction:column;gap:3px;margin-top:10px;font-variant-numeric:tabular-nums}
.out .res{font-weight:600} .out .w{color:var(--dim)}
[hidden]{display:none!important}
/* <lin-tensor slide>: for a lecture room; no text under 16 px at 980 px width. */
:host([slide]){font-size:21px} :host([slide]) .wrap{flex-wrap:nowrap} :host([slide]) svg{flex:0 0 440px;max-width:440px}
:host([slide]) text{font-size:20px} :host([slide]) .d{font-size:18px} :host([slide]) .cv{font-size:21px} :host([slide]) .lab{font-size:23px}
:host([slide]) label{min-height:40px} :host([slide]) .out .w{display:none} :host([slide]) .out .res{font-size:24px}`;
const MINUS = '\u2212', R = Math.SQRT1_2;
const f = (x, n = 2) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('-', MINUS);
const KET = ['00', '01', '10', '11'];
const PRESETS = [['|00⟩', [1, 0, 0, 0]], ['(|00⟩ + |11⟩)/√2', [R, 0, 0, R]], ['(|01⟩ − |10⟩)/√2', [0, R, -R, 0]], ['|+⟩ ⊗ |+⟩', [0.5, 0.5, 0.5, 0.5]]];
const W = 420, GX = 196, GY = 40, S = 96; // the coefficient grid: two by two cells of S units from (GX, GY)
const CX = 70, RR = 46, CY = { a: 78, b: 200 }; // the unit circles of u (angle a) and v (angle b)
const arrow = (x0, y0, x1, y1, c, w, hl) => {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, bx = x1 - ux * hl, by = y1 - uy * hl, hw = 0.42 * hl;
  return `<line x1="${x0}" y1="${y0}" x2="${(bx + ux).toFixed(1)}" y2="${(by + uy).toFixed(1)}" stroke="${c}" stroke-width="${w}"/>`
    + `<polygon points="${x1.toFixed(1)},${y1.toFixed(1)} ${(bx - uy * hw).toFixed(1)},${(by + ux * hw).toFixed(1)} ${(bx + uy * hw).toFixed(1)},${(by - ux * hw).toFixed(1)}" fill="${c}"/>`;
};

class LinTensor extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' });
    this.s = { mode: 'product', a: 30, b: 60, c: [R, 0, 0, R] };
    const slider = (k, name, min, max, step, aria) => `<label data-m="${k.length > 1 && k[0] === 'c' ? 'free' : 'product'}"><span>${name}</span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" aria-label="${aria}"><output></output></label>`;
    const circle = (k) => `<g class="h" data-k="${k}"><circle cx="${CX}" cy="${CY[k]}" r="${RR}" fill="none" stroke="var(--hair)" stroke-width="1.2"/>`
      + `<path d="M${CX - RR - 7} ${CY[k]}H${CX + RR + 7}M${CX} ${CY[k] - RR - 7}V${CY[k] + RR + 7}" stroke="var(--hair)" stroke-width="1.2"/><g class="v"></g><circle class="hit" cx="${CX}" cy="${CY[k]}" r="${RR + 12}"/></g>`;
    r.innerHTML = `<style>${CSS}</style>
      <div class="tabs" role="group" aria-label="Mode"><button data-mode="product">u ⊗ v</button><button data-mode="free">any vector</button></div>
      <div class="wrap">
      <svg viewBox="0 0 ${W} 270" role="img" aria-label="The coefficient matrix of a vector of C2 tensor C2"><g class="circ">${circle('a')}${circle('b')}</g><g class="grid"></g></svg>
      <div class="ctl">
        ${slider('a', '<i style="color:var(--acc)">u</i>: <i>α</i>', -180, 180, 5, 'Angle of u in degrees')}${slider('b', '<i style="color:var(--c2)">v</i>: <i>β</i>', -180, 180, 5, 'Angle of v in degrees')}
        ${KET.map((k, n) => slider(`c${n}`, `<i>c</i><sub>${k}</sub>`, -1, 1, 0.05, `Coefficient of the basis vector ${k}`)).join('')}
        <div class="pre" data-m="free" role="group" aria-label="Examples">${PRESETS.map(([t], n) => `<button data-p="${n}">${t}</button>`).join('')}</div>
        <div class="out" aria-live="polite"></div>
      </div></div>`;
    r.querySelectorAll('input').forEach((i) => i.addEventListener('input', () => {
      const k = i.dataset.k; if (k[0] === 'c') this.s.c[+k.slice(1)] = +i.value; else this.s[k] = +i.value; this.draw();
    }));
    r.querySelectorAll('[data-mode]').forEach((bt) => bt.addEventListener('click', () => {
      if (bt.dataset.mode === 'free' && this.s.mode === 'product') this.s.c = this.coef(); // start from the product shown
      this.s.mode = bt.dataset.mode; this.draw();
    }));
    r.querySelectorAll('[data-p]').forEach((bt) => bt.addEventListener('click', () => { this.s.c = [...PRESETS[+bt.dataset.p][1]]; this.draw(); }));
    // Turning u or v with the pointer: the angle of the pointer seen from the centre of the circle, in steps of 5 degrees.
    const svg = r.querySelector('svg');
    r.querySelectorAll('.h').forEach((h) => {
      const k = h.dataset.k;
      const turn = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
        if (Math.hypot(p.x - CX, p.y - CY[k]) < 4) return; const d = 5 * Math.round(Math.atan2(CY[k] - p.y, p.x - CX) * 36 / Math.PI);
        if (d !== this.s[k]) { this.s[k] = d; this.draw(); } };
      h.addEventListener('pointerdown', (e) => { e.preventDefault(); h.setPointerCapture(e.pointerId); turn(e); });
      h.addEventListener('pointermove', (e) => { if (h.hasPointerCapture(e.pointerId)) turn(e); });
      h.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
      const end = (e) => { if (h.hasPointerCapture(e.pointerId)) h.releasePointerCapture(e.pointerId); };
      h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
    });
    this.draw();
    const sync = () => this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  disconnectedCallback() { this.mo?.disconnect(); }
  uv() { const a = this.s.a * Math.PI / 180, b = this.s.b * Math.PI / 180; return [[Math.cos(a), Math.sin(a)], [Math.cos(b), Math.sin(b)]]; }
  coef() { if (this.s.mode === 'free') return this.s.c; const [u, v] = this.uv(); return [u[0] * v[0], u[0] * v[1], u[1] * v[0], u[1] * v[1]]; }
  draw() {
    const r = this.shadowRoot, big = this.hasAttribute('slide'), prod = this.s.mode === 'product', c = this.coef();
    r.querySelectorAll('[data-mode]').forEach((bt) => bt.setAttribute('aria-pressed', String(bt.dataset.mode === this.s.mode)));
    r.querySelectorAll('[data-m]').forEach((e) => { e.hidden = e.dataset.m !== this.s.mode; });
    r.querySelectorAll('input').forEach((i) => {
      const k = i.dataset.k, x = k[0] === 'c' ? this.s.c[+k.slice(1)] : this.s[k];
      i.value = x; i.nextElementSibling.textContent = k[0] === 'c' ? f(x) : `${f(x, 0)}°`;
    });
    // Two unit circles with the arrows u and v (product mode only).
    r.querySelector('.circ').style.display = prod ? '' : 'none';
    if (prod) {
      const [u, v] = this.uv();
      for (const [k, p, name, col] of [['a', u, 'u', 'var(--acc)'], ['b', v, 'v', 'var(--c2)']]) {
        const cy = CY[k], lx = CX + (RR + 16) * p[0], ly = cy - (RR + 16) * p[1] + 6;
        r.querySelector(`.h[data-k="${k}"] .v`).innerHTML = arrow(CX, cy, CX + RR * p[0], cy - RR * p[1], col, big ? 3.4 : 2.4, big ? 15 : 12)
          + `<text class="lab" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" style="fill:${col}">${name}</text>`;
      }
    }
    // The coefficient grid: rows are the index of the first factor, columns that of the second. A cell is tinted
    // by the sign and the size of its number; the lines of the grid are hairlines.
    const n2 = c.reduce((s, x) => s + x * x, 0), m = Math.max(1e-9, ...c.map(Math.abs));
    let h = '';
    for (let k = 0; k < 4; k++) {
      const i = k >> 1, j = k & 1, x = GX + j * S, y = GY + i * S, val = c[k];
      if (Math.abs(val) > 0.005) h += `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${val > 0 ? 'var(--acc)' : 'var(--c2)'}" fill-opacity="${(0.12 + 0.5 * Math.abs(val) / m).toFixed(2)}"/>`;
    }
    h += `<path d="M${GX} ${GY}h${2 * S}v${2 * S}h${-2 * S}zM${GX + S} ${GY}v${2 * S}M${GX} ${GY + S}h${2 * S}" fill="none" stroke="var(--hair)" stroke-width="${big ? 1.6 : 1.2}"/>`;
    for (let k = 0; k < 4; k++) h += `<text class="cv" x="${GX + (k & 1) * S + S / 2}" y="${GY + (k >> 1) * S + S / 2 + 6}" text-anchor="middle">${f(c[k])}</text>`;
    for (let t = 0; t < 2; t++) h += `<text class="d" x="${GX + t * S + S / 2}" y="${GY - 10}" text-anchor="middle">${t}</text><text class="d" x="${GX - 12}" y="${GY + t * S + S / 2 + 5}" text-anchor="end">${t}</text>`;
    h += `<text class="d" x="${GX + S}" y="${GY + 2 * S + 26}" text-anchor="middle">coefficient matrix <tspan class="it">C</tspan></text>`;
    const grid = r.querySelector('.grid'); grid.innerHTML = h; grid.style.transform = prod ? '' : `translate(${W / 2 - GX - S}px,0)`;
    const det = c[0] * c[3] - c[1] * c[2], E = n2 > 1e-12 ? 2 * Math.abs(det) / n2 : 0;
    const col = `(${c.map((x) => f(x)).join(', ')})`;
    let say;
    if (n2 < 1e-12) say = '<i>w</i> = 0, a product vector';
    else if (Math.abs(det) < 0.0005 * Math.max(1, n2)) say = 'det <i>C</i> = 0: a product vector';
    else say = 'det <i>C</i> ≠ 0: entangled';
    r.querySelector('.out').innerHTML = `<span class="w"><i>w</i> = ${col} in the basis |00⟩, |01⟩, |10⟩, |11⟩</span>`
      + `<span>det <i>C</i> = ${f(det, 3)}</span>`
      + `<span>2|det <i>C</i>| / ‖<i>w</i>‖² = ${f(E)}</span>`
      + `<span class="res">${say}</span>`;
    r.querySelector('svg').setAttribute('aria-label', `Coefficient matrix ${col}; ${say.replace(/<\/?i>/g, '')}`);
  }
}
if (globalThis.customElements && !customElements.get('lin-tensor')) customElements.define('lin-tensor', LinTensor);
export default { render({ el }) { el.append(document.createElement('lin-tensor')); } };
