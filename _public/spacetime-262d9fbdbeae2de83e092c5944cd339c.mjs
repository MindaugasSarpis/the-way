// A spacetime diagram with the axes and grids of two frames, S and S' moving at beta: the custom element <space-time>.
// No framework: the notes page loads it through MyST's widget interface (render({el})), a slide uses the tag
// itself (<space-time slide>). The physics is the boost eq-C2-boost of the notes, ct' = γ(ct − βx),
// x' = γ(x − βct), with tanh Y = β. Coordinates are in metres (ct in metres of light travel).
// Attributes: beta (start value, −0.9 … 0.9), view="S'" (the diagram is drawn in S' instead of S), slide, dark.
// Drawn in S the events stay and the axes of S' tilt; drawn in S' the events move along their hyperbolae.
export const gammaOf = (b) => 1 / Math.sqrt(1 - b * b);
export const rapidity = (b) => Math.atanh(b);
export const boost = (b, ct, x) => { const g = gammaOf(b); return [g * (ct - b * x), g * (x - b * ct)]; };
export const interval = (ct, x) => ct * ct - x * x;                    // c²t² − x², the same in every frame
export const compose = (b1, b2) => (b1 + b2) / (1 + b1 * b2);         // S' at b1 in S, S'' at b2 in S': S'' in S
export const restBeta = (ct, x) => (Math.abs(x) < Math.abs(ct) ? x / ct : NaN); // the frame with the event on its ct' axis
export const EVENTS = { A: [0, 0], B: [0, 3], C: [3, 1], D: [1, -3] };  // (ct, x) in S, metres; C can be moved
// The events in the order of their times in the frame moving at b; times equal to the two decimals of the table are joined by "=".
export const orderIn = (b, ev = EVENTS) => {
  const at = {}; for (const k in ev) (at[Math.round(boost(b, ...ev[k])[0] * 100)] ??= []).push(k);
  return Object.keys(at).sort((p, q) => p - q).map((t) => at[t].join(' = ')).join(', then ');
};
const BMAX = 0.9, R = 6, K = 29, X0 = 202, Y0 = 202, L = 80, STEP = 2, W = 432, H = 400;  // R: half width of the drawn region in m; grid lines every STEP m
const CSS = `
:host{display:block;container-type:inline-size;--fg:var(--st-fg,#1a1a1a);--dim:var(--st-dim,#5f6872);--acc:var(--st-acc,#0b5c8a);--c2:var(--st-c2,#a8442a);--c3:var(--st-c3,#2f7048);--hair:var(--st-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--st-font,system-ui,sans-serif)}
:host(.is-dark){--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--c3:#8ff2b0;--hair:#343b44} .gp{opacity:.4}
.grid{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(300px,1fr);grid-template-areas:"pic ctl" "pic tab";grid-template-rows:auto 1fr;gap:10px 28px;align-items:start}
@container (max-width:760px){.grid{grid-template-columns:minmax(0,1fr);grid-template-areas:"ctl" "pic" "tab"} svg{max-width:480px;margin:0 auto} th,td{padding:3px 5px}}
.ctl{grid-area:ctl} svg{grid-area:pic} .tab{grid-area:tab}
label{display:grid;grid-template-columns:1.4em 1fr 4.4em;gap:10px;align-items:center;min-height:36px}
output{font-variant-numeric:tabular-nums} label output{text-align:right} input{width:100%;height:28px;margin:0;accent-color:var(--acc)}
.row{display:flex;flex-wrap:wrap;align-items:center;gap:6px 18px;margin-top:4px} .seg{display:inline-flex;align-items:center;white-space:nowrap} .seg button{margin-left:8px} .seg button+button{margin-left:-1px}
button{font:inherit;color:var(--fg);background:none;border:1px solid var(--dim);border-radius:0;padding:4px 10px;cursor:pointer;min-height:32px;position:relative}
button:disabled{color:var(--dim);border-color:var(--hair);cursor:default} .seg button{color:var(--dim);min-width:2.3em}
.seg button[aria-pressed=true]{color:var(--fg);border-color:var(--fg);box-shadow:inset 0 -2px 0 var(--fg);z-index:1}
i,.v{font-family:serif;font-style:italic} label i,th.p,th.p i{color:var(--acc)}
svg{width:100%;height:auto;display:block;outline:none} svg:focus-visible{outline:1px dotted var(--dim)}
text{fill:var(--fg)} .d{fill:var(--dim)} .a{fill:var(--acc)} .c{fill:var(--c2)} .l{fill:var(--c3)} .hit{cursor:grab;touch-action:none}
table{border-collapse:collapse;font-variant-numeric:tabular-nums;margin-top:10px} th,td{padding:3px 8px;text-align:right;white-space:nowrap}
th{font-weight:normal;color:var(--dim)} th i{color:var(--fg)} td:first-child{text-align:left;padding-left:0} tbody tr{border-top:1px solid var(--hair)} tr.c td{color:var(--c2)}
.ord{margin-top:6px} .hint{margin-top:8px;color:var(--dim)}
/* <space-time slide>: diagram on the left, controls and the two frames on the right; no text under 16 px at 980 px width. */
:host([slide]){font-size:20px} :host([slide]) .grid{grid-template-columns:400px minmax(0,1fr);grid-template-areas:"pic ctl" "pic tab";gap:8px 30px}
:host([slide]) .s,:host([slide]) .u{display:none} :host([slide]) label{grid-template-columns:1.1em 1fr 4em;min-height:40px}
:host([slide]) .row{gap:8px 16px;margin-top:6px} :host([slide]) button{padding:4px 12px} :host([slide]) .ord{margin-top:8px} :host([slide]) th,:host([slide]) td{padding:3px 12px}`;
// Numbers: a true minus sign, thin spaces between groups of three digits in long numbers, no "−0.00".
const f = (v, n = 2) => {
  if (Math.abs(v) < 0.5 * 10 ** -n) v = 0;
  const [w, d] = Math.abs(v).toFixed(n).split('.');
  return (v < 0 ? '\u2212' : '') + (w.length > 4 ? w.replace(/\B(?=(\d{3})+$)/g, '\u2009') : w) + (d ? '.' + d : '');
};
const px = (x) => X0 + K * x, py = (ct) => Y0 - K * ct, P = ([ct, x]) => `${px(x).toFixed(2)} ${py(ct).toFixed(2)}`;
const seg = (p, q, a = '') => `<path d="M${P(p)}L${P(q)}" ${a}/>`;
class SpaceTime extends (globalThis.HTMLElement ?? class {}) {
  static observedAttributes = ['beta', 'view'];
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${CSS}</style><div class="grid">
      <div class="ctl"><label><i>β</i><input type="range" min="${-BMAX}" max="${BMAX}" step="0.01" aria-label="Velocity of S′ in units of c"><output class="b"></output></label>
      <div class="row"><span><i>γ</i> = <output class="g"></output></span><span><i>Y</i> = <output class="y"></output></span>
      <button class="zero"><i>β</i> = 0</button><button class="rest">rest frame of C</button>
      <span class="seg" role="group" aria-label="The frame in which the diagram is drawn">diagram of<button class="vs"><i>S</i></button><button class="vp"><i>S′</i></button></span></div></div>
      <svg viewBox="0 0 ${W} ${H}" tabindex="0" role="img" aria-label="Spacetime diagram with the axes of the frames S and S′. Event C can be dragged, or moved with the arrow keys in steps of 0.1 m."></svg>
      <div class="tab"><div class="ord" aria-live="polite"></div>
      <table><thead><tr class="u"><th></th><th class="s" colspan="2">in <i>S</i> (m)</th><th class="p" colspan="2">in <i>S′</i> (m)</th><th>(m²)</th></tr>
      <tr><th></th><th class="s"><i>ct</i></th><th class="s"><i>x</i></th><th class="p"><i>ct′</i></th><th class="p"><i>x′</i></th><th><i>c</i>²<i>t′</i>² − <i>x′</i>²</th></tr></thead><tbody></tbody></table>
      <div class="hint u">C can be dragged.</div></div></div>`;
    this.ev = Object.fromEntries(Object.entries(EVENTS).map(([k, v]) => [k, [...v]]));
    this.beta = this.attrBeta() ?? 0.5; this.mix = this.attrView();     // mix: 0 drawn in S, 1 drawn in S'
    const inp = r.querySelector('input'), svg = r.querySelector('svg');
    inp.addEventListener('input', () => { cancelAnimationFrame(this.raf); this.beta = +inp.value; this.mix = Math.round(this.mix); this.draw(); });
    r.querySelector('.zero').onclick = () => this.go({ beta: 0 });
    r.querySelector('.rest').onclick = () => { const b = restBeta(...this.ev.C); if (Math.abs(b) <= BMAX) this.go({ beta: b }); };
    r.querySelector('.vs').onclick = () => this.go({ mix: 0 }); r.querySelector('.vp').onclick = () => this.go({ mix: 1 });
    // Dragging C: the svg keeps the pointer, its contents are redrawn on every move. The pointer is read in the frame of the diagram.
    const move = (ct, x) => { const c = (v) => Math.max(0.2 - R, Math.min(R - 0.2, Math.round(v * 10) / 10)); this.ev.C = [c(ct), c(x)]; this.draw(); };
    const at = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return boost(-this.drawn(), (Y0 - p.y) / K, (p.x - X0) / K); };
    svg.addEventListener('pointerdown', (e) => { if (!e.target.closest?.('.hit')) return; this.drag = true; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
    // touch-action on .hit is not honoured on a child of an svg: a finger on C would scroll the page. Stop the scroll at
    // the touch itself; a finger elsewhere on the diagram still scrolls. In Chromium pointerdown comes first and its
    // pointer capture makes the svg the target of the touch, so this.drag tells that the finger is on C.
    svg.addEventListener('touchstart', (e) => { if (this.drag || e.target.closest?.('.hit')) e.preventDefault(); }, { passive: false });
    svg.addEventListener('pointermove', (e) => { if (this.drag) move(...at(e)); });
    const stop = () => { this.drag = false; }; svg.addEventListener('pointerup', stop); svg.addEventListener('pointercancel', stop);
    svg.addEventListener('keydown', (e) => {
      const d = { ArrowUp: [0.1, 0], ArrowDown: [-0.1, 0], ArrowRight: [0, 0.1], ArrowLeft: [0, -0.1] }[e.key];
      if (d) { e.preventDefault(); move(this.ev.C[0] + d[0], this.ev.C[1] + d[1]); }
    });
    this.draw();
    (this.ro = new ResizeObserver(([e]) => { const w = e.contentRect.width; if (w && w !== this.w) { this.w = w; this.draw(); } })).observe(svg);
    const sync = () => this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  disconnectedCallback() { this.mo?.disconnect(); this.ro?.disconnect(); cancelAnimationFrame(this.raf); }
  attributeChangedCallback(name, old, now) {
    if (!this.shadowRoot || old === now) return;
    if (name === 'beta') { const b = this.attrBeta(); if (b !== null) this.go({ beta: b }); } else this.go({ mix: this.attrView() });
  }
  attrBeta() { const b = parseFloat(this.getAttribute('beta')); return Number.isFinite(b) ? Math.max(-BMAX, Math.min(BMAX, b)) : null; }
  attrView() { return /^s\s*(['′’p]|prime)$/i.test((this.getAttribute('view') ?? '').trim()) ? 1 : 0; }
  drawn() { return Math.tanh(this.mix * rapidity(this.beta)); }      // the velocity in S of the frame the diagram is drawn in
  // A change made by a button is shown as a motion of 0.45 s, even in rapidity; with "reduce motion" it is a jump.
  go({ beta = this.beta, mix = this.mix }) {
    cancelAnimationFrame(this.raf);
    const y0 = rapidity(this.beta), y1 = rapidity(beta), m0 = this.mix, t0 = performance.now();
    const T = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches || (y0 === y1 && m0 === mix) ? 0 : 450;
    const step = (t) => {
      const u = T ? Math.min(1, Math.max(0, (t - t0) / T)) : 1, e = u * u * (3 - 2 * u);
      this.beta = u < 1 ? Math.tanh(y0 + (y1 - y0) * e) : beta; this.mix = u < 1 ? m0 + (mix - m0) * e : mix;
      this.draw(); if (u < 1) this.raf = requestAnimationFrame(step);
    };
    step(t0);
  }
  draw() {
    const r = this.shadowRoot, svg = r.querySelector('svg'), b = this.beta, g = gammaOf(b);
    // Text of the diagram: 18 units on a slide (16.7 px at 400 px width); in the notes at least 13 px on the screen, also on a phone.
    const fs = this.hasAttribute('slide') ? 18 : Math.min(17, Math.max(13, Math.round(13.5 * W / (this.w || W))));
    const inS = this.mix < 0.5, bd = this.drawn(), wS = -bd, wP = compose(b, -bd);   // the velocities of S and S' in the frame of the diagram
    const fromS = (ct, x) => boost(bd, ct, x), fromP = (ct, x) => boost(-wP, ct, x);  // coordinates in S, in S' → in the diagram
    const [cC, xC] = this.ev.C, bC = restBeta(cC, xC), canRest = Math.abs(bC) <= BMAX;
    r.querySelector('input').value = b; r.querySelector('.b').textContent = f(b, 3);
    r.querySelector('.g').textContent = f(g, 3); r.querySelector('.y').textContent = f(rapidity(b), 3);
    const rest = r.querySelector('.rest'); rest.disabled = !canRest;
    rest.title = canRest ? `Sets β = ${f(bC, 3)}` : Number.isNaN(bC) ? 'C is not inside the light cone of A: no frame has C on its ct′ axis.' : `This needs |β| = ${f(Math.abs(bC), 3)}, more than ${BMAX}.`;
    r.querySelector('.vs').setAttribute('aria-pressed', inS); r.querySelector('.vp').setAttribute('aria-pressed', !inS);
    // The grid of a frame (lines of constant time and of constant position every STEP m) and its axes with a mark at every metre.
    // A frame moving at w shows its coordinates up to R √((1 + |w|)/(1 − |w|)) inside the drawn region.
    const reach = (w) => Math.ceil(R * Math.sqrt((1 + Math.abs(w)) / (1 - Math.abs(w))));
    const grid = (m, w) => { let s = ''; for (let k = STEP; k <= reach(w); k += STEP) for (const q of [k, -k]) s += seg(m(q, -L), m(q, L)) + seg(m(-L, q), m(L, q)); return s; };
    const axes = (m, w) => { let s = seg(m(-L, 0), m(L, 0)) + seg(m(0, -L), m(0, L)); for (let k = -reach(w); k <= reach(w); k++) if (k) s += seg(m(k, -0.12), m(k, 0.12), 'stroke-width=".8"') + seg(m(-0.12, k), m(0.12, k), 'stroke-width=".8"'); return s; };
    // c²t² − x² = const through an event: the same curve in every frame, the event moves along it.
    const hyp = (k) => {
      const [ct, x] = this.ev[k], s2 = interval(ct, x), pts = []; if (Math.abs(s2) < 1e-9) return '';
      for (let i = 0; i <= 160; i++) { const u = (R + 0.2) * (i / 80 - 1); pts.push(s2 > 0 ? [Math.sign(ct) * Math.sqrt(s2 + u * u), u] : [u, Math.sign(x) * Math.sqrt(u * u - s2)]); }
      return `<path d="M${pts.map(P).join('L')}" stroke="var(${k === 'C' ? '--c2' : '--dim'})" stroke-width="${k === 'C' ? 1.4 : 1}"/>`;
    };
    // When an event happens in S': the line of constant t' through it, up to a mark on the ct' axis.
    let when = '', marks = '';
    for (const k of ['B', 'C', 'D']) { const q = fromP(boost(b, ...this.ev[k])[0], 0); when += seg(fromS(...this.ev[k]), q); marks += `<circle cx="${px(q[1]).toFixed(2)}" cy="${py(q[0]).toFixed(2)}" r="3"/>`; }
    // Axis names: those of the frame of the diagram outside, with the unit; those of the other frame at the ends of its tilted
    // axes, on the side away from the light line, clear of the axis itself.
    const [n0, n1, w] = inS ? [['ct', 'x', ''], ['ct′', 'x′', 'a'], wP] : [['ct′', 'x′', 'a'], ['ct', 'x', ''], wS], s = w >= 0 ? 1 : -1;
    const x0 = X0 - K * R, x1 = X0 + K * R, y0 = Y0 - K * R, y1 = Y0 + K * R, top = y0 - 8;
    const names = `<text class="${n0[2]}" x="${X0}" y="${top}" text-anchor="middle"><tspan class="v">${n0[0]}</tspan> (m)</text>
      <text class="${n0[2]}" x="${x1 + 6}" y="${Y0 + fs * 0.35}"><tspan class="v">${n0[1]}</tspan> (m)</text>
      <text class="v ${n1[2]}" x="${px(R * w) - w * (fs + 2) - s * 5}" y="${y0 + fs + 2}" text-anchor="${s > 0 ? 'end' : 'start'}">${n1[0]}</text>
      <text class="v ${n1[2]}" x="${x1 - 6}" y="${py(R * w) + w * (6 + 1.1 * fs) + (s > 0 ? 0.75 * fs + 3 : -4)}" text-anchor="end">${n1[1]}</text>
      <text class="l" x="${x0}" y="${top}"><tspan class="v">${n0[1]}</tspan> = −<tspan class="v">${n0[0]}</tspan></text>
      <text class="l" x="${x1}" y="${top}" text-anchor="end">light: <tspan class="v">${n0[1]}</tspan> = <tspan class="v">${n0[0]}</tspan></text>`;
    const nums = [-4, -2, 0, 2, 4].map((k) => `<text class="d" x="${px(k)}" y="${y1 + fs + 2}" text-anchor="middle">${f(k, 0)}</text><text class="d" x="${x0 - 6}" y="${py(k) + fs * 0.35}" text-anchor="end">${f(k, 0)}</text>`).join('');
    // The events; one that has left the drawn region is not shown, a name near the edge stays inside the frame.
    const off = { A: [s * fs * 1.55, fs * 1.05, s > 0 ? 'start' : 'end'], B: [8, -8, 'start'], C: [-12, -10, 'end'], D: [-8, -9, 'end'] };
    const dots = Object.entries(this.ev).map(([k, e]) => {
      const c = k === 'C', [ct, x] = fromS(...e), [dx, dy, an] = off[k], at = `cx="${px(x).toFixed(2)}" cy="${py(ct).toFixed(2)}"`;
      if (Math.max(Math.abs(ct), Math.abs(x)) > R) return '';
      const tx = Math.max(x0 + (an === 'end' ? fs : 4), Math.min(x1 - (an === 'end' ? 4 : fs), px(x) + dx)), ty = Math.max(y0 + fs, Math.min(y1 - 5, py(ct) + dy));
      return `${c ? `<circle class="hit" ${at} r="22" fill="transparent"><title>C can be dragged</title></circle><circle ${at} r="9.5" fill="none" stroke="var(--c2)" stroke-opacity=".55" pointer-events="none"/>` : ''}
        <circle ${at} r="${c ? 5 : 4}" fill="var(${c ? '--c2' : '--fg'})" pointer-events="none"/>
        <text class="${c ? 'c' : ''}" x="${tx.toFixed(2)}" y="${ty.toFixed(2)}" text-anchor="${an}" pointer-events="none">${k}</text>`;
    }).join('');
    const box = `x="${x0}" y="${y0}" width="${2 * K * R}" height="${2 * K * R}"`;
    svg.style.fontSize = `${fs}px`; svg.innerHTML = `<defs><clipPath id="box"><rect ${box}/></clipPath></defs>
      <g clip-path="url(#box)" fill="none">
        <g stroke="var(--hair)" stroke-width=".8">${grid(fromS, wS)}</g><g stroke="var(--acc)" stroke-width=".8" class="gp">${grid(fromP, wP)}</g>
        <g stroke="var(--c3)" stroke-width="1.1" stroke-dasharray="7 3 1.5 3">${seg([-R, -R], [R, R])}${seg([-R, R], [R, -R])}</g>
        ${hyp('B')}${hyp('D')}${hyp('C')}<g stroke="var(--acc)" stroke-width="1" stroke-dasharray="4 3">${when}</g>
        <g stroke="var(--fg)" stroke-width="1.2">${axes(fromS, wS)}</g><g stroke="var(--acc)" stroke-width="1.8">${axes(fromP, wP)}</g>
        <g fill="var(--acc)">${marks}</g></g>
      <rect ${box} fill="none" stroke="var(--hair)"/>${nums}${names}${dots}`;
    r.querySelector('tbody').innerHTML = Object.entries(this.ev).map(([k, [ct, x]]) => {
      const [cp, xp] = boost(b, ct, x);
      return `<tr class="${k === 'C' ? 'c' : ''}"><td>${k}</td><td class="s">${f(ct)}</td><td class="s">${f(x)}</td><td>${f(cp)}</td><td>${f(xp)}</td><td>${f(interval(cp, xp))}</td></tr>`;
    }).join('');
    const ord = `<div>In <i>S</i>: ${orderIn(0, this.ev)}.</div><div>In <i>S′</i>: ${orderIn(b, this.ev)}.</div>`;
    if (ord !== this.ord) r.querySelector('.ord').innerHTML = this.ord = ord;
  }
}
if (globalThis.customElements && !customElements.get('space-time')) customElements.define('space-time', SpaceTime);
export default { render({ el }) { el.append(document.createElement('space-time')); } };
