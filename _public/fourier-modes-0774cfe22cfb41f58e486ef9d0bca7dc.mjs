// The partial sums of a Fourier series: the custom element <m4-fourier-modes>. No framework: the notes page loads it
// through MyST's widget interface (render({el})), a slide uses the tag itself, <m4-fourier-modes slide />.
// Four signals of period 1 and height 1, with their coefficients in closed form (series.md):
//   square    sign(x) on (-1/2, 1/2):     b_n = 4/(pi n), n odd;            mean square 1,   jump 2
//   sawtooth  2x on (-1/2, 1/2):          b_n = 2 (-1)^(n+1)/(pi n);        mean square 1/3, jump 2
//   triangle  1 - 4|x| on [-1/2, 1/2]:    a_n = 8/(pi^2 n^2), n odd;         mean square 1/3, no jump
//   pulses    1 for |x| < d/2, else 0:    a_0/2 = d, a_n = 2 sin(pi n d)/(pi n); mean square d, jump 1
// |c_n| = sqrt(a_n^2 + b_n^2)/2 for n >= 1, c_0 = a_0/2. The overshoot is the height of the highest point of the
// partial sum on the upper side of a jump above the upper value of the signal at the jump, over the jump (eq-M4-gibbs); the power fraction is (c_0^2 + sum (a_n^2 + b_n^2)/2) over the mean square.
// What is drawn: the signal, the partial sum and (faintly) its first harmonics; the level that the overshoot tends
// to, (1/pi) Si(pi) - 1/2 = 8.95 % of the jump beyond the signal (eq-M4-gibbs); the bars |c_n| with the curve they
// follow, 1/n for a signal that jumps and 1/n^2 for one that has corners only.
// Three layouts: a slide (signal and bars side by side, text of 17 px or more on the 900 px drawing), a page, and a
// narrow page (phone), where the text keeps its size.
const CSS = `
:host{display:block;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.ctl{display:flex;flex-wrap:wrap;align-items:center;gap:8px 22px;margin-bottom:8px}
.sig{display:flex;flex-wrap:wrap;gap:6px}
.sig button{font:inherit;color:var(--fg);background:none;border:1px solid var(--dim);border-radius:4px;padding:4px 10px;min-height:32px;cursor:pointer}
.sig button[aria-pressed="true"]{border-color:var(--acc);color:var(--acc);font-weight:600;box-shadow:inset 0 0 0 1px var(--acc)}
.sig button:focus-visible,input:focus-visible{outline:2px solid var(--acc);outline-offset:3px;border-radius:3px}
label{display:grid;grid-template-columns:auto minmax(120px,1fr) 2.6em;gap:10px;align-items:center;flex:1 1 240px;min-height:36px}
label output{text-align:right;font-variant-numeric:tabular-nums} input{width:100%;accent-color:var(--acc);margin:0}
label[hidden]{display:none} label>span{white-space:nowrap}
i{font-family:var(--tb-serif,Georgia,serif)}
svg{width:100%;height:auto;display:block;overflow:visible;user-select:none;-webkit-user-select:none}
svg text{fill:var(--dim);font-size:var(--fs,13px)} svg .lab{fill:var(--fg);font:italic var(--fl,15px) var(--tb-serif,Georgia,serif)} svg .note{fill:var(--fg)}
.out{display:flex;flex-wrap:wrap;gap:4px 26px;margin-top:6px;font-variant-numeric:tabular-nums}
.out .res{font-weight:600} .out .pw{color:var(--dim)}
.short{display:none}
/* <m4-fourier-modes slide>: for a lecture room. Signal and bars side by side, larger strokes and text, one large
   result; no text under 16 px at 980 px width. */
:host([slide]){font-size:20px} :host([slide]) .ctl{gap:6px 18px;margin-bottom:4px;flex-wrap:nowrap} :host([slide]) .long{display:none} :host([slide]) .short{display:inline}
:host([slide]) .sig{flex-wrap:nowrap} :host([slide]) .sig button{padding:3px 9px;font-size:19px;white-space:nowrap;min-height:38px}
:host([slide]) label{min-height:40px;flex:1 1 0;grid-template-columns:auto minmax(60px,1fr) 2.2em;gap:8px} :host([slide]) label.d{flex:0.8 1 0} :host([slide]) .ctl:has(label.d:not([hidden])) .w{display:none}
:host([slide]) svg{width:900px;max-width:100%}
:host([slide]) .out{justify-content:center;margin-top:2px} :host([slide]) .out .res{font-size:26px} :host([slide]) .out .pw{display:none}`;
const MINUS = '\u2212';
const fmt = (x, n = 1) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('-', MINUS);
const GIBBS = 0.0894899; // (1/pi) Si(pi) - 1/2: the limit of the overshoot as a fraction of the jump
// env: the curve that the bars follow, [value at n = 1, power of n]
export const SIGNALS = {
  square: { name: 'square wave', short: 'square', ms: () => 1, jump: () => 2, top: () => 1, env: [2 / Math.PI, 1],
    f: (x) => (x > 0 ? 1 : x < 0 ? -1 : 0), ab: (n) => [0, n % 2 ? 4 / (Math.PI * n) : 0] },
  sawtooth: { name: 'sawtooth', short: 'sawtooth', ms: () => 1 / 3, jump: () => 2, top: () => 1, env: [1 / Math.PI, 1],
    f: (x) => 2 * x, ab: (n) => [0, (n % 2 ? 2 : -2) / (Math.PI * n)] },
  triangle: { name: 'triangle', short: 'triangle', ms: () => 1 / 3, jump: () => 0, top: () => 1, env: [4 / Math.PI ** 2, 2],
    f: (x) => 1 - 4 * Math.abs(x), ab: (n) => [n % 2 ? 8 / (Math.PI * Math.PI * n * n) : 0, 0] },
  pulses: { name: 'pulse train', short: 'pulses', ms: (d) => d, jump: () => 1, top: () => 1, env: [1 / Math.PI, 1],
    f: (x, d) => (Math.abs(x) < d / 2 ? 1 : 0), ab: (n, d) => [2 * Math.sin(Math.PI * n * d) / (Math.PI * n), 0], c0: (d) => d },
};
const wrap = (x) => x - Math.floor(x + 0.5); // to [-1/2, 1/2)
const step = (top, n) => { const s = top / n, p = 10 ** Math.floor(Math.log10(s)), m = s / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };
// the three layouts: size of the drawing, text sizes, and the boxes [x0, y0, width, height] of the signal and the bars
const MODES = {
  slide: { W: 900, H: 330, fs: 17, fl: 20, lw: 3, tw: 4.5, s: [34, 8, 520, 288], b: [626, 34, 268, 262] },
  wide: { W: 640, H: 416, fs: 13, fl: 15, lw: 2, tw: 3, s: [34, 6, 596, 220], b: [34, 282, 596, 106] },
  narrow: { W: 360, H: 400, fs: 12.5, fl: 14.5, lw: 1.8, tw: 2.6, s: [30, 6, 322, 196], b: [30, 260, 322, 110] },
};
const HARMONICS = 15; // the harmonics drawn faintly: the first ones; the higher ones would only be a haze on the axis

class M4FourierModes extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' });
    this.s = { sig: this.getAttribute('signal') in SIGNALS ? this.getAttribute('signal') : 'square', N: +(this.getAttribute('n') ?? 5), d: 0.25 };
    r.innerHTML = `<style>${CSS}</style>
      <div class="ctl"><div class="sig" role="group" aria-label="Signal">${Object.entries(SIGNALS).map(([k, v]) => `<button type="button" data-k="${k}"><span class="long">${v.name}</span><span class="short">${v.short}</span></button>`).join('')}</div>
      <label class="n"><span><span class="w">harmonics up to </span><i>N</i></span><input type="range" data-k="N" min="0" max="60" step="1" aria-label="Highest harmonic N"><output></output></label>
      <label class="d"><span>duty <i>d</i></span><input type="range" data-k="d" min="0.05" max="0.95" step="0.05" aria-label="Duty d of the pulse train: the fraction of the period at 1"><output></output></label></div>
      <svg role="img" aria-label="The signal over two periods with the partial sum of its Fourier series, and the moduli of the coefficients as bars"></svg>
      <div class="out" aria-live="polite"></div>`;
    r.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { this.s.sig = b.dataset.k; this.draw(); }));
    r.querySelectorAll('input').forEach((i) => i.addEventListener('input', () => { this.s[i.dataset.k] = +i.value; this.draw(); }));
    this.draw();
    const sync = () => this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    if (globalThis.ResizeObserver) (this.ro = new ResizeObserver(() => { if (this.mode !== this.drawn) this.draw(); })).observe(this);
  }
  disconnectedCallback() { this.mo?.disconnect(); this.ro?.disconnect(); }
  /** set({ sig, N, d }) and redraw: for the still picture and the checks */
  set(s) { Object.assign(this.s, s); this.draw(); }
  get mode() { const w = this.getBoundingClientRect().width; return this.hasAttribute('slide') ? 'slide' : w && w < 500 ? 'narrow' : 'wide'; }
  draw() {
    const { sig, N, d } = this.s, S = SIGNALS[sig], r = this.shadowRoot, mode = this.drawn = this.mode, M = MODES[mode], { fs, lw } = M, svg = r.querySelector('svg');
    r.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === sig)));
    r.querySelectorAll('input').forEach((i) => { i.value = this.s[i.dataset.k]; i.nextElementSibling.textContent = i.dataset.k === 'd' ? fmt(d, 2) : String(N); });
    r.querySelector('label.d').hidden = sig !== 'pulses';
    svg.setAttribute('viewBox', `0 0 ${M.W} ${M.H}`); svg.style.setProperty('--fs', fs + 'px'); svg.style.setProperty('--fl', M.fl + 'px');
    const c0 = S.c0 ? S.c0(d) : 0, ab = Array.from({ length: 61 }, (_, n) => (n ? S.ab(n, d) : [2 * c0, 0]));
    const sum = (x) => { let y = c0; for (let n = 1; n <= N; n++) { const a = ab[n][0], b = ab[n][1]; if (a) y += a * Math.cos(2 * Math.PI * n * x); if (b) y += b * Math.sin(2 * Math.PI * n * x); } return y; };
    // the partial sum on one period, x = -1/2 + k/P; the plot shows two periods of it
    const P = 800, ys = new Float64Array(P + 1); for (let k = 0; k <= P; k++) ys[k] = sum(-0.5 + k / P);
    // --- the signal: x from -1 to 1 (two periods); y from -1.45 to 1.45, for the pulses from -0.45 to 1.45
    const [sx, sy, sW, sH] = M.s, J = S.jump(d), ylo = sig === 'pulses' ? -0.45 : -1.45, yhi = 1.45;
    const X = (x) => sx + ((x + 1) / 2) * sW, Y = (y) => sy + ((yhi - y) / (yhi - ylo)) * sH;
    const curve = (g, K) => { let p = ''; for (let k = 0; k <= K; k++) { const x = -1 + (2 * k) / K; p += `${k ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(g(x)).toFixed(1)}`; } return p; };
    let g = `<path d="M${sx} ${Y(0).toFixed(1)}H${sx + sW}" stroke="var(--dim)" stroke-opacity=".5"/>`;
    for (const v of sig === 'pulses' ? [0, 1] : [-1, 0, 1]) g += `<path d="M${sx - 5} ${Y(v).toFixed(1)}h5" stroke="var(--dim)"/><text x="${sx - 8}" y="${(Y(v) + fs * 0.35).toFixed(1)}" text-anchor="end">${fmt(v, 0)}</text>`;
    for (const v of [-1, -0.5, 0, 0.5, 1]) g += `<path d="M${X(v).toFixed(1)} ${sy + sH}v5" stroke="var(--dim)"/>` + (v === 1 ? '' : `<text x="${X(v).toFixed(1)}" y="${sy + sH + fs + 5}" text-anchor="middle">${fmt(v, v % 1 ? 1 : 0)}</text>`);
    g += `<path d="M${sx} ${sy + sH}H${sx + sW}" stroke="var(--dim)" stroke-opacity=".6"/><text class="lab" x="${sx + sW}" y="${sy + sH + fs + 5}" text-anchor="end">x/L</text>`;
    // the level the overshoot tends to, on both sides of the jump
    if (J) { for (const v of [S.top(d) + GIBBS * J, S.top(d) - J - GIBBS * J]) g += `<path d="M${sx} ${Y(v).toFixed(1)}H${sx + sW}" stroke="var(--c2)" stroke-width="${lw * 0.5}" stroke-dasharray="${lw} ${lw * 1.6}"/>`;
      g += `<text class="note" x="${sx + sW}" y="${(Y(S.top(d) + GIBBS * J) - fs * 0.45).toFixed(1)}" text-anchor="end">limit of the overshoot: 9 % of the jump</text>`; }
    // the target with its jumps drawn as vertical steps
    let tp = ''; for (let k = 0; k <= 2000; k++) { const x = -1 + k / 1000; tp += `${k ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(S.f(wrap(x), d)).toFixed(1)}`; }
    g += `<path d="${tp}" fill="none" stroke="var(--dim)" stroke-opacity=".65" stroke-width="${M.tw}" stroke-linejoin="round"/>`;
    for (let n = 1; n <= Math.min(N, HARMONICS); n++) { const [a, b] = ab[n]; if (Math.abs(a) + Math.abs(b) < 1e-12) continue;
      g += `<path d="${curve((x) => a * Math.cos(2 * Math.PI * n * x) + b * Math.sin(2 * Math.PI * n * x), 500)}" fill="none" stroke="var(--acc)" stroke-opacity=".3" stroke-width="${lw * 0.45}"/>`; }
    let sp = ''; for (let j = 0; j <= 2 * P; j++) sp += `${j ? 'L' : 'M'}${X(-1 + j / P).toFixed(1)} ${Y(ys[(j + P / 2) % P]).toFixed(1)}`;
    g += `<path d="${sp}" fill="none" stroke="var(--acc)" stroke-width="${lw}" stroke-linejoin="round"/>`;
    // --- the bars |c_n| for n = 0 ... 30 (to 60 when N is beyond 30): those in the sum in the accent colour
    const [bx, by, bW, bH] = M.b, nb = N > 30 ? 60 : 30, bw = bW / (nb + 1), cmax = sig === 'pulses' ? Math.max(c0, 0.35) : S.env[0], yb = by + bH, Yb = (v) => yb - (Math.min(v, cmax * 1.08) / (cmax * 1.08)) * bH, xn = (n) => bx + bw * (n + 0.5);
    let bg = `<path d="M${bx} ${by}V${yb}H${bx + bW}" fill="none" stroke="var(--dim)" stroke-opacity=".6"/>`;
    const st = step(cmax, 2); for (let v = st; v <= cmax * 1.04; v += st) bg += `<path d="M${bx - 5} ${Yb(v).toFixed(1)}h5" stroke="var(--dim)"/><text x="${bx - 8}" y="${(Yb(v) + fs * 0.35).toFixed(1)}" text-anchor="end">${fmt(v, 1)}</text>`;
    for (let n = 0; n <= nb; n++) { const cn = n ? Math.hypot(...ab[n]) / 2 : Math.abs(c0); if (cn < 1e-9) continue;
      bg += `<rect x="${(xn(n) - bw * 0.34).toFixed(1)}" y="${Yb(cn).toFixed(1)}" width="${(bw * 0.68).toFixed(1)}" height="${(yb - Yb(cn)).toFixed(1)}" fill="${n <= N ? 'var(--acc)' : 'var(--dim)'}" ${n <= N ? '' : 'fill-opacity=".4"'}/>`; }
    // the curve the bars follow
    let ep = ''; for (let k = 0; k <= 200; k++) { const n = 1 + ((nb - 1) * k) / 200; ep += `${k ? 'L' : 'M'}${xn(n).toFixed(1)} ${Yb(S.env[0] / n ** S.env[1]).toFixed(1)}`; }
    bg += `<path d="${ep}" fill="none" stroke="var(--fg)" stroke-opacity=".8" stroke-width="${lw * 0.5}" stroke-dasharray="${lw * 2} ${lw * 1.5}"/>`;
    bg += `<text class="note" x="${bx + bW}" y="${(by + bH * 0.34).toFixed(1)}" text-anchor="end">${S.env[1] === 1 ? 'falls like 1/n: the signal jumps' : 'falls like 1/n²: corners, no jump'}</text>`;
    for (const n of nb === 30 ? [0, 10, 20, 30] : [0, 20, 40, 60]) bg += `<path d="M${xn(n).toFixed(1)} ${yb}v5" stroke="var(--dim)"/>` + (n === nb ? '' : `<text x="${xn(n).toFixed(1)}" y="${yb + fs + 5}" text-anchor="middle">${n}</text>`);
    bg += `<text class="lab" x="${bx - 4}" y="${by - fs * 0.6}">|c<tspan font-size="88%" dy="${fs * 0.3}">n</tspan><tspan dy="${-fs * 0.3}">|</tspan></text><text class="lab" x="${bx + bW}" y="${yb + fs + 5}" text-anchor="end">n</text>`;
    svg.innerHTML = g + bg;
    // the overshoot: the height of the highest point of the sum on the upper side of the jump above the upper value
    // of the signal at the jump, S.top (found on the grid of the plot, then on a finer one around that point), and the
    // power fraction. For the sawtooth, which slopes up to its jump, this is not the height above the signal beneath.
    const up = (x) => { const v = S.f(x, d); return v > S.top(d) - J / 2 ? sum(x) - S.top(d) : -Infinity; };
    let ex = -Infinity, kx = 0; if (J) for (let k = 1; k < P; k++) { const v = S.f(-0.5 + k / P, d); if (v > S.top(d) - J / 2 && ys[k] - S.top(d) > ex) { ex = ys[k] - S.top(d); kx = k; } }
    if (J) for (let i = -20; i <= 20; i++) ex = Math.max(ex, up(-0.5 + (kx + i / 20) / P));
    let pw = c0 * c0; for (let n = 1; n <= N; n++) pw += (ab[n][0] ** 2 + ab[n][1] ** 2) / 2;
    const over = J && N > 0 ? (100 * ex) / J : null;
    const res = J === 0 ? 'no jump: no overshoot' : N === 0 ? '<i>N</i> = 0: the mean value alone' : over <= 0 ? 'the sum stays below the top of the jump' : `overshoot ${fmt(over, 1)} % of the jump`;
    r.querySelector('.out').innerHTML = `<span class="res">${res}</span><span class="pw">harmonics up to <i>N</i> carry ${fmt(Math.min(100, (100 * pw) / S.ms(d)), 1)} % of the mean square</span>`;
  }
}
if (globalThis.customElements && !customElements.get('m4-fourier-modes')) customElements.define('m4-fourier-modes', M4FourierModes);
export default { render({ el }) { el.append(document.createElement('m4-fourier-modes')); } };
