// The driven damped oscillator x'' + gamma x' + w0^2 x = (F0/m) cos(w t), started at rest: the custom element
// <m4-resonance>. No framework: the notes page loads it through MyST's widget interface (render({el})), a slide uses
// the tag itself, <m4-resonance slide />. Units: w0 = 1 and F0/m = 1, so x is in units of F0/k and time in free
// periods 2 pi / w0. The motion is the closed form: steady state Re[e^{-i w t} / (w0^2 - w^2 - i gamma w)] plus the
// homogeneous solution that makes x(0) = 0 and x'(0) = 0 (gamma < 2 w0 on the sliders, so it is underdamped).
// What is drawn: the motion from rest and the steady state alone (their difference is the transient), marks at the
// maxima of the force (the lag of the crests behind them is delta/w), a bar of length 1/gamma on the time axis, and
// the amplitude and the lag delta (between 0 and pi) against w with the half-power band, whose width is gamma (the
// band where the mean power, not the squared amplitude, is above half its maximum).
// Three layouts: a slide (one row, text of 17 px or more on the 900 px drawing), a page, and a narrow page (phone),
// where the three plots are stacked and the text keeps its size.
const CSS = `
:host{display:block;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--c3:var(--tb-c3,#2f7048);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--c3:#8ff2b0;--hair:#343b44}
svg{display:block;width:100%;height:auto;overflow:visible;user-select:none;-webkit-user-select:none}
text{fill:var(--fg);font-size:var(--fs,13px)} .ax{fill:var(--dim)} .lab{font:italic var(--fl,15px) var(--tb-serif,Georgia,serif)}
.ctl{display:flex;flex-wrap:wrap;gap:4px 28px;margin-top:8px}
label{flex:1 1 260px;display:grid;grid-template-columns:auto 1fr 2.6em;gap:10px;align-items:center;min-height:36px}
label output{text-align:right;font-variant-numeric:tabular-nums} input{width:100%;accent-color:var(--acc);margin:0}
input:focus-visible{outline:2px solid var(--acc);outline-offset:3px;border-radius:3px}
i{font-family:var(--tb-serif,Georgia,serif)}
.out{display:flex;flex-wrap:wrap;gap:2px 22px;margin-top:6px;font-variant-numeric:tabular-nums}
.out .res{font-weight:600} .out .d{color:var(--dim)}
/* <m4-resonance slide>: for a lecture room. One row of plots, larger strokes, two readout values; no text under
   16 px at 980 px width (the svg is drawn at its own pixel size there). */
:host([slide]){font-size:21px} :host([slide]) svg{width:900px;max-width:100%} :host([slide]) .out .d{display:none}
:host([slide]) .ctl{flex-wrap:nowrap;gap:4px 36px;margin-top:4px} :host([slide]) label{min-height:40px;flex:1 1 0}
:host([slide]) .out{gap:4px 44px;margin-top:4px} :host([slide]) .out .res{font-size:26px}`;
const MINUS = '\u2212';
const f = (x, n = 2) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('-', MINUS);
const TP = 12; // time window in free periods

// the physics, exported for the checks: amplitude, phase lag, motion from rest, half-power points
export const amp = (r, g) => 1 / Math.sqrt((1 - r * r) ** 2 + (g * r) ** 2);
export const lag = (r, g) => Math.atan2(g * r, 1 - r * r);
export const halfPower = (g) => [Math.sqrt(1 + g * g / 4) - g / 2, Math.sqrt(1 + g * g / 4) + g / 2];
export function motion(r, g, t) {
  const a = amp(r, g), d = lag(r, g), xs = a * Math.cos(r * t - d);
  const wd = Math.sqrt(1 - g * g / 4), c1 = -a * Math.cos(d), c2 = (-a * r * Math.sin(d) + g * c1 / 2) / wd;
  return { x: xs + Math.exp(-g * t / 2) * (c1 * Math.cos(wd * t) + c2 * Math.sin(wd * t)), xs };
}

// a nice step for about n ticks over [0, top]
const step = (top, n) => { const s = top / n, p = 10 ** Math.floor(Math.log10(s)), m = s / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };

// the three layouts: size of the drawing, text sizes, strokes, and the boxes [x0, y0, width, height] of the plots
const MODES = {
  slide: { W: 900, H: 340, fs: 17, fl: 20, lw: 3, thin: 1.4, dot: 8, leg: 22, t: [52, 34, 462, 246], a: [604, 34, 290, 109], p: [604, 171, 290, 109] },
  wide: { W: 640, H: 494, fs: 13, fl: 15, lw: 2, thin: 1, dot: 5.5, leg: 14, t: [44, 26, 584, 190], a: [44, 292, 258, 160], p: [370, 292, 258, 160] },
  narrow: { W: 360, H: 616, fs: 12.5, fl: 14.5, lw: 1.8, thin: 1, dot: 5, leg: 30, t: [38, 42, 308, 170], a: [38, 292, 308, 130], p: [38, 452, 308, 122] },
};

class M4Resonance extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' });
    this.s = { w: 0.9, g: 0.15 };
    r.innerHTML = `<style>${CSS}</style>
      <svg role="img" aria-label="The motion of the driven oscillator in time, and the amplitude and phase lag of its steady state against the driving frequency"></svg>
      <div class="ctl"><label><span>driving <i>ω</i>/<i>ω</i>₀</span><input type="range" data-k="w" min="0.2" max="2" step="0.01" aria-label="Driving frequency omega over omega zero"><output></output></label>
      <label><span>damping <i>γ</i>/<i>ω</i>₀</span><input type="range" data-k="g" min="0.05" max="1" step="0.01" aria-label="Damping constant gamma over omega zero"><output></output></label></div>
      <div class="out" aria-live="polite"></div>`;
    r.querySelectorAll('input').forEach((i) => i.addEventListener('input', () => { this.s[i.dataset.k] = +i.value; this.draw(); }));
    this.draw();
    const sync = () => this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    // the layout follows the width; the legend is measured, so it is laid out again when the element gets a size
    if (globalThis.ResizeObserver) (this.ro = new ResizeObserver(() => this.draw())).observe(this);
  }
  disconnectedCallback() { this.mo?.disconnect(); this.ro?.disconnect(); }
  /** set({ w, g }) and redraw: for the still picture and the checks */
  set(s) { Object.assign(this.s, s); this.draw(); }
  get mode() { const w = this.getBoundingClientRect().width; return this.hasAttribute('slide') ? 'slide' : w && w < 500 ? 'narrow' : 'wide'; }
  draw() {
    const { w, g } = this.s, R = this.shadowRoot, mode = this.mode, M = MODES[mode], { fs, lw, thin } = M, svg = R.querySelector('svg');
    R.querySelectorAll('input').forEach((i) => { i.value = this.s[i.dataset.k]; i.nextElementSibling.textContent = f(this.s[i.dataset.k]); });
    svg.setAttribute('viewBox', `0 0 ${M.W} ${M.H}`); svg.style.setProperty('--fs', fs + 'px'); svg.style.setProperty('--fl', M.fl + 'px');
    let s = '';
    const frame = ([x, y, W, H]) => `<rect x="${x}" y="${y}" width="${W}" height="${H}" fill="none" stroke="var(--dim)" stroke-opacity=".6" stroke-width="${thin}"/>`;
    const path = (pts) => 'M' + pts.map(([X, Y]) => `${X.toFixed(1)} ${Y.toFixed(1)}`).join('L');
    // --- the motion in time
    const n = 1400, T = 2 * Math.PI * TP, data = [];
    for (let k = 0; k <= n; k++) { const t = T * k / n; data.push([t, motion(w, g, t)]); }
    const top = Math.max(...data.map(([, m]) => Math.abs(m.x)), amp(w, g)) * 1.12, st = step(top, 2);
    const [tx, ty, tW, tH] = M.t, X = (t) => tx + tW * t / T, Y = (x) => ty + tH / 2 - (tH / 2) * x / top;
    s += frame(M.t) + `<path d="M${tx} ${Y(0)}h${tW}" stroke="var(--dim)" stroke-opacity=".6" stroke-width="${thin}"/>`;
    for (let v = st; v < top * 0.97; v += st) for (const sg of [1, -1]) s += `<path d="M${tx - 5} ${Y(sg * v).toFixed(1)}h5" stroke="var(--dim)"/><text class="ax" x="${tx - 8}" y="${(Y(sg * v) + fs * 0.35).toFixed(1)}" text-anchor="end">${f(sg * v, st < 1 ? 1 : 0)}</text>`;
    s += `<text class="ax" x="${tx - 8}" y="${(Y(0) + fs * 0.35).toFixed(1)}" text-anchor="end">0</text>`;
    for (let p = 0; p <= TP; p += 3) s += `<path d="M${X(2 * Math.PI * p).toFixed(1)} ${ty + tH}v5" stroke="var(--dim)"/><text class="ax" x="${X(2 * Math.PI * p).toFixed(1)}" y="${ty + tH + fs + 4}" text-anchor="middle">${p}</text>`;
    s += `<text class="ax" x="${tx + tW}" y="${ty + tH + 2 * fs + 8}" text-anchor="end">time in free periods 2π/ω₀</text>`;
    // the maxima of the force cos(w t), marked on the upper edge
    const tri = fs * 0.36; for (let k = 0; 2 * Math.PI * k / w <= T + 1e-9; k++) { const x = X(2 * Math.PI * k / w); s += `<path d="M${(x - tri).toFixed(1)} ${ty}h${(2 * tri).toFixed(1)}l${(-tri).toFixed(1)} ${(1.5 * tri).toFixed(1)}z" fill="var(--fg)" fill-opacity=".75"/>`; }
    s += `<path d="${path(data.map(([t, m]) => [X(t), Y(m.xs)]))}" fill="none" stroke="var(--c2)" stroke-width="${lw * 0.75}" stroke-dasharray="${mode === 'slide' ? '9 6' : '6 4'}"/>`;
    s += `<path d="${path(data.map(([t, m]) => [X(t), Y(m.x)]))}" fill="none" stroke="var(--acc)" stroke-width="${lw}" stroke-linejoin="round"/>`;
    // the time 1/gamma as a bar under the axis
    const yb = ty + tH + 2 * fs + 8 - fs * 0.33, xe = X(Math.min(T, 1 / g));
    s += `<path d="M${tx} ${yb}H${xe.toFixed(1)}M${tx} ${yb - 5}v10M${xe.toFixed(1)} ${yb - 5}v10" stroke="var(--fg)" stroke-width="${thin * 1.4}" fill="none"/><text class="lab" x="${(xe + 7).toFixed(1)}" y="${ty + tH + 2 * fs + 8}">1/γ</text>`;
    // the legend above the plot: laid out from the right by the measured width of each text
    const S = mode === 'slide' ? 30 : 22, ly = M.leg, items = [
      [`<path d="M0 ${-fs * 0.32}h${S}" stroke="var(--acc)" stroke-width="${lw}"/>`, 'from rest'],
      [`<path d="M0 ${-fs * 0.32}h${S}" stroke="var(--c2)" stroke-width="${lw * 0.75}" stroke-dasharray="${mode === 'slide' ? '9 6' : '6 4'}"/>`, 'steady state'],
      [`<path d="M${S - 3 * tri} ${-fs * 0.62}h${2 * tri}l${-tri} ${1.5 * tri}z" fill="var(--fg)" fill-opacity=".75"/>`, 'force maximum']];
    s += `<text class="lab" x="${mode === 'slide' ? 2 : tx}" y="${mode === 'narrow' ? 13 : ly}">x${mode === 'slide' ? '' : `<tspan class="ax" font-style="normal" font-family="var(--tb-font,system-ui,sans-serif)" font-size="${fs}"> in units of F₀/k</tspan>`}</text>`;
    s += items.map(([mark, t]) => `<g class="li">${mark}<text class="ax" x="${S + 6}" y="0">${t}</text></g>`).join('');
    // --- the amplitude against omega, with the half-power band
    const RMAX = 2, rr = Array.from({ length: 401 }, (_, k) => 0.005 + (RMAX - 0.005) * k / 400);
    const peak = Math.max(...rr.map((x) => amp(x, g))) * (mode === 'slide' ? 1.3 : 1.15), sa = step(peak, mode === 'slide' ? 2 : 3);
    const [ax, ay, aW, aH] = M.a, XA = (x) => ax + aW * x / RMAX, YA = (v) => ay + aH - aH * v / peak;
    const [lo, hi] = halfPower(g), band = ([bx, by, bW, bH]) => `<rect x="${(bx + bW * lo / RMAX).toFixed(1)}" y="${by}" width="${(bW * (hi - lo) / RMAX).toFixed(1)}" height="${bH}" fill="var(--dim)" fill-opacity=".24"/>`;
    const here = ([bx, by, bW, bH]) => `<path d="M${(bx + bW * w / RMAX).toFixed(1)} ${by}v${bH}" stroke="var(--c2)" stroke-opacity=".55" stroke-width="${thin}"/>`;
    s += band(M.a) + here(M.a) + frame(M.a);
    for (let v = sa; v < peak * 0.97; v += sa) s += `<path d="M${ax - 5} ${YA(v).toFixed(1)}h5" stroke="var(--dim)"/><text class="ax" x="${ax - 8}" y="${(YA(v) + fs * 0.35).toFixed(1)}" text-anchor="end">${f(v, sa < 1 ? 1 : 0)}</text>`;
    s += `<text class="ax" x="${ax - 8}" y="${(YA(0) + fs * 0.35).toFixed(1)}" text-anchor="end">0</text>`;
    s += `<path d="${path(rr.map((x) => [XA(x), YA(amp(x, g))]))}" fill="none" stroke="var(--acc)" stroke-width="${lw * 0.8}"/>`;
    s += `<circle cx="${XA(w).toFixed(1)}" cy="${YA(amp(w, g)).toFixed(1)}" r="${M.dot}" fill="var(--c2)"/>`;
    s += `<text class="lab" x="${ax + aW - 6}" y="${ay + fs + 5}" text-anchor="end">amplitude x₀</text>`;
    // the width of the band, written above it
    const bl = XA(lo), bh = XA(hi), bt = mode === 'slide' ? 'width γ' : 'half of peak power: width γ', half = bt.length * fs * 0.27;
    s += `<path d="M${bl.toFixed(1)} ${ay - 5}H${bh.toFixed(1)}M${bl.toFixed(1)} ${ay - 9}v9M${bh.toFixed(1)} ${ay - 9}v9" stroke="var(--fg)" stroke-width="${thin * 1.4}" fill="none"/>`;
    s += `<text x="${Math.min(ax + aW - half, Math.max(ax + half, (bl + bh) / 2)).toFixed(1)}" y="${ay - 12}" text-anchor="middle">${bt.replace('γ', '<tspan class="lab">γ</tspan>')}</text>`;
    // --- the phase lag against omega
    const [px, py, pW, pH] = M.p, XP = (x) => px + pW * x / RMAX, YP = (d) => py + pH - pH * d / Math.PI;
    s += band(M.p) + here(M.p) + frame(M.p);
    s += `<path d="M${px} ${YP(Math.PI / 2)}h${pW}" stroke="var(--dim)" stroke-dasharray="2 3" stroke-width="${thin}"/>`;
    for (const [d, t] of [[0, '0'], [Math.PI / 2, 'π/2'], [Math.PI, 'π']]) s += `<path d="M${px - 5} ${YP(d).toFixed(1)}h5" stroke="var(--dim)"/><text class="ax" x="${px - 8}" y="${(YP(d) + fs * 0.35).toFixed(1)}" text-anchor="end">${t}</text>`;
    s += `<path d="${path(rr.map((x) => [XP(x), YP(lag(x, g))]))}" fill="none" stroke="var(--acc)" stroke-width="${lw * 0.8}"/>`;
    s += `<circle cx="${XP(w).toFixed(1)}" cy="${YP(lag(w, g)).toFixed(1)}" r="${M.dot}" fill="var(--c2)"/>`;
    s += `<text class="lab" x="${px + 6}" y="${py + fs + 5}">phase lag δ</text>`;
    // the omega axis: under both plots, on a slide under the lower one only
    for (const [bx, by, bW, bH] of mode === 'wide' ? [M.a, M.p] : [M.p]) {
      for (const v of [0, 0.5, 1, 1.5, 2]) { const xx = bx + bW * v / RMAX; s += `<path d="M${xx.toFixed(1)} ${by + bH}v5" stroke="var(--dim)"/>` + (v % 1 ? '' : `<text class="ax" x="${xx.toFixed(1)}" y="${by + bH + fs + 4}" text-anchor="middle">${v}</text>`); }
      s += mode === 'slide' ? `<text class="ax" x="${bx + bW * 0.75}" y="${by + bH + fs + 4}" text-anchor="middle">ω/ω₀</text>` : `<text class="ax" x="${bx + bW}" y="${by + bH + 2 * fs + 8}" text-anchor="end">driving frequency ω/ω₀</text>`;
    }
    if (mode !== 'wide') for (const v of [0, 0.5, 1, 1.5, 2]) s += `<path d="M${(ax + aW * v / RMAX).toFixed(1)} ${ay + aH}v5" stroke="var(--dim)"/>`;
    svg.innerHTML = s;
    // place the legend: from the right edge of the time plot, one row
    let xr = tx + tW; const li = [...svg.querySelectorAll('.li')].reverse();
    for (const e of li) { const t = e.querySelector('text'), wd = (t.getComputedTextLength?.() || t.textContent.length * fs * 0.55) + S + 6; xr -= wd; e.setAttribute('transform', `translate(${xr.toFixed(1)} ${ly})`); xr -= mode === 'slide' ? 16 : 14; }
    const a = amp(w, g), d = lag(w, g);
    R.querySelector('.out').innerHTML = `<span class="res">amplitude <i>x</i>₀ = ${f(a)} <i>F</i>₀/<i>k</i></span><span class="res">lag <i>δ</i> = ${f(d / Math.PI)}π</span>`
      + `<span class="d"><i>Q</i> = <i>ω</i>₀/<i>γ</i> = ${f(1 / g, 1)}</span><span class="d">1/<i>γ</i> = ${f(1 / g / (2 * Math.PI), 2)} free periods: the energy of the transient falls by <i>e</i></span>`;
  }
}
if (globalThis.customElements && !customElements.get('m4-resonance')) customElements.define('m4-resonance', M4Resonance);
export default { render({ el }) { el.append(document.createElement('m4-resonance')); } };
