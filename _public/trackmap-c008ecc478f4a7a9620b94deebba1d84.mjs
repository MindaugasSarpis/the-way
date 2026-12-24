// The drawn map of the landing page. One list of buttons, one per track, for the mouse, the keyboard and a screen reader; the
// arrows are a picture behind it. Wide: the tracks at the places that scripts/trackmap.mjs computed, the chosen one opens at
// the upper right. Narrow: the same list one below the other, the arrows as lines at its left, the chosen one opens in place.
// The numbers are pixels for letters of 16 px; the drawing grows with the letters of the page (em() below).
const PANEL = 300, GAP = 36, LANE = 8, BAR = 72 // BAR: the fixed bar of the site, and a little air
// what the reader has chosen: MyST makes the element anew when the theme or the width changes
const chosen = { route: null, open: null }

const CSS = `
:host, .map { display: block; }
.map { color: var(--notes-fg); font: inherit; font-size: 1rem; line-height: 1.35; margin: 1.2rem 0 2rem; }
fieldset { border: 0; padding: 0; margin: 0 0 .5rem; display: flex; flex-wrap: wrap; gap: 0 1.6rem; }
legend { padding: 0; margin-bottom: .2rem; float: left; width: 100%; }
label { position: relative; display: flex; align-items: center; gap: .45rem; padding: .3rem .35rem; margin: 0 -.35rem; cursor: pointer; }
label::before { content: ''; flex: none; box-sizing: border-box; width: .8em; height: .8em; border: 1px solid var(--notes-dim); border-radius: 50%; }
label:has(:checked) { color: var(--notes-link); } label:has(:checked)::before { border: .26em solid var(--notes-link); }
label:hover::before { border-color: var(--notes-link); }
@media (max-width: 40rem) { fieldset { flex-direction: column; } }
input { position: absolute; inset: 0; opacity: 0; margin: 0; cursor: pointer; }
label:has(:focus-visible), button:focus-visible, a:focus-visible { outline: 2px solid var(--notes-link); outline-offset: 2px; }
.route { min-height: 1.5em; margin: 0 0 1.1rem; color: var(--notes-dim); }
a { color: var(--notes-link); text-decoration: none; } a:hover { text-decoration: underline; }
.go { display: inline-block; margin: .3rem 0; padding: .3rem 1rem; border: 1px solid var(--notes-link); border-radius: .3rem; } .go:hover { text-decoration: none; background: var(--notes-on); }
.plan { position: relative; }
svg { position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none; color: var(--notes-dim); }
svg path { fill: none; stroke: currentColor; stroke-width: 1.2; opacity: .75; } svg .head { fill: currentColor; stroke: none; }
svg .off path, svg path.off { opacity: .3; }
svg .lit, svg path.lit { color: var(--notes-link); } svg .lit path { stroke-width: 2; opacity: 1; }
ol, ul { list-style: none; margin: 0; padding: 0; }
button { box-sizing: border-box; font: inherit; text-align: left; color: inherit; background: none; border: 1px solid var(--notes-dim); border-radius: 0; padding: .3rem .6rem; cursor: pointer; display: flex; flex-direction: column; justify-content: center; }
button:hover { border-color: var(--notes-link); }
button b { font-weight: 600; font-size: .95rem; line-height: 1.2; } button small { font-size: .84rem; color: var(--notes-dim); }
button[aria-expanded=true] { border-color: var(--notes-link); box-shadow: inset 0 0 0 1px var(--notes-link); }
.on > button { background: var(--notes-on); border-color: var(--notes-link); } .on > button small { color: var(--notes-fg); }
.known > button b, .off > button b { font-weight: 400; } .off > button { border-style: dashed; border-color: color-mix(in srgb, var(--notes-dim) 72%, transparent); } .off > button b { color: var(--notes-dim); }
.panel h3 { font-size: 1.15rem; line-height: 1.3; margin: 0 0 .3rem; font-weight: 600; } .panel p { margin: 0 0 .3rem; color: var(--notes-dim); }
.panel ul { margin-top: .6rem; border-top: 1px solid var(--notes-hair); } .panel li { padding: .3rem .4rem; }
.panel li > a { display: grid; grid-template-columns: 2.5rem 1fr; color: var(--notes-fg); } .panel li > a b { color: var(--notes-link); }
.panel li > span { display: block; padding-left: 2.5rem; font-size: .88rem; color: var(--notes-dim); }
.panel li.on { background: var(--notes-on); } .panel li.off > a { color: var(--notes-dim); }
.hint, .note { color: var(--notes-dim); } .note { font-size: .9rem; margin: 1rem 0 0; max-width: 46rem; box-sizing: border-box; }
.wide button { position: absolute; } .wide .panel, .wide .hint { position: absolute; top: 0; right: 0; margin: 0; } .wide .note { position: absolute; left: 0; margin: 0; }
.narrow .plan { max-width: 40rem; } .narrow .hint { margin: 0 0 .7rem; } .narrow li.track { margin-bottom: .55rem; } .narrow button { width: 100%; min-height: 3.4rem; } .narrow .panel { padding: .6rem 0 .5rem .1rem; } .narrow .panel h3 { display: none; }
@media (forced-colors: active) { /* the system's colours: the choice shows in the thickness of lines */
  label:has(:checked) { outline: 3px solid Highlight; } .on > button { border-width: 3px; } .panel li.on { border-left: 4px solid Highlight; } svg .lit path { stroke-width: 3; } svg .off { opacity: .5; }
}
`

const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k != null)); return e }
const S = 'http://www.w3.org/2000/svg', svg = (tag, at, ...kids) => { const e = document.createElementNS(S, tag); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); e.append(...kids); return e }
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`

/** A smooth line down through the points, upright at each of them. */
export const down = (points) => points.reduce((d, [x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = points[i - 1], m = (b + y) / 2; return `${d}C${a} ${m} ${x} ${m} ${x} ${y}` }, '')

/** Narrow: one upright line for each track that others need, in the first free lane. Lane 0 is beside the list. */
export function lanes(order, arrows) {
  const at = new Map(order.map((t, i) => [t, i])), ends = []
  const list = order.map((from) => ({ from, to: arrows.filter((a) => a.from === from).map((a) => a.to) })).filter((s) => s.to.length)
    .map((s) => ({ ...s, first: at.get(s.from), last: Math.max(...s.to.map((t) => at.get(t))) }))
  for (const s of [...list].sort((a, b) => a.last - a.first - (b.last - b.first) || a.first - b.first)) {
    let k = 0; while ((ends[k] ?? []).some((o) => s.first < o.last && o.first < s.last)) k++
    (ends[k] ??= []).push(s); s.lane = k
  }
  return { list, count: ends.length }
}

/** What a route takes from a track: { state: on, known or off, text }. */
export function share(track, route) {
  const n = track.topics.filter((t) => route.on.includes(t.id)).length, k = track.topics.filter((t) => route.known.includes(t.id)).length, all = track.topics.length
  if (n) return { state: 'on', text: `${n} of ${plural(all, 'topic')}${k ? `, ${k} known` : ''}` }
  return k ? { state: 'known', text: k === all ? 'known before' : `${k} of ${all} known before` } : { state: 'off', text: 'not on this route' }
}

/** Does a route use the arrow: does one of its topics need a topic of the other track? */
export const uses = (route, from, to) => to.topics.some((t) => route.on.includes(t.id) && t.needs.some((n) => from.topics.some((f) => f.id === n)))

function draw(host, m) {
  const root = host.attachShadow ? host.shadowRoot ?? host.attachShadow({ mode: 'open' }) : host, name = new Map(m.tracks.map((t) => [t.id, t.name])), title = new Map(m.tracks.flatMap((t) => t.topics.map((x) => [x.id, x.title]))), names = (ids) => ids.map((t) => name.get(t)).join('; ')
  const url = (p) => `${m.base}/${p}`, uid = `map-${Math.random().toString(36).slice(2, 8)}`
  let route = m.routes.find((r) => r.id === chosen.route) ?? null, open = m.tracks.some((t) => t.id === chosen.open) ? chosen.open : null, wide = null, top = null
  const em = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1

  const items = m.tracks.map((t) => {
    const small = el('small'), button = el('button', { type: 'button' }, el('b', { textContent: t.name }), small), panel = el('div', { className: 'panel', id: `${uid}-${t.id}`, hidden: true })
    button.setAttribute('aria-expanded', 'false'); button.setAttribute('aria-controls', panel.id)
    const topics = t.topics.map((x) => {
      const word = el('span'), li = el('li', {}, el('a', { href: url(x.id.toLowerCase()) }, el('b', { textContent: x.id }), el('span', { textContent: x.title })), word)
      return { ...x, li, says: word }
    })
    panel.append(el('h3', { textContent: t.name }), el('p', { textContent: t.from.length ? `Needs topics of: ${names(t.from)}.` : 'Needs nothing from the other tracks.' }), el('p', { textContent: t.to.length ? `Needed by: ${names(t.to)}.` : 'No other track needs it.' }), el('ul', {}, ...topics.map((x) => x.li)))
    button.onclick = () => {
      const at = button.getBoundingClientRect().top; open = open === t.id ? null : t.id; show(true)
      if (!wide) scrollBy({ top: button.getBoundingClientRect().top - at, behavior: 'instant' }) // a list that closed above moved the button
    }
    const li = el('li', { className: 'track' }, button, panel)
    return { ...t, li, button, small, panel, topics }
  })
  const picture = svg('svg', { 'aria-hidden': 'true' }), list = el('ol', {}, ...items.map((t) => t.li)), hint = el('p', { className: 'hint', textContent: 'Choose a track to see its topics and what each of them needs.' })
  const note = el('p', { className: 'note', textContent: 'An arrow leads from a track to one that builds on it. Dependencies that follow from other arrows are left out, and so are most that concern a single topic; a route shows those that it uses. The list of a track names them all.' })
  const plan = el('div', { className: 'plan' }, picture, hint, list, note), line = el('p', { className: 'route' }); line.setAttribute('role', 'status')
  const choice = el('fieldset', {}, el('legend', { textContent: 'Show a route on the map:' }), ...[{ id: '', name: 'None' }, ...m.routes].map((r) => {
    const input = el('input', { type: 'radio', name: uid, value: r.id, checked: r.id === (route?.id ?? '') }); input.onchange = () => { route = m.routes.find((x) => x.id === r.id) ?? null; show() }
    return el('label', {}, input, r.name)
  }))
  const box = el('div', { className: 'map' }, choice, line, plan)
  root.append(el('style', { textContent: CSS }), box)

  const lit = (a) => (route ? uses(route, a.f, a.t) : open === a.from || open === a.to)
  function arrowsNow(f) {
    const by = new Map(items.map((t) => [t.id, t])), list = m.arrows.map((a) => ({ ...a, f: by.get(a.from), t: by.get(a.to) })).filter((a) => !a.only || (route && uses(route, a.f, a.t))), cls = (a) => (lit(a) ? 'lit' : route ? 'off' : '')
    const head = (x, y, turn) => svg('path', { class: 'head', d: turn ? `M${x} ${y}l-7.5 -3.8v7.6z` : `M${x} ${y}l-3.8 -8h7.6z` }), shapes = []
    if (wide) for (const a of list) { const p = a.points.map(([x, y]) => [x * f, y * f]), [x, y] = p.at(-1); shapes.push([cls(a), svg('g', { class: cls(a), 'data-arrow': `${a.from}>${a.to}` }, svg('path', { d: down([...p.slice(0, -1), [x, y - 6]]) }), head(x, y - 1))]) }
    else {
      const l = lanes(m.tracks.map((t) => t.id), m.arrows.filter((a) => !a.only || list.some((x) => x.from === a.from && x.to === a.to))), left = lane(), mid = (t, k) => t.li.offsetTop + k * t.button.offsetHeight
      for (const s of l.list) for (const a of list.filter((x) => x.from === s.from)) {
        const x = left - 10 - s.lane * LANE, y0 = mid(by.get(a.from), .72), y1 = mid(by.get(a.to), .3), r = 4
        shapes.push([cls(a), svg('g', { class: cls(a), 'data-arrow': `${a.from}>${a.to}` }, svg('path', { d: `M${left} ${y0}H${x + r}Q${x} ${y0} ${x} ${y0 + r}V${y1 - r}Q${x} ${y1} ${x + r} ${y1}H${left - 7}` }), head(left - 1, y1, true))])
      }
    }
    picture.replaceChildren(...shapes.sort((a, b) => (a[0] === 'lit') - (b[0] === 'lit')).map((s) => s[1])) // lit ones on top
  }
  const lane = () => lanes(m.tracks.map((t) => t.id), m.arrows).count * LANE + 10 // the room at the left of the list, for all arrows
  function show(fresh) {
    Object.assign(chosen, { route: route?.id ?? null, open })
    for (const t of items) {
      t.share = route ? share(t, route) : null; t.li.className = `track ${t.share?.state ?? ''}`; t.small.textContent = t.share?.text ?? plural(t.topics.length, 'topic')
      t.button.setAttribute('aria-expanded', String(open === t.id)); t.panel.hidden = open !== t.id
      for (const x of t.topics) {
        const s = !route ? '' : route.on.includes(x.id) ? 'on' : route.known.includes(x.id) ? 'known' : 'off'
        x.li.className = s; x.says.replaceChildren([x.word, { on: 'on the route', known: 'known before', off: 'not on this route' }[s], x.needs.length ? 'needs ' : null].filter(Boolean).join(' · '), ...x.needs.flatMap((n, i) => [i ? ', ' : '', el('a', { href: url(n.toLowerCase()), textContent: n, title: title.get(n) })]))
      }
    }
    line.replaceChildren(...(route ? [route.after ? `${route.size}, after the route ${route.after}. ` : `${route.size}. `, el('a', { className: 'go', href: url(route.page), textContent: route.after ? 'Its topics, step by step' : `The route ${route.name}, step by step` })] : []))
    place(fresh); hint.hidden = !!open && wide
  }
  function place(fresh) {
    const w = box.clientWidth, f = em(), H = m.height * f; if (!w) return
    wide = w >= (m.width + GAP + PANEL) * f; box.classList.toggle('wide', wide); box.classList.toggle('narrow', !wide)
    const right = w - (m.width + GAP) * f
    for (const t of items) { t.button.style.cssText = wide ? `left:${t.x * f}px;top:${t.y * f}px;width:${t.w * f}px;height:${t.h * f}px` : ''; t.panel.style.width = wide ? `${right}px` : '' }
    hint.style.width = wide ? `${right}px` : ''; list.style.paddingLeft = wide ? '' : `${lane()}px`
    note.style.cssText = wide ? `top:${H + 14 * f}px;width:${m.width * f}px` : ''
    const t = items.find((x) => x.id === open), below = wide ? H + 14 * f + note.offsetHeight : 0 // the drawing and its note
    if (t && wide) { // always at the same place, the upper right; lower only if that is above the window
      if (fresh || top == null) top = Math.max(0, BAR - plan.getBoundingClientRect().top)
      t.panel.style.top = `${top}px`; plan.style.height = `${Math.max(below, top + t.panel.offsetHeight)}px`
    } else { plan.style.height = wide ? `${below}px` : ''; if (t) t.panel.style.top = '' }
    arrowsNow(f)
  }
  const seen = new ResizeObserver(() => place()); seen.observe(box); show()
  document.fonts?.ready.then(place)
  return () => seen.disconnect()
}

export default { render: ({ model, el: host }) => draw(host, model.get('map')) }
