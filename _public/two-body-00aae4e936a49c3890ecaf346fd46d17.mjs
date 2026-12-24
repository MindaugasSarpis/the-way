// p* for three chosen masses: the custom element <two-body>. No framework: the notes page loads it
// through MyST's widget interface (render({el})), a slide uses the tag itself. The physics is
// equations (P2.21), (P2.23) of the notes; masses.json comes from the PDG file.
const MASS = /*MASSES*/{"B0": 5279.72, "K+": 493.67699999999996, "pi+": 139.57038999999997, "mu+": 105.6583755, "D0": 1864.8400000000001, "D*(2010)+": 2010.2699999999998, "K(S)0": 497.61100000000005, "J/psi(1S)0": 3096.9, "K0": 497.61100000000005, "D+": 1869.66}/*END*/;   // filled by tools/fill_masses.py from _generated/masses.json
const PRESETS = [
  ['B⁰ → K⁺π⁻', 'B0', 'K+', 'pi+'], ['B⁰ → J/ψ K⁰', 'B0', 'K0', 'J/psi(1S)0'],
  ['D*⁺ → D⁰π⁺', 'D*(2010)+', 'D0', 'pi+'], ['K⁰ₛ → π⁺π⁻', 'K(S)0', 'pi+', 'pi+'], ['π⁺ → μ⁺ν', 'pi+', 'mu+', null]];
export const pstar = (M, a, b) => Math.sqrt(Math.max(0, (M * M - (a + b) ** 2) * (M * M - (a - b) ** 2))) / (2 * M);
const CSS = `
:host{display:block;--fg:var(--tb-fg,#1a1a1a);--dim:var(--tb-dim,#5f6872);--acc:var(--tb-acc,#0b5c8a);--c2:var(--tb-c2,#a8442a);--hair:var(--tb-hair,#d5d9de);color:var(--fg);font:15px/1.4 var(--tb-font,system-ui,sans-serif)}
:host(.is-dark){--fg:#f2f5f9;--dim:#8b97a6;--acc:#7dd3fc;--c2:#fb9584;--hair:#343b44}
.row{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
button{font:inherit;color:var(--fg);background:none;border:1px solid var(--hair);padding:5px 9px;cursor:pointer;min-height:34px}
button[aria-pressed=true]{border-color:var(--acc);color:var(--acc)}
label{display:grid;grid-template-columns:2.2em 1fr 8.2em;gap:10px;align-items:center;min-height:32px}
label output{text-align:right;font-variant-numeric:tabular-nums} input{width:100%;accent-color:var(--acc)}
i{font-family:serif} .pics{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px;margin-top:8px}
svg{width:100%;height:auto;display:block;overflow:visible} text{fill:var(--fg);font-size:13px} .d{fill:var(--dim)}
.out{display:flex;flex-wrap:wrap;gap:4px 22px;margin-top:8px;font-variant-numeric:tabular-nums} .out b{color:var(--acc);font-weight:600}
/* <two-body slide>: for a lecture room. Three decays, three masses, one result; no text under 16 px at 980 px width. */
:host([slide]){font-size:23px} :host([slide]) .row{gap:12px;margin-bottom:12px} :host([slide]) button{padding:6px 16px}
:host([slide]) label{grid-template-columns:2em 1fr 8.6em;min-height:38px} :host([slide]) .curve,:host([slide]) .out span:not(.no){display:none}
:host([slide]) .pics{display:block;margin-top:6px} :host([slide]) .arrows text{font-size:9.5px} :host([slide]) .arrows .zero{display:none}
:host([slide]) .out{justify-content:center;margin-top:0;font-size:42px}`;
const f = (x, n = 1) => { const [w, d] = x.toFixed(n).split('.'); return (w.length > 4 ? w.replace(/\B(?=(\d{3})+$)/g, '\u2009') : w) + (d ? '.' + d : ''); };
class TwoBody extends (globalThis.HTMLElement ?? class {}) {
  connectedCallback() {
    if (this.shadowRoot) return;
    const r = this.attachShadow({ mode: 'open' });
    r.innerHTML = `<style>${CSS}</style><div class="row" role="group" aria-label="Decays"></div>
      <label><i>M</i><input type="range" data-k="M" min="100" max="6000" step="1" aria-label="Mass of the parent"><output></output></label>
      <label><i>m₁</i><input type="range" data-k="a" min="0" max="6000" step="1" aria-label="Mass of the first daughter"><output></output></label>
      <label><i>m₂</i><input type="range" data-k="b" min="0" max="6000" step="1" aria-label="Mass of the second daughter"><output></output></label>
      <div class="pics"><svg class="arrows" viewBox="${this.hasAttribute('slide') ? '0 46 320 66' : '0 0 320 150'}"></svg><svg class="curve" viewBox="0 0 320 190"></svg></div><div class="out" aria-live="polite"></div>`;
    const row = r.querySelector('.row');
    const pick = (n) => { const [, P, a, b] = PRESETS[n]; this.s = { M: MASS[P], a: MASS[a], b: b ? MASS[b] : 0 }; this.n = n; this.draw(); };
    PRESETS.forEach(([t], n) => {
      if (this.hasAttribute('slide') && ![0, 2, 4].includes(n)) return;
      const el = document.createElement('button'); el.textContent = t; el.dataset.n = n;
      el.onclick = () => pick(n);
      row.append(el);
    });
    r.querySelectorAll('input').forEach((i) => i.addEventListener('input', () => { this.s[i.dataset.k] = +i.value; this.n = -1; this.draw(); }));
    pick(0); // not a click: a synthetic click bubbles out to the page (it chose a slide in Slidev's overview)
    const sync = () => this.classList.toggle('is-dark', this.hasAttribute('dark') || document.documentElement.classList.contains('dark'));
    sync(); (this.mo = new MutationObserver(sync)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  }
  disconnectedCallback() { this.mo?.disconnect(); }
  draw() {
    const { M, a, b } = this.s, r = this.shadowRoot, ok = M >= a + b, p = ok ? pstar(M, a, b) : 0;
    r.querySelectorAll('button').forEach((e) => e.setAttribute('aria-pressed', String(+e.dataset.n === this.n)));
    r.querySelectorAll('input').forEach((i) => { const v = this.s[i.dataset.k]; i.value = v; i.nextElementSibling.textContent = `${f(v)} MeV/c²`; });
    const big = this.hasAttribute('slide'), ay = big ? 92 : 112, L = 130 * (2 * p / M), arrow = (s, c, t) => p < 1e-9 ? '' : `<line x1="160" y1="70" x2="${160 + s * L}" y2="70" stroke="${c}" stroke-width="2.5"/><path d="M${160 + s * (L + 7)} 70l${-s * 10} -5v10z" fill="${c}"/><text x="${160 + s * Math.max(L, 22)}" y="${big ? 60 : 52}" text-anchor="middle" fill="${c}" style="fill:${c}">${t}</text>`;
    r.querySelector('.arrows').innerHTML = `<line x1="30" x2="290" y1="${ay}" y2="${ay}" stroke="var(--hair)"/><path d="M30 ${ay - 4}v8M160 ${ay - 4}v8M290 ${ay - 4}v8" stroke="var(--hair)"/>
      <text class="d zero" x="160" y="${ay + 20}" text-anchor="middle">0</text><text class="d" x="290" y="${ay + (big ? 13 : 20)}" text-anchor="middle">M/2</text><text class="d" x="30" y="${ay + (big ? 13 : 20)}" text-anchor="middle">M/2</text>
      ${arrow(big ? 1 : -1, 'var(--acc)', '1')}${arrow(big ? -1 : 1, 'var(--c2)', '2')}<circle cx="160" cy="70" r="4" fill="var(--fg)"/>`;
    const X0 = 48, W = 262, Y0 = 150, H = 135, xm = M * 1.04, ym = M / 2 * 1.08, x = (v) => X0 + W * v / xm, y = (v) => Y0 - H * v / ym, top = Math.max(0, M - b);
    let d = ''; for (let k = 0; k <= 160; k++) { const u = top * (1 - (1 - k / 160) ** 2); d += `${k ? 'L' : 'M'}${x(u).toFixed(1)} ${y(pstar(M, u, b)).toFixed(1)}`; }
    const step = [1, 2, 5].flatMap((q) => [10, 100, 1000].map((e) => q * e)).sort((u, v) => u - v).find((q) => xm / q <= 6);
    let t = ''; for (let v = 0; v <= xm; v += step) t += `<path d="M${x(v)} ${Y0}v-5" stroke="var(--fg)"/><text class="d" x="${x(v)}" y="${Y0 + 16}" text-anchor="middle">${v}</text>`;
    for (let v = 0; v <= ym; v += step / 2) t += `<path d="M${X0} ${y(v)}h5" stroke="var(--fg)"/><text class="d" x="${X0 - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
    r.querySelector('.curve').innerHTML = `<rect x="${X0}" y="${Y0 - H}" width="${W}" height="${H}" fill="none" stroke="var(--fg)" stroke-width=".8"/>${t}
      <path d="${d}" fill="none" stroke="var(--acc)" stroke-width="1.8"/>${ok ? `<circle cx="${x(a)}" cy="${y(p)}" r="4.5" fill="var(--acc)"/>` : ''}
      <text x="${X0 + W}" y="${Y0 + 34}" text-anchor="end">m₁ (MeV/c²)</text><text x="${X0 - 40}" y="${Y0 - H - 8}">p* (MeV/c)</text>`;
    const E = (M * M + a * a - b * b) / (2 * M);
    r.querySelector('.out').innerHTML = ok ? `<b>p* = ${f(p, p < 100 ? 2 : 1)} MeV/c</b><span>E₁ = ${f(E)} MeV</span><span>E₂ = ${f(M - E)} MeV</span><span>Q = ${f(M - a - b, 2)} MeV</span>` : `<span class="no">No decay: m₁ + m₂ is larger than M.</span>`;
  }
}
if (globalThis.customElements && !customElements.get('two-body')) customElements.define('two-body', TwoBody);
export default { render({ el }) { el.append(document.createElement('two-body')); } };
