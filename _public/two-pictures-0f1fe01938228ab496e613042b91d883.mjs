// Two equations in two unknowns, in the row picture and the column picture: the custom element
// <lin-two-pictures>. No framework: the notes page loads it through MyST's widget interface
// (render({el})), a slide uses the tag itself. Row picture: each equation is a line in the (x, y)
// plane, a solution is a common point. Column picture: x a1 + y a2 = b, a solution is a pair of
// weights that reaches b from the two columns.
const CSS = `
:host{color-scheme:light;display:block;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){color-scheme:dark;--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.root{container-type:inline-size}
.eq{margin-bottom:2px} .eq .txt{font:italic 17px/1.3 var(--tb-serif,Georgia,serif);margin-bottom:2px} .eq .txt span{font-style:normal}
.e1 .txt{color:var(--acc)} .e2 .txt{color:var(--c2)}
.cells{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px 18px}
label{display:grid;grid-template-columns:auto 1fr;align-items:center;min-width:0}
label output{text-align:right;font-variant-numeric:tabular-nums} input{grid-column:1/3;width:100%;height:24px;margin:0;accent-color:var(--acc);touch-action:pan-y}
i{font-family:var(--tb-serif,Georgia,serif)} b.vec{font-family:var(--tb-serif,Georgia,serif);font-weight:700}
.pics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 22px;margin-top:6px}
@container (max-width:559px){.pics{grid-template-columns:minmax(0,1fr)}}
figure{margin:0} figcaption{color:var(--dim);font-size:14px;margin-bottom:2px}
svg{width:100%;height:auto;display:block;overflow:visible} svg.clip{overflow:hidden}
text{fill:var(--fg);font-size:13px} .d{fill:var(--dim);font-size:11px} .lab{font:700 15px var(--tb-serif,Georgia,serif)}
.out{margin-top:8px;font-variant-numeric:tabular-nums;font-weight:600}
/* <lin-two-pictures slide>: for a lecture room. Sliders in one band, the two pictures below, one large readout line;
   no tick numbers; no text under 16 px at 980 px width. The readout keeps to one line (.more is left out), so the height does not change. */
:host([slide]){font-size:19px} :host([slide]) .eqs{display:grid;grid-template-columns:1fr 1fr;gap:0 40px}
:host([slide]) .eq{margin-bottom:2px} :host([slide]) .eq .txt{font-size:25px} :host([slide]) .cells{gap:0 14px} :host([slide]) label{line-height:1.25} :host([slide]) input{height:26px}
:host([slide]) .pics{grid-template-columns:repeat(2,minmax(0,284px));justify-content:center;margin-top:2px;gap:10px 56px} :host([slide]) figcaption{display:none} :host([slide]) .d{display:none}
:host([slide]) text{font-size:18px} :host([slide]) .lab{font-size:22px}
:host([slide]) .out{text-align:center;font-size:25px;line-height:1.3;margin-top:4px;white-space:nowrap} :host([slide]) .out .more{display:none}`;
const MINUS = '\u2212';
const f = (x, n = 2) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace('-', MINUS);
const g = (x) => (Number.isInteger(x) ? String(x) : x.toFixed(1)).replace('-', MINUS);   // slider values, multiples of 0.5
const KEYS = ['a11', 'a12', 'b1', 'a21', 'a22', 'b2'];
const SUB = { a11: '₁₁', a12: '₁₂', b1: '₁', a21: '₂₁', a22: '₂₂', b2: '₂' };
// Classify the system; a row with both coefficients zero is either no condition (0 = 0) or impossible (0 = b).
export function solve({ a11, a12, b1, a21, a22, b2 }) {
  const D = a11 * a22 - a12 * a21, eps = 1e-9, z1 = Math.abs(a11) < eps && Math.abs(a12) < eps, z2 = Math.abs(a21) < eps && Math.abs(a22) < eps;
  if (Math.abs(D) > eps) return { kind: 'one', x: (b1 * a22 - a12 * b2) / D, y: (a11 * b2 - b1 * a21) / D };
  if (z1 && Math.abs(b1) > eps) return { kind: 'none', row: 1 };
  if (z2 && Math.abs(b2) > eps) return { kind: 'none', row: 2 };
  if (z1 && z2) return { kind: 'all' };
  if (z1 || z2) return { kind: 'many', row: z1 ? 1 : 2 };
  const ok = Math.abs(a11 * b2 - a21 * b1) < eps && Math.abs(a12 * b2 - a22 * b1) < eps;
  return { kind: ok ? 'many' : 'none' };
}
const sentence = (s, q) => {
  const bv = '<b class="vec">b</b>', more = (t) => `<span class="more">${t}</span>`;
  if (s.kind === 'one') return `One solution: <i>x</i> = ${f(s.x)}, <i>y</i> = ${f(s.y)}`;
  if (s.kind === 'all') return `Infinitely many solutions: both equations read 0 = 0${more(', so every point of the plane is a solution')}`;
  if (s.row && s.kind === 'none') return `No solution: equation ${s.row} reads 0 = ${g(q['b' + s.row])}`;
  if (s.row) return `Infinitely many solutions: equation ${s.row} reads 0 = 0${more(`, so every point on the line of equation ${3 - s.row} is a solution`)}`;
  return s.kind === 'none' ? `No solution: the lines are parallel${more(`, and ${bv} is not on the line of the two columns`)}`
    : `Infinitely many solutions: ${more('both equations describe ')}the same line`;
};
// "2x + y = 5", "x − 0.5y = 1", "0 = 3".
const eqText = (a, b, c) => {
  const term = (k, v, first) => {
    if (k === 0) return '';
    const s = Math.abs(k) === 1 ? '' : g(Math.abs(k));
    return `${first ? (k < 0 ? MINUS : '') : `<span> ${k < 0 ? MINUS : '+'} </span>`}<span>${s}</span>${v}`;
  };
  const lhs = term(a, 'x', true) + term(b, 'y', a === 0);
  return `${lhs || '<span>0</span>'}<span> = ${g(c)}</span>`;
};
const arrow = (x0, y0, x1, y1, c, w, hl, dash = '') => {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 0.5) return '';
  const ux = dx / L, uy = dy / L, h = Math.min(hl, 0.7 * L), bx = x1 - ux * h, by = y1 - uy * h, hw = 0.4 * h;
  return `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`
    + `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${(bx - uy * hw).toFixed(1)} ${(by + ux * hw).toFixed(1)}L${(bx + uy * hw).toFixed(1)} ${(by - ux * hw).toFixed(1)}z" fill="${c}"/>`;
};
// Clip the segment p–q to the square [lo, hi]² (Liang–Barsky); null if it misses.
const clip = (p, q, lo, hi) => {
  let t0 = 0, t1 = 1; const dx = q[0] - p[0], dy = q[1] - p[1];
  for (const [P, Q] of [[-dx, p[0] - lo], [dx, hi - p[0]], [-dy, p[1] - lo], [dy, hi - p[1]]]) {
    if (P === 0) { if (Q < 0) return null; continue; }
    const t = Q / P; if (P < 0) { if (t > t1) return null; t0 = Math.max(t0, t); } else { if (t < t0) return null; t1 = Math.min(t1, t); }
  }
  return [[p[0] + t0 * dx, p[1] + t0 * dy], [p[0] + t1 * dx, p[1] + t1 * dy]];
};
// A square view of [lo, hi]² on a 300 × 300 canvas: hairline integer grid, faint axes, tick numbers.
const view = (lo, hi, every, big) => {
  const U = 300 / (hi - lo), X = (x) => (x - lo) * U, Y = (y) => 300 - (y - lo) * U;
  let s = '', d = '';
  for (let k = Math.ceil(lo); k <= hi; k++) d += `M${X(k)} 0V300M0 ${Y(k)}H300`;
  s += `<path d="${d}" stroke="var(--hair)" stroke-width="${big ? 0.9 : 0.6}" stroke-opacity=".6"/><rect x="0" y="0" width="300" height="300" fill="none" stroke="var(--hair)"/>`;
  s += `<path d="M0 ${Y(0)}H300M${X(0)} 0V300" stroke="var(--dim)" stroke-opacity=".6" stroke-width="${big ? 1.5 : 1}"/>`;
  for (let k = Math.ceil(lo / every) * every; k < hi; k += every) if (k && k > lo) s += `<text class="d" x="${X(k)}" y="${Y(0) + 13}" text-anchor="middle">${g(k)}</text><text class="d" x="${X(0) - 5}" y="${Y(k) + 4}" text-anchor="end">${g(k)}</text>`;
  return { U, X, Y, s };
};
// Where to put the label of the crossing point (px, py): of the places around it inside the view,
// the one whose box keeps farthest from the drawn lines [a, b, c] (a x + b y = c), nearer places first.
const spot = (px, py, text, fs, lines, R) => {
  const w = text.length * 0.56 * fs, h = fs; let best = [px, py + 1.4 * fs], score = -1;
  const toM = (X, Y) => [X / R.U - 2, (300 - Y) / R.U - 2];
  for (const gap of [0.5 * fs, 1.2 * fs, 2.4 * fs]) for (let k = 0; k < 16; k++) {
    const c = Math.cos(k * Math.PI / 8), sn = Math.sin(k * Math.PI / 8), cx = px + c * (w / 2 + gap), cy = py - sn * (h / 2 + gap);
    if (cx - w / 2 < 3 || cx + w / 2 > 297 || cy - h / 2 < 3 || cy + h / 2 > 297) continue;
    let m = Infinity;
    for (const [a, b, cc] of lines) {
      const nn = Math.hypot(a, b); if (nn < 1e-9) continue;
      const d = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([dx, dy]) => { const [x, y] = toM(cx + dx * (w / 2 + 3), cy + dy * (h / 2 + 3)); return (a * x + b * y - cc) / nn * R.U; });
      m = Math.min(m, Math.min(...d) < 0 && Math.max(...d) > 0 ? 0 : Math.min(...d.map(Math.abs)));
    }
    if (m > score + 4) { score = m; best = [cx, cy + 0.35 * fs]; }
  }
  return best;
};
class LinTwoPictures extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' });
    this.s = { a11: 2, a12: 1, b1: 5, a21: 1, a22: -1, b2: 1 };
    const cell = (k) => {
      const row = k[1], what = k[0] === 'b' ? `right-hand side b${row}` : `coefficient a${k.slice(1)} of ${k[2] === '1' ? 'x' : 'y'}`;
      return `<label><span><i>${k[0]}</i>${SUB[k]}</span><output></output><input type="range" data-k="${k}" min="-5" max="5" step="0.5" aria-label="Equation ${row}, ${what}"></label>`;
    };
    r.innerHTML = `<style>${CSS}</style><div class="root"><div class="eqs">
      <div class="eq e1"><div class="txt" aria-hidden="true"></div><div class="cells">${['a11', 'a12', 'b1'].map(cell).join('')}</div></div>
      <div class="eq e2"><div class="txt" aria-hidden="true"></div><div class="cells">${['a21', 'a22', 'b2'].map(cell).join('')}</div></div></div>
      <div class="pics"><figure><figcaption>Row picture: the two lines</figcaption><svg class="rowp" viewBox="0 0 300 300" role="img"></svg></figure>
      <figure><figcaption>Column picture: <i>x</i>&#8202;<b class="vec">a</b>₁ + <i>y</i>&#8202;<b class="vec">a</b>₂ = <b class="vec">b</b></figcaption><svg class="colp" viewBox="0 0 300 300" role="img"></svg></figure></div>
      <div class="out" aria-live="polite"></div></div>`;
    r.querySelectorAll('input').forEach((i) => i.addEventListener('input', () => { this.s[i.dataset.k] = +i.value; this.draw(); }));
    this.draw();
    const sync = () => this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  disconnectedCallback() { this.mo?.disconnect(); }
  draw() {
    const q = this.s, { a11, a12, b1, a21, a22, b2 } = q, r = this.shadowRoot, big = this.hasAttribute('slide'), s = solve(q);
    r.querySelectorAll('input').forEach((i) => { i.value = q[i.dataset.k]; i.previousElementSibling.textContent = g(q[i.dataset.k]); });
    r.querySelector('.e1 .txt').innerHTML = eqText(a11, a12, b1);
    r.querySelector('.e2 .txt').innerHTML = eqText(a21, a22, b2);
    const sw = big ? 3.6 : 2.2, hl = big ? 16 : 12, dash = big ? '8 6' : '6 4';
    // Row picture on [−2, 6]²: each equation a x + b y = c is a line (none if a = b = 0).
    const R = view(-2, 6, 2, big);
    const same = s.kind === 'many' && !s.row;
    const other = (n) => { const o = n === 1 ? [a21, a22, b2] : [a11, a12, b1]; return Math.hypot(o[0], o[1]) > 1e-9 ? o : null; };
    const lineOf = (a, b, c, col, n) => {
      const nn = a * a + b * b; if (nn < 1e-18) return { path: '', lab: '' };
      const p = [a * c / nn, b * c / nn], d = [-b / Math.sqrt(nn), a / Math.sqrt(nn)], T = 30;
      const P = [p[0] - d[0] * T, p[1] - d[1] * T], Q = [p[0] + d[0] * T, p[1] + d[1] * T];
      const path = `<line x1="${R.X(P[0]).toFixed(1)}" y1="${R.Y(P[1]).toFixed(1)}" x2="${R.X(Q[0]).toFixed(1)}" y2="${R.Y(Q[1]).toFixed(1)}" stroke="${col}" stroke-width="${n === 2 && same ? sw * 0.8 : sw}"${n === 2 && same ? ` stroke-dasharray="${dash}"` : ''}/>`;
      const c2 = clip(P, Q, -2, 6); if (!c2) return { path, lab: '' };
      // Label "(n)" beside the visible piece, counted from its right end for line 1 and its left end for line 2:
      // the first place along the line where the box of the label is inside the view and clear of the other line.
      const [e0, e1] = c2[0][0] < c2[1][0] || (c2[0][0] === c2[1][0] && c2[0][1] < c2[1][1]) ? c2 : [c2[1], c2[0]];
      const [from, to] = n === 1 ? [e1, e0] : [e0, e1], L = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1, dir = [(to[0] - from[0]) / L, (to[1] - from[1]) / L];
      const fs = big ? 22 : 15, hw = 0.95 * fs, hh = 0.62 * fs, ext = (5 + Math.abs(d[1]) * hw + Math.abs(d[0]) * hh) / R.U, o = other(n);
      let best = null;
      for (const t of [0.9, 1.6, 2.4, 3.3, 4.3, 5.4]) { if (t > L - 0.2 && best) break;
        for (const sg of [1, -1]) {
          const x = from[0] + dir[0] * Math.min(t, L / 2) - d[1] * ext * sg, y = from[1] + dir[1] * Math.min(t, L / 2) + d[0] * ext * sg, cx = R.X(x), cy = R.Y(y);
          const inside = cx - hw >= 2 && cx + hw <= 298 && cy - hh >= 2 && cy + hh <= 298;
          const free = o ? Math.abs(o[0] * x + o[1] * y - o[2]) / Math.hypot(o[0], o[1]) * R.U - hw : 99;   // px between the box and the other line
          const score = (inside ? 1000 : 0) + Math.min(free, 12);
          if (!best || score > best.score + 0.5) best = { score, cx, cy };
        }
        if (best.score >= 1012) break; }
      const lx = Math.min(298 - hw, Math.max(2 + hw, best.cx)), ly = Math.min(298 - hh, Math.max(2 + hh, best.cy));
      return { path, lab: `<text class="lab" x="${lx.toFixed(1)}" y="${(ly + 0.34 * fs).toFixed(1)}" text-anchor="middle" style="fill:${col}">(${n})</text>` };
    };
    const L1 = lineOf(a11, a12, b1, 'var(--acc)', 1), L2 = lineOf(a21, a22, b2, 'var(--c2)', 2);
    let pt = '';
    if (s.kind === 'one' && s.x > -1.9 && s.x < 5.9 && s.y > -1.9 && s.y < 5.9) {
      const x = R.X(s.x), y = R.Y(s.y), t = `(${f(s.x)}, ${f(s.y)})`, at = spot(x, y, t, big ? 18 : 13, [[a11, a12, b1], [a21, a22, b2]], R);
      pt = `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${big ? 6 : 4.5}" fill="var(--fg)"/><text x="${at[0].toFixed(1)}" y="${at[1].toFixed(1)}" text-anchor="middle">${t}</text>`;
    }
    const rowp = r.querySelector('.rowp');
    rowp.innerHTML = `${R.s}<svg class="clip" width="300" height="300" viewBox="0 0 300 300">${L1.path}${L2.path}</svg>${L1.lab}${L2.lab}${pt}
      <text class="d" x="294" y="${R.Y(0) - 6}" text-anchor="end">x</text><text class="d" x="${R.X(0) + 6}" y="13">y</text>`;
    rowp.setAttribute('aria-label', `Row picture: the lines of equation 1 and equation 2 in the x, y plane${s.kind === 'one' ? `, crossing at (${f(s.x)}, ${f(s.y)})` : ''}`);
    // Column picture on [−6, 6]²: a1, a2, b, and x a1 then y a2 tip to tail when there is one solution.
    const K = view(-6, 6, 2, big), O = [K.X(0), K.Y(0)], P = (v) => [K.X(v[0]), K.Y(v[1])];
    const c1 = [a11, a21], c2 = [a12, a22], bb = [b1, b2];
    let col = '', labs = '';
    if (s.kind !== 'one') {
      const l1 = Math.hypot(...c1), l2 = Math.hypot(...c2), d = l1 >= l2 ? c1 : c2, l = Math.max(l1, l2);
      if (l > 1e-9) { const T = 20 / l; col += `<line x1="${K.X(-d[0] * T)}" y1="${K.Y(-d[1] * T)}" x2="${K.X(d[0] * T)}" y2="${K.Y(d[1] * T)}" stroke="var(--dim)" stroke-width="${big ? 2.4 : 1.5}" stroke-opacity=".7" stroke-dasharray="${big ? '3 6' : '2 4'}"/>`; }
    } else {
      const xa = [s.x * c1[0], s.x * c1[1]];
      col += arrow(...O, ...P(xa), 'var(--acc)', sw * 0.8, hl * 0.85, dash) + arrow(...P(xa), ...P(bb), 'var(--c2)', sw * 0.8, hl * 0.85, dash);
    }
    col += arrow(...O, ...P(bb), 'var(--fg)', sw * 1.1, hl * 1.1) + arrow(...O, ...P(c1), 'var(--acc)', sw, hl) + arrow(...O, ...P(c2), 'var(--c2)', sw, hl);
    // Distance from the point p to the segment a-b, in units of the picture.
    const seg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy, t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
    // The label of the arrow v: beside its tip, on the side that is farther from the arrows `others` (side `pref`
    // when both are as free), or straight beyond the tip when `along` is set; kept inside the view.
    const tag = (v, others, t, c, pref, along = false) => {
      const L = Math.hypot(...v); if (L < 1e-9) return '';
      const u = [v[0] / L, v[1] / L], fs = big ? 22 : 15, w = t.replace(/<[^>]+>/g, '').length * 0.6 * fs, h = 1.2 * fs;
      const at = (n) => { const r = (along ? 7 : 5) / K.U + (Math.abs(n[0]) * w / 2 + Math.abs(n[1]) * h / 2) / K.U; return [v[0] + n[0] * r + (along ? 0 : u[0] * 0.25), v[1] + n[1] * r + (along ? 0 : u[1] * 0.25)]; };
      const free = (q) => Math.min(...others.map(([a, b]) => seg(q, a, b)));
      let q = at(u);
      if (!along) { const l = at([-u[1], u[0]]), rr = at([u[1], -u[0]]), fl = free(l), fr = free(rr); q = Math.abs(fl - fr) > 0.05 ? (fl > fr ? l : rr) : pref > 0 ? l : rr; }
      const x = Math.min(298 - w / 2, Math.max(2 + w / 2, K.X(q[0]))), y = Math.min(298 - h / 2, Math.max(2 + h / 2, K.Y(q[1])));
      return `<text class="lab" x="${x.toFixed(1)}" y="${(y + 0.34 * fs).toFixed(1)}" text-anchor="middle" style="fill:${c}">${t}</text>`;
    };
    const Z = [0, 0], path = s.kind === 'one' ? [[Z, [s.x * c1[0], s.x * c1[1]]], [[s.x * c1[0], s.x * c1[1]], bb]] : [];
    labs = tag(c1, [[Z, c2], [Z, bb], ...path], 'a<tspan font-weight="400">₁</tspan>', 'var(--acc)', 1) + tag(c2, [[Z, c1], [Z, bb], ...path], 'a<tspan font-weight="400">₂</tspan>', 'var(--c2)', -1) + tag(bb, [], 'b', 'var(--fg)', 1, true);
    const colp = r.querySelector('.colp');
    colp.innerHTML = `${K.s}<svg class="clip" width="300" height="300" viewBox="0 0 300 300">${col}</svg>${labs}`;
    colp.setAttribute('aria-label', `Column picture: a1 = (${g(a11)}, ${g(a21)}), a2 = (${g(a12)}, ${g(a22)}), b = (${g(b1)}, ${g(b2)})`);
    r.querySelector('.out').innerHTML = sentence(s, q);
  }
}
if (globalThis.customElements && !customElements.get('lin-two-pictures')) customElements.define('lin-two-pictures', LinTwoPictures);
export default { render({ el }) { el.append(document.createElement('lin-two-pictures')); } };
