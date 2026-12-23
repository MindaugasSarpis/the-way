// Covariance ellipse and two-state matrix: the custom element <lin-ellipse>. No framework: the notes page
// loads it through MyST's widget interface (render({el})), a slide uses the tag itself.
// Mode "covariance": two quantities u and v with standard deviations s1 = sigma_u, s2 = sigma_v and correlation r,
// C = [[s1^2, r s1 s2], [r s1 s2, s2^2]]. The ellipse x^T C^-1 x = 1 has its axes along the
// eigenvectors of C, with half-axes sqrt(eigenvalue); the dashed box is +-s1, +-s2; the points are 300 fixed
// computed draws z of two independent standard normal numbers, mapped by x = L z with L L^T = C (Cholesky).
// Mode "two states": H = [[d, k], [k, -d]] has the eigenvalues +-sqrt(d^2 + k^2) and the eigenvectors
// (cos t, sin t), (-sin t, cos t) with tan 2t = k / d; the curves are drawn against d for the chosen k, with the
// diagonal entries +-d dashed and the smallest distance 2k of the two curves marked at d = 0.
// The attribute mode="ts" starts in the second mode. Only lines on the ground colour: no panels or frames; the
// two modes are chosen by two words (the chosen one underlined), which a slide does not show.
const CSS = `
:host{color-scheme:light;display:block;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){color-scheme:dark;--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.tabs{display:flex;gap:20px;margin-bottom:10px} .tabs button{font:inherit;color:var(--dim);background:none;border:0;border-bottom:2px solid transparent;border-radius:0;padding:2px 0;cursor:pointer}
.tabs button[aria-pressed=true]{color:var(--fg);border-bottom-color:var(--acc)} .tabs button:focus-visible{outline:2px solid var(--acc);outline-offset:3px}
.wrap{display:flex;flex-wrap:wrap;align-items:center;gap:12px 26px}
svg.plot{flex:1 1 300px;max-width:430px;height:auto;display:block;overflow:visible;user-select:none}
text{fill:var(--fg);font-size:13px} .d{fill:var(--dim);font-size:11px} .lab{font:italic 17px var(--tb-serif,Georgia,serif)}
.ctl{flex:1 1 240px;min-width:0}
label{display:grid;grid-template-columns:1.6em 1fr 3.6em;gap:10px;align-items:center;min-height:34px}
label output{text-align:right;font-variant-numeric:tabular-nums} input{width:100%;accent-color:var(--acc)}
i{font-family:var(--tb-serif,Georgia,serif)}
.out{display:flex;flex-direction:column;gap:3px;margin-top:10px;font-variant-numeric:tabular-nums} .out .res{font-weight:600} .out .sp{color:var(--dim)}
svg.inset{width:120px;height:120px;display:block;margin-top:8px}
[hidden]{display:none!important}
/* <lin-ellipse slide>: for a lecture room; no text under 16 px at 980 px width. */
:host([slide]){font-size:22px} :host([slide]) svg.plot{flex:0 0 380px;max-width:380px} :host([slide]) .wrap{flex-wrap:nowrap}
:host([slide]) .d,:host([slide]) .out .sp{display:none} :host([slide]) text{font-size:19px} :host([slide]) .lab{font-size:22px}
:host([slide]) label{grid-template-columns:1.6em 1fr 3.4em;min-height:44px} :host([slide]) .out{gap:6px} :host([slide]) .out .res{font-size:24px}
:host([slide]) .tabs{display:none} :host([slide]) svg.inset{width:110px;height:110px}`;
const MINUS = '\u2212';
const f = (x, n = 2) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('-', MINUS);
// 300 fixed pairs of standard normal numbers (a small linear congruential generator and Box-Muller), the same on every load.
const Zs = (() => { let s = 12345; const u = () => ((s = (1103515245 * s + 12345) % 2147483648) + 0.5) / 2147483648; const out = [];
  for (let k = 0; k < 300; k++) { const r = Math.sqrt(-2 * Math.log(u())), t = 2 * Math.PI * u(); out.push([r * Math.cos(t), r * Math.sin(t)]); } return out; })();
const arrow = (x0, y0, x1, y1, c, w, hl) => {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 0.5) return '';
  const ux = dx / L, uy = dy / L, h = Math.min(hl, 0.7 * L), bx = x1 - ux * h, by = y1 - uy * h, hw = 0.4 * h;
  return `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${c}" stroke-width="${w}"/>`
    + `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${(bx - uy * hw).toFixed(1)} ${(by + ux * hw).toFixed(1)}L${(bx + uy * hw).toFixed(1)} ${(by - ux * hw).toFixed(1)}z" fill="${c}"/>`;
};
// eigen-decomposition of a real symmetric 2x2 [[a, b], [b, d]]: larger eigenvalue first, its unit eigenvector at angle th
const eig2 = (a, b, d) => { const m = (a + d) / 2, r = Math.hypot((a - d) / 2, b), th = 0.5 * Math.atan2(b, (a - d) / 2); return { lp: m + r, lm: m - r, th }; };
class LinEllipse extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' });
    this.s = { mode: this.getAttribute('mode') === 'ts' ? 'ts' : 'cov', s1: 1.2, s2: 0.7, rho: 0.6, d: 0.3, k: 0.2 };
    const sl = (k, name, min, max, step, aria) => `<label data-m="${k === 'd' || k === 'k' ? 'ts' : 'cov'}"><span>${name}</span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" aria-label="${aria}"><output></output></label>`;
    r.innerHTML = `<style>${CSS}</style>
      <div class="tabs" role="group" aria-label="Mode"><button data-mode="cov">covariance</button><button data-mode="ts">two states</button></div>
      <div class="wrap"><svg class="plot" viewBox="0 0 400 400" role="img"></svg>
      <div class="ctl">${sl('s1', '<i>σ</i><sub><i>u</i></sub>', 0.2, 2, 0.05, 'Standard deviation sigma u')}${sl('s2', '<i>σ</i><sub><i>v</i></sub>', 0.2, 2, 0.05, 'Standard deviation sigma v')}${sl('rho', '<i>ρ</i>', -0.95, 0.95, 0.05, 'Correlation coefficient rho')}
      ${sl('d', '<i>δ</i>', -1, 1, 0.02, 'Half the difference delta of the diagonal entries')}${sl('k', '<i>κ</i>', 0, 0.6, 0.01, 'Coupling kappa')}
      <div class="out" aria-live="polite"></div><svg class="inset" viewBox="-60 -60 120 120" aria-hidden="true"></svg></div></div>`;
    r.querySelectorAll('input').forEach((i) => i.addEventListener('input', () => { this.s[i.dataset.k] = +i.value; this.draw(); }));
    r.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => { this.s.mode = b.dataset.mode; this.draw(); }));
    this.draw();
    const sync = () => this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  disconnectedCallback() { this.mo?.disconnect(); }
  draw() {
    const s = this.s, r = this.shadowRoot, big = this.hasAttribute('slide'), cov = s.mode === 'cov';
    r.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === s.mode)));
    r.querySelectorAll('label').forEach((l) => { l.hidden = l.dataset.m !== (cov ? 'cov' : 'ts'); });
    r.querySelectorAll('input').forEach((i) => { i.value = s[i.dataset.k]; i.nextElementSibling.textContent = f(s[i.dataset.k]); });
    r.querySelector('.inset').hidden = cov;
    if (cov) this.drawCov(r, big); else this.drawTs(r, big);
  }
  drawCov(r, big) {
    const { s1, s2, rho } = this.s, a = s1 * s1, b = rho * s1 * s2, d = s2 * s2, { lp, lm, th } = eig2(a, b, d);
    const C = 200, U = 200 / 3.4, X = (x) => C + U * x, Y = (y) => C - U * y;
    const hw = big ? 1.5 : 1;                                                  // hairlines: axes and ticks
    let g = `<path d="M${X(-3.4)} ${C}H${X(3.4)}M${C} ${Y(-3.4)}V${Y(3.4)}" stroke="var(--hair)" stroke-width="${hw}"/>`;
    for (const k of [-3, -2, -1, 1, 2, 3]) g += `<path d="M${X(k)} ${C - 3}v6M${C - 3} ${Y(k)}h6" stroke="var(--dim)" stroke-opacity=".7" stroke-width="${hw}"/>`;
    for (const k of [-2, 2]) g += `<text class="d" x="${X(k)}" y="${C + 16}" text-anchor="middle">${f(k, 0)}</text><text class="d" x="${C - 7}" y="${Y(k) + 4}" text-anchor="end">${f(k, 0)}</text>`;
    g += `<text class="lab" x="${X(3.3)}" y="${C - 8}" text-anchor="end">u</text><text class="lab" x="${C + 8}" y="${Y(3.1)}">v</text>`;
    const l11 = s1, l21 = rho * s2, l22 = s2 * Math.sqrt(1 - rho * rho);       // Cholesky factor of C
    g += Zs.map(([z1, z2]) => { const x = l11 * z1, y = l21 * z1 + l22 * z2; return Math.abs(x) < 3.4 && Math.abs(y) < 3.4 ? `<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="${big ? 2.4 : 1.8}" fill="var(--dim)" fill-opacity=".4"/>` : ''; }).join('');
    g += `<rect x="${X(-s1)}" y="${Y(s2)}" width="${2 * U * s1}" height="${2 * U * s2}" fill="none" stroke="var(--dim)" stroke-width="${hw}" stroke-dasharray="${big ? '6 5' : '4 4'}"/>`;
    const c = Math.cos(th), sn = Math.sin(th), A = Math.sqrt(lp), B = Math.sqrt(Math.max(lm, 0));
    let p = ''; for (let k = 0; k <= 96; k++) { const t = 2 * Math.PI * k / 96, x = A * Math.cos(t) * c - B * Math.sin(t) * sn, y = A * Math.cos(t) * sn + B * Math.sin(t) * c; p += `${k ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; }
    g += `<path d="${p}" fill="none" stroke="var(--acc)" stroke-width="${big ? 3.2 : 2.2}" stroke-linejoin="round"/>`;
    const w = big ? 3.2 : 2.2, hl = big ? 15 : 11;
    g += arrow(C, C, X(A * c), Y(A * sn), 'var(--c2)', w, hl) + arrow(C, C, X(-B * sn), Y(B * c), 'var(--c2)', w, hl);
    const svg = r.querySelector('.plot'); svg.innerHTML = g;
    svg.setAttribute('aria-label', `Covariance ellipse with half-axes ${f(A)} and ${f(B)}, long axis at ${f(th * 180 / Math.PI, 1)} degrees`);
    r.querySelector('.out').innerHTML = `<span class="sp"><i>C</i> = [[${f(a)}, ${f(b)}], [${f(b)}, ${f(d)}]]</span>`
      + `<span class="res">eigenvalues ${f(lp)} and ${f(lm)}</span><span>half-axes ${f(A)} and ${f(B)}</span>`
      + `<span>long axis at ${f(th * 180 / Math.PI, 1)}°</span>`;
  }
  drawTs(r, big) {
    const { d, k } = this.s, lam = Math.hypot(d, k), th = 0.5 * Math.atan2(k, d);
    const X = (x) => 200 + 180 * x, Y = (y) => 200 - 150 * y;
    const hw = big ? 1.5 : 1;                                                  // hairlines: axes and ticks
    let g = `<path d="M${X(-1.05)} ${Y(0)}H${X(1.05)}M${X(0)} ${Y(-1.25)}V${Y(1.25)}" stroke="var(--hair)" stroke-width="${hw}"/>`;
    for (const t of [-1, -0.5, 0.5, 1]) g += `<path d="M${X(t)} ${Y(0) - 3}v6M${X(0) - 3} ${Y(t)}h6" stroke="var(--dim)" stroke-opacity=".7" stroke-width="${hw}"/>`;
    g += `<text class="d" x="${X(1)}" y="${Y(0) + 16}" text-anchor="middle">1</text><text class="d" x="${X(0) - 7}" y="${Y(1) + 4}" text-anchor="end">1</text>`;
    g += `<path d="M${X(-1)} ${Y(-1)}L${X(1)} ${Y(1)}M${X(-1)} ${Y(1)}L${X(1)} ${Y(-1)}" stroke="var(--dim)" stroke-dasharray="${big ? '6 5' : '5 4'}" stroke-width="${big ? 1.6 : 1.2}"/>`;
    let pp = '', pm = ''; for (let i = 0; i <= 100; i++) { const x = -1 + i / 50, l = Math.hypot(x, k); pp += `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(l).toFixed(1)}`; pm += `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(-l).toFixed(1)}`; }
    g += `<path d="${pp}" fill="none" stroke="var(--acc)" stroke-width="${big ? 3.2 : 2.2}"/><path d="${pm}" fill="none" stroke="var(--c2)" stroke-width="${big ? 3.2 : 2.2}"/>`;
    // the smallest distance of the two curves, 2k at d = 0; its label on the side away from the chosen d
    if (k > 0) g += `<path d="M${X(0)} ${Y(k).toFixed(1)}V${Y(-k).toFixed(1)}M${X(0) - 5} ${Y(k).toFixed(1)}h10M${X(0) - 5} ${Y(-k).toFixed(1)}h10" stroke="var(--fg)" stroke-width="${big ? 2 : 1.4}"/>`;
    if (k >= 0.1) g += `<text class="lab" x="${X(d > 0 ? -0.1 : 0.1)}" y="${Y(0) + (big ? 7 : 6)}" text-anchor="${d > 0 ? 'end' : 'start'}"><tspan font-style="normal">2</tspan>κ</text>`;
    g += `<line x1="${X(d)}" y1="${Y(-1.25)}" x2="${X(d)}" y2="${Y(1.25)}" stroke="var(--dim)" stroke-opacity=".7" stroke-width="${hw}"/>`;
    g += `<circle cx="${X(d)}" cy="${Y(lam)}" r="${big ? 7 : 5}" fill="var(--acc)"/><circle cx="${X(d)}" cy="${Y(-lam)}" r="${big ? 7 : 5}" fill="var(--c2)"/>`;
    g += `<text class="lab" x="${X(1.02)}" y="${Y(-0.13)}" text-anchor="end">δ</text><text class="lab" x="${X(-0.62)}" y="${Y(1.08)}" fill="var(--acc)" style="fill:var(--acc)">λ<tspan font-size="85%" dy="4">+</tspan></text><text class="lab" x="${X(-0.62)}" y="${Y(-1.08) + 10}" style="fill:var(--c2)">λ<tspan font-size="85%" dy="4">−</tspan></text>`;
    const svg = r.querySelector('.plot'); svg.innerHTML = g;
    svg.setAttribute('aria-label', `Eigenvalues plus and minus ${f(lam, 3)} at delta ${f(d)}, mixing angle ${f(th * 180 / Math.PI, 1)} degrees`);
    const c = Math.cos(th), sn = Math.sin(th), R = 48;
    r.querySelector('.inset').innerHTML = `<circle r="${R}" fill="none" stroke="var(--dim)" stroke-width="${hw}"/><path d="M-56 0H56M0 -56V56" stroke="var(--hair)" stroke-width="${hw}"/>`
      + arrow(0, 0, R * c, -R * sn, 'var(--acc)', big ? 3.2 : 2.4, 12) + arrow(0, 0, -R * sn, -R * c, 'var(--c2)', big ? 3.2 : 2.4, 12);
    r.querySelector('.out').innerHTML = `<span class="sp"><i>H</i> = [[${f(d)}, ${f(k)}], [${f(k)}, ${f(-d)}]]</span>`
      + `<span class="res">eigenvalues ±${f(lam, 3)}</span><span>mixing angle ${f(th * 180 / Math.PI, 1)}°</span>`;
  }
}
if (globalThis.customElements && !customElements.get('lin-ellipse')) customElements.define('lin-ellipse', LinEllipse);
export default { render({ el }) { el.append(document.createElement('lin-ellipse')); } };
