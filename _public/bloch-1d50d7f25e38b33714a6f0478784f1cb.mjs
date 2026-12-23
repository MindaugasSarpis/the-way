// A spin ½ under successive measurements, drawn on the Bloch sphere: the custom element <q1-bloch>. No framework, no
// imports: the notes page loads it through MyST's widget interface (render({el})), a slide uses the tag itself
// (<q1-bloch slide>). The physics is sections 2 and 3 of Q1:
//   |+n⟩ = cos(θ/2)|↑⟩ + e^{iφ} sin(θ/2)|↓⟩ (eq-Q1-bloch); the state is drawn as its Bloch vector
//   s = (sin θ cos φ, sin θ sin φ, cos θ) = (⟨Sx⟩, ⟨Sy⟩, ⟨Sz⟩) / (ħ/2) (the notes print operators without a hat).
//   A measurement of the spin along the axis m gives +ħ/2 with P(+m) = |⟨+m|ψ⟩|² = cos²(Θ/2) = (1 + s·m)/2, Θ the
//   angle between s and m (eq-Q1-two-axes), and leaves the state |+m⟩ or |−m⟩ (eq-Q1-collapse). With fresh
//   preparation on, the state is put back before every measurement and the results are counted; the fraction of
//   +ħ/2 among N results scatters about cos²(Θ/2) with the spread √(p(1 − p)/N) (eq-Q1-projection-noise).
//   Precession is shown by <q1-precession> (section 3).
const D = Math.PI / 180;
export const vec = (th, ph) => [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const pPlus = (s, n) => Math.min(1, Math.max(0, (1 + dot(s, n)) / 2));
// Rotation of v about the unit vector k by the angle a (Rodrigues).
export const rotate = (v, k, a) => {
  const c = Math.cos(a), sn = Math.sin(a), kv = dot(k, v), x = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
  return v.map((vi, i) => vi * c + x[i] * sn + k[i] * kv * (1 - c));
};
export const measure = (s, n, u = Math.random()) => (u < pPlus(s, n) ? { r: 1, s: n.slice() } : { r: -1, s: n.map((c) => -c) });
// Amplitudes of |ψ⟩ in the z basis, with the phase convention of eq-Q1-bloch (the ↑ amplitude real and ≥ 0).
export const amplitudes = (s) => { const th = Math.acos(Math.max(-1, Math.min(1, s[2]))), ph = Math.atan2(s[1], s[0]); return { up: Math.cos(th / 2), down: Math.sin(th / 2), phase: ph }; };
const AX = { x: [90, 0], y: [90, 90], z: [0, 0] };
const CSS = `
:host{display:block;color-scheme:light;container-type:inline-size;padding-right:2px;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){color-scheme:dark;--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.wrap{display:grid;grid-template-columns:1fr;gap:6px 22px}
@container (min-width:640px){.wrap{grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);align-items:start}}
canvas{width:100%;aspect-ratio:1/0.92;display:block;touch-action:pan-y;cursor:grab;outline:none}
canvas:focus-visible{box-shadow:0 0 0 2px var(--acc)}
.hint{color:var(--dim);font-size:.82em;margin:0;text-align:center}
h3{font-size:.9em;font-weight:600;color:var(--dim);margin:10px 0 4px}
section:first-child h3{margin-top:0}
.row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0}
button{font:inherit;color:var(--fg);background:none;border:1px solid var(--hair);padding:4px 10px;cursor:pointer;min-height:34px;min-width:34px}
button:hover:not(:disabled){border-color:var(--dim)} button:disabled{opacity:.45;cursor:default}
button[aria-pressed=true]{border-color:var(--acc);color:var(--acc)}
button.main{border-color:var(--acc);color:var(--acc);font-weight:600}
button:focus-visible,input:focus-visible{outline:2px solid var(--acc);outline-offset:1px}
label{display:grid;grid-template-columns:2.4em 1fr 3.6em;gap:10px;align-items:center;min-height:30px}
label output{text-align:right;font-variant-numeric:tabular-nums} input{width:100%;margin:0;accent-color:var(--acc)}
.chk{display:inline-flex;gap:6px;min-height:34px;margin:0 4px} .chk input{width:auto}
i{font-family:serif}
p{margin:4px 0} .num{font-variant-numeric:tabular-nums}
.prob{display:flex;flex-wrap:wrap;gap:0 18px} .prob>*{white-space:nowrap} .prob b{color:var(--c2);font-weight:600} .ket{font-variant-numeric:tabular-nums}
.log{min-height:1.4em;color:var(--dim)} .log:empty{display:none} .log b{color:var(--fg);font-weight:600}
.tally{display:grid;grid-template-columns:auto 1fr auto;gap:3px 10px;align-items:center;margin-top:4px;font-variant-numeric:tabular-nums}
.tally .cap{grid-column:1/-1;color:var(--dim);font-size:.9em} .tally .cap b{color:var(--c2);font-weight:600} .tally .r{text-align:right;min-width:8.6em}
.bar{position:relative;height:12px;border:1px solid var(--hair)} .bar span{position:absolute;left:0;top:0;bottom:0;background:var(--acc);opacity:.75}
.bar em{position:absolute;top:-4px;bottom:-4px;width:2px;margin-left:-1px;background:var(--c2)}
:host([slide]){font-size:19px} :host([slide]) .hint,:host([slide]) section.state,:host([slide]) .seq,:host([slide]) .pm{display:none} :host([slide]) :is(sub,sup){font-size:max(16px,.8em)}
/* <q1-bloch slide>: fits 866 × 370 px (deck 2); the deck uses the x, y, z buttons */
:host([slide]) .maxis{display:none} :host([slide]) h3{margin:0 0 2px} :host([slide]) .tally .cap{font-size:1em} :host([slide]) .wrap{grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)} :host([slide]) canvas{aspect-ratio:1/0.92}`;
const sgn = (r) => (r > 0 ? '+ħ/2' : '−ħ/2');
class Bloch extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' }), sl = (k, sym, max, step, al) => `<label><span>${sym}</span><input type="range" data-k="${k}" min="0" max="${max}" step="${step}" aria-label="${al}"><output></output></label>`;
    r.innerHTML = `<style>${CSS}</style><div class="wrap">
      <div><canvas tabindex="0" role="img"></canvas><p class="hint">Drag, or use the arrow keys, to turn the sphere.</p></div>
      <div>
        <section class="state"><h3>State</h3>${sl('th', '<i>θ</i>', 180, 1, 'Polar angle θ of the state')}${sl('ph', '<i>φ</i>', 360, 1, 'Azimuth φ of the state')}<p class="ket"></p></section>
        <section><h3>Measurement axis <i>m</i></h3>
          <div class="row" role="group" aria-label="Measurement axis"><button data-ax="x">x</button><button data-ax="y">y</button><button data-ax="z">z</button></div>
          <div class="maxis">${sl('tm', '<i>θ</i>ₘ', 180, 1, 'Polar angle θm of the measurement axis')}${sl('pm', '<i>φ</i>ₘ', 360, 1, 'Azimuth φm of the measurement axis')}</div>
          <p class="prob num"></p>
          <div class="row"><button class="main go">Measure</button><button class="hundred">Measure 100 times</button><label class="chk"><input type="checkbox" class="fresh"><span>Fresh preparation</span></label><button class="seq">Measure along z, x, z</button></div>
          <p class="log" aria-live="polite"></p><div class="tally" aria-live="polite"></div></section>
      </div></div>`;
    this.cv = r.querySelector('canvas');
    this.s = vec(60 * D, 90 * D); this.v = { th: 60, ph: 90, tm: 0, pm: 0 }; this.prev = null; this.log = []; this.tally = null; this.fl = [];
    this.az = 25 * D; this.el = 18 * D; this.busy = false;
    r.querySelectorAll('input[type=range]').forEach((i) => i.addEventListener('input', () => {
      this.v[i.dataset.k] = +i.value;
      if (i.dataset.k === 'th' || i.dataset.k === 'ph') { this.s = vec(this.v.th * D, this.v.ph * D); this.prev = null; this.tally = null; }
      if (i.dataset.k === 'tm' || i.dataset.k === 'pm') this.tally = null;
      this.update();
    }));
    r.querySelectorAll('[data-ax]').forEach((e) => (e.onclick = () => { [this.v.tm, this.v.pm] = AX[e.dataset.ax]; this.tally = null; this.update(); }));
    r.querySelector('.go').onclick = () => this.measureOnce();
    r.querySelector('.hundred').onclick = () => this.hundred();
    r.querySelector('.seq').onclick = () => this.sequence();
    r.querySelector('.fresh').onchange = (e) => { this.fresh = e.target.checked; this.tally = null; this.prev = null; this.update(); };
    // turning the sphere: mouse and touch drag, arrow keys
    let drag = null;
    this.cv.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY, this.az, this.el]; this.cv.setPointerCapture(e.pointerId); this.cv.style.cursor = 'grabbing'; });
    this.cv.addEventListener('pointermove', (e) => { if (!drag) return; this.az = drag[2] - (e.clientX - drag[0]) * 0.01; this.el = Math.max(-80 * D, Math.min(80 * D, drag[3] + (e.clientY - drag[1]) * 0.01)); this.draw(); });
    const end = () => { drag = null; this.cv.style.cursor = ''; };
    this.cv.addEventListener('pointerup', end); this.cv.addEventListener('pointercancel', end);
    this.cv.addEventListener('keydown', (e) => {
      const k = { ArrowLeft: [5, 0], ArrowRight: [-5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key];
      if (!k) return; e.preventDefault(); this.az += k[0] * D; this.el = Math.max(-80 * D, Math.min(80 * D, this.el + k[1] * D)); this.draw();
    });
    (this.ro = new ResizeObserver(() => this.draw())).observe(this.cv);
    const sync = () => { this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark')); this.draw(); };
    (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    this.update();
  }
  disconnectedCallback() { this.mo?.disconnect(); this.ro?.disconnect(); cancelAnimationFrame(this.raf); clearTimeout(this.timer); }
  get n() { return vec(this.v.tm * D, this.v.pm * D); }
  // a ring that opens and fades at the end of the axis where a result has come out
  flash(v) {
    this.fl.push({ v, t0: performance.now() }); if (this.fl.length > 12) this.fl.shift();
    cancelAnimationFrame(this.raf);
    const f = () => { this.fl = this.fl.filter((q) => performance.now() - q.t0 < 700); this.draw(); if (this.fl.length && this.isConnected) this.raf = requestAnimationFrame(f); };
    this.raf = requestAnimationFrame(f);
  }
  measureOnce(axisName) {
    const n = this.n, m = measure(this.s, n);
    if (this.fresh) this.count(m.r > 0);   // the state is prepared again: it stays, the result is counted
    else { this.prev = this.s; this.s = m.s; this.tally = null; }
    this.flash(m.s);
    const name = axisName || Object.keys(AX).find((k) => AX[k][0] === this.v.tm && (AX[k][1] === this.v.pm || this.v.tm === 0)) || `m(${this.v.tm}°, ${this.v.pm}°)`;
    this.log.push(`${name}: <b>${sgn(m.r)}</b>`); if (this.log.length > 6) this.log.shift();
    this.update();
  }
  count(plus) { if (!this.tally) this.tally = { p: pPlus(this.s, this.n), plus: 0, all: 0 }; this.tally.all++; if (plus) this.tally.plus++; }
  hundred() {
    // 100 measurements, each on a fresh copy of the state shown: the state does not change, and the switch stays as it is
    this.prev = null;
    const s = this.s.slice(), n = this.n; let k = 0;
    if (!this.tally) this.tally = { p: pPlus(s, n), plus: 0, all: 0 };
    const t = this.tally;
    const step = () => {
      if (this.tally !== t) return;
      for (let j = 0; j < 4 && k < 100; j++, k++) { const m = measure(s, n); this.count(m.r > 0); if (j === 0) this.flash(m.s); }
      this.update(); if (k < 100) this.timer = setTimeout(step, 30);
    };
    step();
  }
  sequence() {
    if (this.busy) return; this.busy = true; this.fresh = false; this.tally = null; this.log = []; this.update();
    const axes = ['z', 'x', 'z']; let i = 0;
    const next = () => {
      [this.v.tm, this.v.pm] = AX[axes[i]]; this.measureOnce(axes[i]); i++;
      if (i < axes.length) this.timer = setTimeout(next, 900); else { this.busy = false; this.update(); }
    };
    next();
  }
  update() {
    const r = this.shadowRoot, s = this.s, n = this.n, p = pPlus(s, n), Th = Math.acos(Math.max(-1, Math.min(1, dot(s, n)))) / D;
    const th = Math.acos(Math.max(-1, Math.min(1, s[2]))) / D; let ph = (Math.atan2(s[1], s[0]) / D + 360) % 360;
    if (th < 0.05 || th > 179.95) ph = this.v.ph;   // φ is undefined at the poles: keep the last value
    this.v.th = th; this.v.ph = ph;
    r.querySelectorAll('input[type=range]').forEach((i) => {
      const k = i.dataset.k, v = this.v[k];
      i.value = v; i.nextElementSibling.textContent = `${Math.round(v) % (k[0] === 'p' ? 360 : 361)}°`;
    });
    r.querySelectorAll('[data-ax]').forEach((e) => { const [a, b] = AX[e.dataset.ax]; e.setAttribute('aria-pressed', String(this.v.tm === a && (this.v.pm === b || a === 0))); });
    r.querySelector('.fresh').checked = !!this.fresh;
    r.querySelectorAll('.go,.hundred,.seq').forEach((e) => (e.disabled = this.busy));
    const a = amplitudes(s), phs = Math.round(ph) % 360;   // the azimuth shown by the slider (kept at the poles, where it is undefined)
    r.querySelector('.ket').innerHTML = `|ψ⟩ = ${a.up.toFixed(3)}&thinsp;|↑⟩ + ${a.down.toFixed(3)}&thinsp;e<sup><i>i</i>·${phs}°</sup>&thinsp;|↓⟩`;
    r.querySelector('.prob').innerHTML = `<span><i>Θ</i> = ${Th.toFixed(0)}°</span><b>P(+<i>m</i>) = cos²(<i>Θ</i>/2) = ${p.toFixed(3)}</b><span class="pm">P(−<i>m</i>) = sin²(<i>Θ</i>/2) = ${(1 - p).toFixed(3)}</span>`;
    r.querySelector('.log').innerHTML = this.log.length ? 'Outcomes: ' + this.log.join(' → ') : this.tally ? '' : 'No measurement yet.';
    this.showTally();
    this.cv.setAttribute('aria-label', `Bloch sphere. State at θ = ${th.toFixed(0)}°, φ = ${ph.toFixed(0)}°; measurement axis m at θm = ${this.v.tm}°, φm = ${this.v.pm}°.`);
    this.draw();
  }
  showTally() {
    const el = this.shadowRoot.querySelector('.tally'), t = this.tally;
    if (!t) { el.innerHTML = ''; return; }
    // bars: the fraction of each result among all; marks: its probability
    const row = (lab, k, q) => `<span>${lab}</span><div class="bar"><span style="width:${((100 * k) / t.all).toFixed(2)}%"></span><em style="left:${(100 * q).toFixed(2)}%"></em></div><span class="r">${k} of ${t.all} = ${(k / t.all).toFixed(2)}</span>`;
    el.innerHTML = `${row('+ħ/2', t.plus, t.p)}${row('−ħ/2', t.all - t.plus, 1 - t.p)}` +
      `<span class="cap">The same state prepared before each. Marks: <b>${t.p.toFixed(3)}</b> and <b>${(1 - t.p).toFixed(3)}</b><span class="pm">; a fraction of ${t.all} results scatters by ±${Math.sqrt((t.p * (1 - t.p)) / t.all).toFixed(3)}</span>.</span>`;
  }
  draw() {
    const cv = this.cv, W = cv?.clientWidth, H = cv?.clientHeight; if (!W || !H) return;
    const dpr = globalThis.devicePixelRatio || 1;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const g = cv.getContext('2d'), cs = getComputedStyle(this), col = (k) => cs.getPropertyValue('--' + k).trim();
    const C = { fg: col('fg'), dim: col('dim'), acc: col('acc'), c2: col('c2'), hair: col('hair') }, fs = parseFloat(cs.fontSize), fam = cs.fontFamily;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = 'round'; g.lineJoin = 'round';
    const R = Math.min(W, H) * 0.37, cx = W / 2, cy = H / 2;
    const ca = Math.cos(this.az), sa = Math.sin(this.az), ce = Math.cos(this.el), se = Math.sin(this.el);
    const P = ([x, y, z]) => [cx + R * (-x * sa + y * ca), cy - R * (z * ce - (x * ca + y * sa) * se), (x * ca + y * sa) * ce + z * se];
    const sc = (v, k) => v.map((c) => c * k);
    const curve = (pts, color, w, backAlpha = 0.35) => {   // a curve on or in the sphere, its hidden part dashed and fainter
      g.strokeStyle = color; g.lineWidth = w;
      for (let i = 1; i < pts.length; i++) {
        const a = P(pts[i - 1]), b = P(pts[i]), front = a[2] + b[2] >= 0;
        g.globalAlpha = front ? 1 : backAlpha; g.setLineDash(front ? [] : [3, 4]);
        g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      }
      g.globalAlpha = 1; g.setLineDash([]);
    };
    const circle = (u, v, k = 1, c = [0, 0, 0]) => Array.from({ length: 121 }, (_, i) => { const t = (i / 120) * 2 * Math.PI; return u.map((ui, j) => c[j] + k * (Math.cos(t) * ui + Math.sin(t) * v[j])); });
    const line = (a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => a.map((ai, j) => ai + (b[j] - ai) * (i / n)));
    const label = (p3, t, color, size = fs * 0.95, dx = 0, dy = 0) => { const [x, y] = P(p3); g.fillStyle = color; g.font = `${size}px ${fam}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + dx, Math.max(size * 0.7, Math.min(H - size * 0.7, y + dy))); };   // kept inside the canvas
    // the sphere: silhouette, a faint shade, the equator and two meridians
    const grd = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    grd.addColorStop(0, C.hair); grd.addColorStop(1, 'transparent');
    g.globalAlpha = 0.35; g.fillStyle = grd; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.fill(); g.globalAlpha = 1;
    g.strokeStyle = C.dim; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.stroke();
    curve(circle([1, 0, 0], [0, 1, 0]), C.dim, 1, 0.5);
    curve(circle([1, 0, 0], [0, 0, 1]), C.hair, 1, 0.6); curve(circle([0, 1, 0], [0, 0, 1]), C.hair, 1, 0.6);
    // coordinate axes with the states on them
    for (const [e, name] of [[[1, 0, 0], 'x'], [[0, 1, 0], 'y'], [[0, 0, 1], 'z']]) { curve(line(sc(e, -1), sc(e, 1.18)), C.dim, 0.8, 0.45); label(sc(e, 1.3), name, C.dim, fs * 0.95); }
    label([0, 0, 1.12], '|↑⟩', C.fg, fs, R * 0.16, -4); label([0, 0, -1.12], '|↓⟩', C.fg, fs, R * 0.16, 4);
    // measurement axis: + and − ends
    const n = this.n;
    curve(line(sc(n, -1), sc(n, 1)), C.c2, 2, 0.45);
    for (const k of [1, -1]) { const [x, y, d] = P(sc(n, k)); g.globalAlpha = d >= 0 ? 1 : 0.5; g.fillStyle = C.c2; g.beginPath(); g.arc(x, y, 4, 0, 2 * Math.PI); g.fill(); g.globalAlpha = 1; }
    // their labels beside the ends, across the axis as it lies on the screen (so they keep clear of x, y, z and of |↑⟩, |↓⟩)
    { const o = P([0, 0, 0]), t = P(n), L = Math.hypot(t[0] - o[0], t[1] - o[1]), ux = L > 1 ? (t[0] - o[0]) / L : 0, uy = L > 1 ? (t[1] - o[1]) / L : -1, d = fs * 1.25;
      label(sc(n, 1.08), '+m', C.c2, fs * 0.95, uy * d, -ux * d); label(sc(n, -1.08), '−m', C.c2, fs * 0.95, uy * d, -ux * d); }
    // the state arrow, and dashed: the state before the last measurement
    const arrow = (v, color, w, dashed) => {
      const o = P([0, 0, 0]), t = P(v), dx = t[0] - o[0], dy = t[1] - o[1], L = Math.hypot(dx, dy);
      g.strokeStyle = color; g.fillStyle = color; g.lineWidth = w; g.setLineDash(dashed ? [5, 5] : []); g.globalAlpha = dashed ? 0.55 : t[2] < -0.05 ? 0.7 : 1;
      const hl = Math.min(13 + w, L * 0.5), ux = L ? dx / L : 0, uy = L ? dy / L : 0;
      g.beginPath(); g.moveTo(o[0], o[1]); g.lineTo(t[0] - ux * hl * 0.8, t[1] - uy * hl * 0.8); g.stroke(); g.setLineDash([]);
      if (L > 2) { g.beginPath(); g.moveTo(t[0], t[1]); g.lineTo(t[0] - ux * hl - uy * hl * 0.42, t[1] - uy * hl + ux * hl * 0.42); g.lineTo(t[0] - ux * hl + uy * hl * 0.42, t[1] - uy * hl - ux * hl * 0.42); g.closePath(); g.fill(); }
      g.globalAlpha = 1;
    };
    if (this.prev) arrow(this.prev, C.acc, 1.6, true);
    // the angle Θ between the state and the axis: an arc of the great circle through both
    const s0 = this.s, cT = dot(s0, n), Th = Math.acos(Math.max(-1, Math.min(1, cT)));
    if (Th > 12 * D && Th < 168 * D) {
      const e2 = s0.map((x, i) => (x - cT * n[i]) / Math.sin(Th)), at = (a, k) => n.map((x, i) => k * (Math.cos(a) * x + Math.sin(a) * e2[i]));
      curve(Array.from({ length: 25 }, (_, i) => at((Th * i) / 24, 0.4)), C.fg, 1.2, 0.5); label(at(Th / 2, 0.55), 'Θ', C.fg, fs);
    }
    for (const q of this.fl) { const a = (performance.now() - q.t0) / 700, [x, y] = P(q.v); if (a < 0 || a >= 1) continue; g.strokeStyle = C.c2; g.lineWidth = 2.5; g.globalAlpha = 1 - a; g.beginPath(); g.arc(x, y, 6 + 16 * a, 0, 2 * Math.PI); g.stroke(); g.globalAlpha = 1; }
    // the projection of the state onto the equator plane, for the eye
    const s = this.s; curve(line(s, [s[0], s[1], 0], 8), C.acc, 0.8, 0.4);
    arrow(s, C.acc, 3.2, false);
    if (Math.abs(dot(s, n)) > 0.9) label(sc(s, 0.6), '|ψ⟩', C.acc, fs * 1.05, R * 0.2, 0); else label(sc(s, 1.17), '|ψ⟩', C.acc, fs * 1.05);   // beside the shaft when the tip is at an end of the axis
    g.fillStyle = C.fg; g.beginPath(); g.arc(cx, cy, 2.5, 0, 2 * Math.PI); g.fill();
  }
}
if (globalThis.customElements && !customElements.get('q1-bloch')) customElements.define('q1-bloch', Bloch);
export default { render({ el }) { el.append(document.createElement('q1-bloch')); } };
