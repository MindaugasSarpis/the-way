// The plane pendulum and its phase portrait: the custom element <pendulum-phase>. No framework: the notes page loads
// it through MyST's widget interface (render({el})), a slide uses the tag itself with the attribute `slide`.
// What is drawn: the pendulum with its angle θ and an arrow for its speed, and beside it the plane (θ, p) with the
// state as a point; dashed lines carry the point to the two axes. Colours as in fig-C1-pendulum-phase of the notes:
// closed curves and a swinging state in c1, open curves and a rotating state in c3, the separatrix in c2. A set of
// states is a disc with its outline, 400 states inside it, and 50 of them as pendulums on the left.
// Three layouts: beside each other (notes), the same with larger text (`slide`), and the pendulum above the plane
// when the element is narrower than 560 px (a phone).
// Units inside: m = ℓ = g = 1, so ω₀ = √(g/ℓ) = 1, the small-oscillation period is T₀ = 2π, energies are in mgℓ,
// and the vertical coordinate p = p_θ/(mℓ²ω₀) is equal to θ̇/ω₀. Then H = p²/2 + 1 − cos θ (section 6 of the notes),
// with the separatrix at H = 2 (2mgℓ).
// Integrator: Störmer–Verlet (leapfrog), a symplectic map. Each step is a composition of shears of phase space, so it
// keeps phase-space area exactly, whatever the step; the energy error stays bounded (a few 1e-5 of H here) instead
// of growing. The area of the shown outline is then limited only by how finely the outline is sampled: it starts as
// 200 points on the circle, and a point is inserted, integrated from its own start on the circle, wherever two
// neighbours are farther apart than 0.02 (about 1 px). checks/test_pendulum_phase.mjs tests all of this.
export const T0 = 2 * Math.PI;
export const H = (q, p) => p * p / 2 + 1 - Math.cos(q);
/** n Störmer–Verlet steps of length h from (q, p): kick, drift, kick. */
export const step = (q, p, h, n = 1) => {
  for (let i = 0; i < n; i++) { p -= h / 2 * Math.sin(q); q += h * p; p -= h / 2 * Math.sin(q); }
  return [q, p];
};
/** Area of the polygon with vertices (q[i], p[i]) (the shoelace formula); q must not be wrapped. */
export const area = (q, p) => {
  let a = 0; for (let i = 0, j = q.length - 1; i < q.length; j = i++) a += q[j] * p[i] - q[i] * p[j];
  return Math.abs(a) / 2;
};
/** The circle of radius r around c = [q, p] as n points; s is each point's angle on the circle. */
export const ring = (c, r, n = 200) => {
  const b = { s: [], q: [], p: [] };
  for (let k = 0; k < n; k++) { const s = 2 * Math.PI * k / n; b.s.push(s); b.q.push(c[0] + r * Math.cos(s)); b.p.push(c[1] + r * Math.sin(s)); }
  return b;
};
/** Insert points into the outline b (after n steps of length h) until no two neighbours are farther apart than dmax. */
export const refine = (b, c, r, h, n, dmax = 0.02, cap = 16000) => {
  for (let added = 1; added && b.q.length < cap;) {
    const o = { s: [], q: [], p: [] }, N = b.q.length; added = 0;
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N; o.s.push(b.s[i]); o.q.push(b.q[i]); o.p.push(b.p[i]);
      if (N + added < cap && Math.hypot(b.q[j] - b.q[i], b.p[j] - b.p[i]) > dmax) {
        const s = (b.s[i] + b.s[j] + (j ? 0 : 2 * Math.PI)) / 2, [q, p] = step(c[0] + r * Math.cos(s), c[1] + r * Math.sin(s), h, n);
        o.s.push(s); o.q.push(q); o.p.push(p); added++;
      }
    }
    b = o;
  }
  return b;
};
const H_STEP = T0 / 600, RATE = 200, R_DISC = 0.25, N_IN = 400, T_END = 10, CAP = 16000;   // 600 steps per T₀, T₀ lasts 3 s
const PRESETS = [['Oscillation', [0, 1.2], [0, 1.2]], ['Near the separatrix', [0, 1.95], [0, 1.7]], ['Rotation', [0, 2.4], [0, 2.4]]];
const K = 52, W = T0 * K, HP = 6 * K;   // the plane: 52 px for one radian and for one unit of p
// X0, Y0: corner of the plane; PX, PY, RL: pivot and length of the pendulum; fs: size of the text, all in units of the picture
const WIDE = { VW: 680, X0: 322, Y0: 30, PX: 146, PY: 30 + HP / 2, RL: 88, fs: 14 };
const LAY = { wide: WIDE, slide: { ...WIDE, fs: 19 }, narrow: { VW: 404, X0: 50, Y0: 204, PX: 50 + W / 2, PY: 86, RL: 58, fs: 17 } };
// Level curves H = e (in mgℓ) that are always shown: closed ones of amplitude 81°, 107° and 134°, and open ones;
// none of them close to the curve of a preset (H = 0.72, 1.90 and 2.88).
// The words stand where the presets do not pass: "oscillation" above the stable equilibrium, "rotation" in a corner,
// "separatrix" along the lower branch of the curve, on its outer side.
const CLOSED = [0.85, 1.3, 1.7], OPEN = [3.3, 4.1];
const x = (q) => (q + Math.PI) * K, y = (p) => HP / 2 - p * K, wrap = (q) => q - T0 * Math.floor((q + Math.PI) / T0);
const CSS = `
:host{display:block;--fg:var(--pp-fg,#1a1a1a);--dim:var(--pp-dim,#5f6872);--acc:var(--pp-acc,#0b5c8a);--c2:var(--pp-c2,#a8442a);--c3:var(--pp-c3,#2f7048);--hair:var(--pp-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--pp-font,system-ui,sans-serif)}
:host(.is-dark){--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--c3:#8ff2b0;--hair:#343b44}
.box{display:grid;grid-template-areas:"row" "pic" "out";--st:var(--acc);--rg:var(--acc)} .row{grid-area:row;display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px} .row .gap{width:10px}
button{font:inherit;color:var(--fg);background:none;border:1px solid var(--hair);border-radius:0;padding:5px 10px;cursor:pointer;min-height:38px}
button[aria-pressed=true]{border-color:var(--acc);color:var(--acc);box-shadow:inset 0 -2px 0 var(--acc)} [data-a=play]{min-width:4.4em}
i,.m{font-family:serif;font-style:italic} svg{grid-area:pic;width:100%;height:auto;display:block}
text{fill:var(--fg);font-size:14px;font-variant-numeric:tabular-nums} .d{fill:var(--dim)} .hit{cursor:crosshair;fill:transparent}
.out{grid-area:out;display:flex;flex-wrap:wrap;gap:4px 22px;margin-top:8px;min-height:1.4em;font-variant-numeric:tabular-nums} .out b{color:var(--rg);font-weight:600} .out .r{color:var(--rg)}
:host(.narrow) svg{max-width:470px;margin:0 auto} :host(.narrow) text{font-size:17px} :host(.narrow) .out{min-height:4.2em;align-content:start}
/* <pendulum-phase slide>: for a lecture room, the controls and the result in a column right of the picture.
   No text under 16 px at 980 px canvas width (the picture is drawn at about 0.93 of its size there). */
:host([slide]){font-size:22px} :host([slide]) .box{grid-template-columns:1fr 9.4em;grid-template-areas:"pic row" "pic out";column-gap:18px;align-content:start}
:host([slide]) .row{flex-direction:column;flex-wrap:nowrap;gap:10px;margin:0} :host([slide]) .gap,:host([slide]) .preset{display:none}
:host([slide]) button{padding:4px 12px;text-align:left;border-color:var(--dim)} :host([slide]) button[aria-pressed=true]{border-color:var(--acc)} :host([slide]) svg{max-height:var(--pp-h,360px)} :host([slide]) text{font-size:19px}
:host([slide]) .out{flex-direction:column;flex-wrap:nowrap;gap:5px;margin-top:20px}`;
const sv = (t, a, s = '') => `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}>${s}</${t}>`;
const ln = (d, stroke, w = 1, more = {}) => sv('path', { d, style: `fill:none;stroke:var(${stroke});stroke-width:${w}`, ...more });
const f1 = (v) => v.toFixed(1);
/** Path of the level curve H = e: a closed loop for e < 2, the branch with the sign of s above it. It is left out
    inside the boxes bx ({x, y, w, h}: centre and half sides), where a word or a mark stands. */
const curve = (e, s = 1, bx = [], n = 240) => {
  let d = '', pen = 0; const m = e < 2 ? Math.acos(1 - e) : 0;
  for (let k = 0; k <= n; k++) {
    const u = 2 * Math.PI * k / n, q = e < 2 ? m * Math.cos(u) : u - Math.PI, X = x(q), Y = y((e < 2 ? Math.sign(Math.sin(u)) : s) * Math.sqrt(Math.max(0, 2 * (e - 1 + Math.cos(q)))));
    if (bx.some((b) => Math.abs(X - b.x) < b.w && Math.abs(Y - b.y) < b.h)) { pen = 0; continue; }
    d += `${pen ? 'L' : 'M'}${f1(X)} ${f1(Y)}`; pen = 1;
  }
  return d;
};
/** The period of the motion of energy e (in mgℓ) in units of T₀: 2K(k)/π with k² = e/2 for an oscillation
    (eq-C1-pendulum-period), and the time of one turn, kK(k)/π with k² = 2/e, for a rotation. K from the
    arithmetic-geometric mean: K(k) = π / (2 agm(1, √(1 − k²))). */
const period = (e) => {
  let a = 1, b = Math.sqrt(Math.max(1e-24, e < 2 ? 1 - e / 2 : 1 - 2 / e));
  while (Math.abs(a - b) > 1e-14 * a) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
  return (e < 2 ? 1 : Math.sqrt(1 / (2 * e))) / a;
};
const edge = (b) => { let s = 0; for (let i = 0, j = b.q.length - 1; i < b.q.length; j = i++) s += Math.hypot(b.q[i] - b.q[j], b.p[i] - b.p[j]); return s; };
const num = (v, n) => v.toFixed(n).replace('-', '−');
class PendulumPhase extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() { if (!this.shadowRoot) this.build(); this.live(); }
  build() {
    this.attachShadow({ mode: 'open' });
    this.mode = this.getAttribute('mode') === 'set' ? 'set' : 'one';
    this.play = !this.hasAttribute('paused') && !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    this.render(); this.start(PRESETS[1][this.mode === 'set' ? 2 : 1], 1);
  }
  layout() { return this.hasAttribute('slide') ? 'slide' : this.clientWidth && this.clientWidth < 560 ? 'narrow' : 'wide'; }
  /** Everything that does not move, for the layout that fits the width; draw() places the rest. */
  render() {
    const r = this.shadowRoot, L = this.L = LAY[this.lay = this.layout()], { X0, Y0, PX, PY, RL, fs } = L, VH = Y0 + HP + 30;
    this.classList.toggle('narrow', this.lay === 'narrow');
    const osc = { x: W / 2, y: HP / 2 - 8 - fs * 0.62, w: 11 * fs * 0.235 + 4, h: fs * 0.62 };   // the box of the word "oscillation"
    const ends = this.ends = [{ x: 0, y: HP / 2, w: 6, h: 6 }, { x: W, y: HP / 2, w: 6, h: 6 }], bx = [osc, ...ends];   // the marks at θ = ±π
    // "separatrix": parallel to the lower branch p = −2 cos(θ/2) at θ = 2.05, whose slope there is sin(θ/2)
    const qa = 2.05, m = Math.sin(qa / 2), off = (6 + 0.76 * fs) / Math.hypot(m, 1), sx = f1(x(qa) + m * off), sy = f1(y(-2 * Math.cos(qa / 2)) + off), turn = (-Math.atan(m) * 180 / Math.PI).toFixed(1);
    const tick = (v, t) => ln(`M${x(v)} ${HP}v-5`, '--fg') + sv('text', { class: 'd', x: x(v), y: HP + fs + 6, 'text-anchor': 'middle' }, t);
    const both = (e) => curve(e, 1, bx) + curve(e, -1, bx);
    const zero = `M0 ${HP / 2}H${W}M${W / 2} 0V${f1(osc.y - osc.h)}M${W / 2} ${f1(osc.y + osc.h)}V${HP}`;
    // the angle written round the pendulum's circle, as on the horizontal axis of the plane
    const dial = [[0, '0', 0, RL + fs + 8, 'middle'], [Math.PI / 2, 'π/2', RL + 10, fs * 0.35, 'start'], [Math.PI, '±π', 0, -RL - 10, 'middle'], [-Math.PI / 2, '−π/2', -RL - 10, fs * 0.35, 'end']];
    r.innerHTML = `<style>${CSS}</style><div class="box"><div class="row" role="group" aria-label="Controls">
      <button data-mode="one">One state</button><button data-mode="set">A set of states</button><span class="gap"></span>
      ${PRESETS.map(([t], n) => `<button class="preset" data-n="${n}">${t}</button>`).join('')}<span class="gap"></span>
      <button data-a="play">Pause</button><button data-a="reset">Reset</button></div>
      <svg viewBox="0 0 ${L.VW} ${VH}" role="img" aria-label="A pendulum and its phase portrait; click in the portrait to choose the initial state">
        ${sv('circle', { cx: PX, cy: PY, r: RL, style: 'fill:none;stroke:var(--dim);stroke-opacity:.55;stroke-dasharray:2 4' })}
        ${ln(`M${PX} ${PY}v${RL}` + dial.map(([a]) => `M${f1(PX + (RL + 3) * Math.sin(a))} ${f1(PY + (RL + 3) * Math.cos(a))}L${f1(PX + (RL + 8) * Math.sin(a))} ${f1(PY + (RL + 8) * Math.cos(a))}`).join(''), '--dim', 1, { 'stroke-opacity': 0.55 })}
        ${dial.map(([, t, dx, dy, anchor]) => sv('text', { class: 'd', x: PX + dx, y: PY + dy, 'text-anchor': anchor }, t)).join('')}
        <path class="ens0" style="fill:none;stroke:var(--acc);stroke-linecap:round;stroke-opacity:.45" stroke-width="${f1(RL * 0.085)}"/><path class="ens1" style="fill:none;stroke:var(--c3);stroke-linecap:round;stroke-opacity:.45" stroke-width="${f1(RL * 0.085)}"/>
        <path class="arc" style="fill:none;stroke:var(--st);stroke-width:1.4"/><text class="m th" text-anchor="middle">θ</text>
        <path class="vel" style="fill:none;stroke:var(--st);stroke-width:2.2"/><path class="head" style="fill:var(--st)"/>
        <line class="rod" x1="${PX}" y1="${PY}" style="stroke:var(--fg);stroke-width:2"/>${sv('circle', { cx: PX, cy: PY, r: 3.5, style: 'fill:var(--fg)' })}
        <circle class="bob" style="fill:var(--st)"/>
        <svg x="${X0}" y="${Y0}" width="${W}" height="${HP}" viewBox="0 0 ${W} ${HP}">
          ${ln(zero, '--dim', 0.8, { 'stroke-opacity': 0.5, 'stroke-dasharray': '2 4' })}
          ${ln(CLOSED.map((e) => curve(e, 1, bx)).join(''), '--acc', 1, { 'stroke-opacity': 0.5 })}${ln(OPEN.map(both).join(''), '--c3', 1, { 'stroke-opacity': 0.5 })}
          ${ln(both(2.0000001), '--c2', 1.7)}
          ${sv('text', { x: osc.x, y: f1(osc.y + fs * 0.35), 'text-anchor': 'middle', style: 'fill:var(--acc)' }, 'oscillation')}${sv('text', { x: 8, y: f1(y(2.62)), style: 'fill:var(--c3)' }, 'rotation')}
          ${sv('text', { x: sx, y: sy, 'text-anchor': 'middle', transform: `rotate(${turn} ${sx} ${sy})`, style: 'fill:var(--c2)' }, 'separatrix')}
          ${sv('circle', { cx: W / 2, cy: HP / 2, r: 3, style: 'fill:var(--fg)' })}${[0, W].map((cx) => sv('circle', { cx, cy: HP / 2, r: 4.5, style: 'fill:none;stroke:var(--fg);stroke-width:1.3' })).join('')}
          <path class="ghost" style="fill:none;stroke-width:1.2;stroke-dasharray:4 4"/><circle class="gdisc" style="fill:none;stroke:var(--dim);stroke-dasharray:3 3"/>
          <path class="orbit" style="fill:none;stroke:var(--rg);stroke-width:1.9"/>
          <path class="disc0" style="fill:none;stroke:var(--dim);stroke-dasharray:3 3"/><g class="outline"></g>
          <path class="cloud0" style="fill:none;stroke:var(--acc);stroke-width:2.2;stroke-linecap:round;stroke-opacity:.5"/><path class="cloud1" style="fill:none;stroke:var(--c3);stroke-width:2.2;stroke-linecap:round;stroke-opacity:.5"/>
          <path class="guide" style="fill:none;stroke:var(--rg);stroke-width:1;stroke-dasharray:3 3;stroke-opacity:.75"/><path class="mark" style="fill:none;stroke:var(--rg);stroke-width:3.2"/>
          <circle class="pt" style="fill:var(--st)"/><rect class="hit" width="${W}" height="${HP}"/></svg>
        ${sv('rect', { x: X0, y: Y0, width: W, height: HP, style: 'fill:none;stroke:var(--fg);stroke-width:.8' })}
        <g transform="translate(${X0} ${Y0})">${tick(-Math.PI, '−π')}${tick(-Math.PI / 2, '−π/2')}${tick(0, '0')}${tick(Math.PI / 2, 'π/2')}${tick(Math.PI, 'π')}</g>
        ${sv('text', { x: X0 + W + 12, y: Y0 + HP + fs + 6, class: 'm' }, 'θ')}
        ${[-3, -2, -1, 0, 1, 2, 3].map((v) => (v ? ln(`M${X0} ${Y0 + y(v)}h5`, '--fg') : '') + (Math.abs(v) < 3 ? sv('text', { class: 'd', x: X0 - 9, y: f1(Y0 + y(v) + fs * 0.35), 'text-anchor': 'end' }, num(v, 0)) : '')).join('')}
        ${sv('text', { x: X0 - 34, y: Y0 - 10 }, `<tspan class="m">p</tspan><tspan class="m" font-size="${this.lay === 'wide' ? '0.75em' : '0.9em'}" dy="4">θ</tspan><tspan dy="-4"> / (</tspan><tspan class="m">mℓ</tspan>²<tspan class="m">ω</tspan>₀) = <tspan class="m td">θ</tspan> / <tspan class="m">ω</tspan>₀`)}<circle class="dot" r="${(fs * 0.065).toFixed(2)}" style="fill:var(--fg)" visibility="hidden"/>
      </svg><div class="out" aria-live="off"></div></div>`;
    this.q = (s) => r.querySelector(s);
    r.querySelectorAll('[data-mode]').forEach((b) => (b.onclick = () => { this.mode = b.dataset.mode; this.start(this.pre >= 0 ? PRESETS[this.pre][this.mode === 'set' ? 2 : 1] : this.c, this.pre); }));
    r.querySelectorAll('.preset').forEach((b) => (b.onclick = () => this.start(PRESETS[+b.dataset.n][this.mode === 'set' ? 2 : 1], +b.dataset.n)));
    this.q('[data-a=play]').onclick = () => { if (this.n >= this.end() || this.full) { this.start(this.c, this.pre); this.play = true; } else this.play = !this.play; this.draw(); };
    this.q('[data-a=reset]').onclick = () => this.start(this.c, this.pre);
    // A click or a tap starts from that state. With a mouse the state can also be dragged: the pendulum follows, and
    // the motion begins when the button is let go. Before a click, the level curve under the mouse is shown dashed.
    const hit = this.q('.hit'), at = (e) => { const o = new DOMPoint(e.clientX, e.clientY).matrixTransform(hit.getScreenCTM().inverse()); return [o.x / K - Math.PI, (HP / 2 - o.y) / K]; };
    hit.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; this.drag = this.byMouse = true; hit.setPointerCapture?.(e.pointerId); this.play = false; this.hover(null); this.start(at(e)); });
    hit.addEventListener('pointermove', (e) => { if (this.drag) this.start(at(e)); else if (e.pointerType === 'mouse') this.hover(at(e)); });
    const up = () => { if (this.drag) { this.drag = false; this.play = true; this.draw(); setTimeout(() => (this.byMouse = false)); } };
    hit.addEventListener('pointerup', up); hit.addEventListener('pointercancel', up); hit.addEventListener('pointerleave', () => this.hover(null));
    hit.addEventListener('click', (e) => { if (this.byMouse) { this.byMouse = false; return; } this.play = true; this.start(at(e)); });
    this.dotted = false; if (this.s) this.draw();
  }
  /** The dot of θ̇ in the title of the vertical axis. A combining dot lands beside the letter in some fonts, so the dot
      is drawn above the letter once the letter has a place (not while the element is hidden). */
  dot() {
    const { fs, Y0 } = this.L; let b;
    try { b = this.q('.td').getExtentOfChar(0); } catch { return; }
    if (!b?.width) return;
    const c = this.q('.dot'); c.setAttribute('cx', f1(b.x + b.width / 2 + fs * 0.1)); c.setAttribute('cy', f1(Y0 - 10 - fs * 0.88)); c.setAttribute('visibility', 'visible'); this.dotted = true;
  }
  /** The level curve through the state o = [θ, p] under the mouse, dashed; in "A set of states" also the disc. */
  hover(o) {
    const g = this.q('.ghost'), d = this.q('.gdisc'), e = o && H(...o);
    g.setAttribute('d', o ? curve(e, Math.sign(o[1]) || 1, this.ends) : ''); g.style.stroke = o ? `var(${e < 2 ? '--acc' : '--c3'})` : '';
    d.setAttribute('cx', o ? x(o[0]) : 0); d.setAttribute('cy', o ? y(o[1]) : 0); d.setAttribute('r', o && this.mode === 'set' ? R_DISC * K : 0);
  }
  live() {
    const sync = () => this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    (this.io = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen && !this.dotted) this.dot(); })).observe(this);
    // The new layout is drawn in the next frame, not inside the observer's callback: render() changes the height of
    // this element, and doing that inside the callback makes WebKit report a ResizeObserver loop.
    if (globalThis.ResizeObserver) (this.ro = new ResizeObserver(() => {
      if (!this.rq) this.rq = requestAnimationFrame(() => { this.rq = 0; if (this.layout() !== this.lay) this.render(); });
    })).observe(this);
    const frame = (ts) => {
      if (this.play && this.seen !== false && this.last !== undefined) { this.acc += Math.min(0.1, (ts - this.last) / 1000) * RATE; const k = Math.min(Math.floor(this.acc), this.end() - this.n); this.acc -= Math.floor(this.acc); if (k > 0) this.advance(k); if (this.n >= this.end()) this.play = false; this.draw(); }
      this.last = ts; this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }
  disconnectedCallback() { this.mo?.disconnect(); this.io?.disconnect(); this.ro?.disconnect(); cancelAnimationFrame(this.raf); cancelAnimationFrame(this.rq); }
  end() { return this.mode === 'set' ? T_END * 600 : Infinity; }
  /** Begin at the state c = [θ, p] at t = 0; pre is the preset it came from, if any. */
  start(c, pre = -1) {
    this.c = [wrap(c[0]), Math.max(-3, Math.min(3, c[1]))]; this.pre = pre; this.n = 0; this.acc = 0; this.s = [...this.c]; this.full = false;
    if (this.mode === 'set') {
      const g = Math.PI * (3 - Math.sqrt(5)); this.Q = new Float64Array(N_IN); this.P = new Float64Array(N_IN); this.G = new Uint8Array(N_IN);
      for (let k = 0; k < N_IN; k++) { const rr = R_DISC * Math.sqrt((k + 0.5) / N_IN); this.Q[k] = this.c[0] + rr * Math.cos(k * g); this.P[k] = this.c[1] + rr * Math.sin(k * g); this.G[k] = H(this.Q[k], this.P[k]) < 2 ? 0 : 1; }
      this.b = ring(this.c, R_DISC); this.A0 = area(this.b.q, this.b.p); this.E0 = edge(this.b);
    }
    this.draw();
  }
  advance(k) {
    this.s = step(this.s[0], this.s[1], H_STEP, k); this.n += k;
    if (this.mode !== 'set') return;
    for (let i = 0; i < N_IN; i++) [this.Q[i], this.P[i]] = step(this.Q[i], this.P[i], H_STEP, k);
    const b = this.b; for (let i = 0; i < b.q.length; i++) [b.q[i], b.p[i]] = step(b.q[i], b.p[i], H_STEP, k);
    this.b = refine(b, this.c, R_DISC, H_STEP, this.n, 0.02, CAP);
    if (this.b.q.length >= CAP) { this.full = true; this.play = false; }
  }
  /** For the still and the tests: show a mode and state at time t (in T₀), paused. */
  show({ mode = 'set', c = PRESETS[1][2], t = 2 } = {}) {
    this.mode = mode; this.play = false; this.start(c); const n = Math.round(t * 600);
    for (let k = 0; k < n && !this.full; k += 10) this.advance(Math.min(10, n - k));
    this.draw(); return this.mode === 'set' ? { A: area(this.b.q, this.b.p), A0: this.A0, N: this.b.q.length } : { H: H(...this.s) };
  }
  draw() {
    const { PX, PY, RL, fs } = this.L, set = this.mode === 'set', [q, p] = this.s, w = wrap(q), e = H(q, p), rg = `var(${e < 2 ? '--acc' : '--c3'})`;
    const at = (s, o) => { const n = this.q(s); for (const k in o) n.setAttribute(k, o[k]); };
    // --rg: the colour of the kind of motion; --st: the colour of the state that the pendulum shows (the middle of a set is drawn in the text colour)
    this.q('.box').style.setProperty('--rg', rg); this.q('.box').style.setProperty('--st', set ? 'var(--fg)' : rg);
    this.shadowRoot.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === this.mode)));
    this.shadowRoot.querySelectorAll('.preset').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.n === this.pre)));
    this.q('[data-a=play]').textContent = this.play ? 'Pause' : 'Play';
    // the pendulum: rod, bob, the angle from the vertical, and an arrow along the motion whose length is proportional to p
    const sn = Math.sin(q), cs = Math.cos(q), rb = RL * (set ? 0.08 : 0.11), bx = PX + RL * sn, by = PY + RL * cs, ra = RL * 0.4;
    at('.rod', { x2: f1(bx - rb * sn), y2: f1(by - rb * cs) }); at('.bob', { cx: f1(bx), cy: f1(by), r: f1(rb) });
    at('.arc', { d: Math.abs(w) < 0.05 ? '' : `M${PX} ${PY + ra}A${ra} ${ra} 0 0 ${w > 0 ? 0 : 1} ${f1(PX + ra * Math.sin(w))} ${f1(PY + ra * Math.cos(w))}` });
    // θ stands in the middle of the angle, farther out while the angle is small, and is left out when there is no room
    const lr = Math.min(RL * 0.84, Math.max(RL * 0.62, 1.5 * fs / Math.max(Math.abs(w), 0.01)));
    at('.th', { x: f1(PX + lr * Math.sin(w / 2)), y: f1(PY + lr * Math.cos(w / 2) + fs * 0.35), opacity: Math.max(0, Math.min(1, (lr * Math.abs(w) - fs) / (0.4 * fs))).toFixed(2) });
    const la = Math.abs(p) * RL * 0.24, hl = Math.min(RL * 0.11, la), hw = hl * 0.45, tx = Math.sign(p) * cs, ty = -Math.sign(p) * sn, ex = bx + tx * (rb + la), ey = by + ty * (rb + la), ux = ex - tx * hl, uy = ey - ty * hl;
    at('.vel', { d: la < 2 ? '' : `M${f1(bx)} ${f1(by)}L${f1(ux)} ${f1(uy)}` });
    at('.head', { d: la < 2 ? '' : `M${f1(ex)} ${f1(ey)}L${f1(ux - ty * hw)} ${f1(uy + tx * hw)}L${f1(ux + ty * hw)} ${f1(uy - tx * hw)}Z` });
    // the state in the plane, with its level curve and the lines to the two axes
    at('.pt', { cx: f1(x(w)), cy: f1(y(p)), r: set ? 3.5 : 5 });
    at('.orbit', { d: set ? '' : curve(Math.abs(e - 2) < 1e-6 ? 2.0000001 : e, Math.sign(p) || 1, this.ends) });
    at('.guide', { d: set ? '' : `M${f1(x(w))} ${HP}V${f1(y(p))}H0` }); at('.mark', { d: set ? '' : `M${f1(x(w))} ${HP}v-9M0 ${f1(y(p))}h9` });
    const cl = ['', ''], en = ['', '']; let ol = '', d0 = '';
    if (set) {
      for (let i = 0; i < N_IN; i++) cl[this.G[i]] += `M${f1(x(wrap(this.Q[i])))} ${f1(y(this.P[i]))}h0`;
      for (let i = 0; i < N_IN; i += 8) en[this.G[i]] += `M${f1(PX + RL * Math.sin(this.Q[i]))} ${f1(PY + RL * Math.cos(this.Q[i]))}h0`;
      // the outline: each piece in the colour of its motion, the inside filled; drawn again for every turn it reaches into
      const b = this.b, N = b.q.length, pts = new Array(N), run = ['', '']; let lo = Infinity, hi = -Infinity, last = -1;
      for (let i = 0; i < N; i++) { pts[i] = `${f1(x(b.q[i]))} ${f1(y(b.p[i]))}`; if (b.q[i] < lo) lo = b.q[i]; if (b.q[i] > hi) hi = b.q[i]; }
      for (let i = 0; i < N; i++) { const g = H(b.q[i], b.p[i]) < 2 ? 0 : 1; if (g !== last) run[g] += `M${pts[i]}`; run[g] += `L${pts[(i + 1) % N]}`; last = g; }
      const mixed = run[0] && run[1], fill = `M${pts.join('L')}Z`, r = R_DISC * K;
      for (let k = Math.ceil((lo - Math.PI) / T0); k <= Math.floor((hi + Math.PI) / T0); k++) {
        const g = `<g transform="translate(${(-k * W).toFixed(2)} 0)" style="stroke-width:1.3;stroke-linejoin:round;fill:none">`;
        ol += mixed ? `${g}<path d="${fill}" style="fill:var(--dim);fill-opacity:.2"/><path d="${run[0]}" style="stroke:var(--acc)"/><path d="${run[1]}" style="stroke:var(--c3)"/></g>`
          : `${g}<path d="${fill}" style="fill:var(--rg);fill-opacity:.22;stroke:var(--rg)"/></g>`;
      }
      for (const cx of [-W, 0, W]) d0 += `M${f1(x(this.c[0]) + cx - r)} ${f1(y(this.c[1]))}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
    }
    at('.cloud0', { d: cl[0] }); at('.cloud1', { d: cl[1] }); at('.ens0', { d: en[0] }); at('.ens1', { d: en[1] }); at('.disc0', { d: d0 }); this.q('.outline').innerHTML = ol;
    if (!this.dotted) this.dot();
    const t = `<span>t = ${num(this.n / 600, 2)} <i>T</i>₀</span>`, T = period(e);
    this.q('.out').innerHTML = !set ? `${t}<b><i>H</i> = ${num(e, 3)} <i>mgℓ</i></b><span class="r">${e < 2 ? 'oscillation' : 'rotation'}</span>`
      + (e < 2 ? `<span>amplitude ${(Math.acos(1 - e) * 180 / Math.PI).toFixed(0)}°</span><span>period ${T < 100 ? T.toFixed(2) : '> 100'} <i>T</i>₀</span>` : `<span>one turn in ${T < 100 ? T.toFixed(2) : '> 100'} <i>T</i>₀</span>`)
      : this.full ? `${t}<span>The outline needs more than ${CAP} points here; Reset, or choose a state farther from the separatrix.</span>`
        : `${t}<b>area <i>A</i>/<i>A</i>(0) = ${(area(this.b.q, this.b.p) / this.A0).toFixed(3)}</b><span>edge length × ${(edge(this.b) / this.E0).toFixed(2)}</span>`;
  }
}
if (globalThis.customElements && !customElements.get('pendulum-phase')) customElements.define('pendulum-phase', PendulumPhase);
export default { render({ el }) { el.append(document.createElement('pendulum-phase')); } };
