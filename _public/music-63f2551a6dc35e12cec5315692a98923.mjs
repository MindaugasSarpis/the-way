// The music of the front page: one button. It tries to play when the page opens; where the browser forbids that, the button says "Play music".
// The piece plays once; the button plays it again. The choice stays on this computer: after "Stop music" nothing plays by itself again, and the file is not even asked for.
const KEY = 'the-way:music', VOLUME = 0.6
// a moment of silence: whether sound may start without a click is asked with this, not with the file itself
const SILENCE = `data:audio/wav;base64,${btoa(String.fromCharCode(82, 73, 70, 70, 116, 0, 0, 0, 87, 65, 86, 69, 102, 109, 116, 32, 16, 0, 0, 0, 1, 0, 1, 0, 64, 31, 0, 0, 64, 31, 0, 0, 1, 0, 8, 0, 100, 97, 116, 97, 80, 0, 0, 0, ...Array(80).fill(128)))}`
const kept = { get: () => { try { return localStorage.getItem(KEY) } catch { return null } }, set: (v) => { try { localStorage.setItem(KEY, v) } catch { /* no storage: the choice holds for this visit */ } } }
// MyST makes the element anew when the theme or the width changes: the player outlives it
const player = { audio: null, on: false, tried: false, choice: null, leaving: 0, tell: new Set() }

const say = (on, problem = '') => { player.on = on; player.tell.forEach((f) => f(problem)); if (player.audio) document.dispatchEvent(new CustomEvent('the-way:music', { detail: { audio: player.audio, on } })) }
async function mayPlay() {
  if (navigator.userActivation?.hasBeenActive) return true
  if (navigator.getAutoplayPolicy) return navigator.getAutoplayPolicy('mediaelement') === 'allowed'
  try { const a = new Audio(SILENCE); await a.play(); a.pause(); return true } catch { return false }
}
function make(src) {
  const a = new Audio(); a.preload = 'none'; a.src = src; a.volume = VOLUME
  // the browser tells of a pause a moment later: by then a second press may have started the music again
  a.addEventListener('ended', () => say(false)); a.addEventListener('pause', () => { if (player.audio === a && player.on && a.paused && !a.ended) say(false) }); return a
}
async function play(src, asked) {
  // a browser that cannot play the .m4a gets the .mp3 of the same name
  for (const file of player.audio ? [null] : [src, src.replace(/\.m4a$/, '.mp3')]) {
    if (file) player.audio = make(file)
    say(true)
    try { return await player.audio.play() } catch (e) { if (e.name === 'AbortError' || !player.on) return; if (e.name === 'NotAllowedError') return say(false); player.audio = null }
  }
  say(false, asked ? 'The music could not be loaded.' : '')
}
function stop() { player.on = false; if (player.audio) { player.audio.pause(); player.audio.currentTime = 0 } say(false) }

const CSS = `:host { display: block; } p { margin: 0; font: inherit; font-size: 1rem; line-height: 1.4; color: var(--notes-dim, inherit); }
button { box-sizing: border-box; display: inline-flex; align-items: center; gap: .55em; min-height: 2.75rem; padding: .3rem .9rem .3rem .75rem; font: inherit; color: var(--notes-fg, inherit); background: none; border: 1px solid var(--notes-dim, currentColor); border-radius: 0; cursor: pointer; }
button:hover { border-color: var(--notes-link, currentColor); color: var(--notes-link, inherit); } button:focus-visible { outline: 2px solid var(--notes-link, currentColor); outline-offset: 2px; }
svg { width: .8em; height: .8em; fill: currentColor; } span:empty { display: none; } span { margin-left: .8em; }`
const SHAPE = { play: 'M1 0 L10 5 L1 10 Z', stop: 'M1 1 H9 V9 H1 Z' }

/** Puts the button into el; the returned function takes it away. Each start and stop is told to the page: document gets "the-way:music" with { audio, on }. */
export function mountMusic(el, { src }) {
  const root = el.shadowRoot ?? el.attachShadow({ mode: 'open' }), style = Object.assign(document.createElement('style'), { textContent: CSS }), p = document.createElement('p')
  p.innerHTML = '<button type="button" part="button"><svg viewBox="0 0 10 10" aria-hidden="true"><path/></svg><b style="font-weight:inherit"></b></button><span role="status"></span>'
  const button = p.querySelector('button'), show = (problem = '') => { p.querySelector('path').setAttribute('d', SHAPE[player.on ? 'stop' : 'play']); p.querySelector('b').textContent = player.on ? 'Stop music' : 'Play music'; p.querySelector('span').textContent = problem }
  root.replaceChildren(style, p); player.tell.add(show); show(); clearTimeout(player.leaving)
  button.addEventListener('click', () => { player.choice = player.on ? 'stop' : 'play'; kept.set(player.choice); if (player.on) stop(); else play(src, true) })
  if (!player.tried) { player.tried = true; if ((player.choice ?? kept.get()) !== 'stop') mayPlay().then((ok) => { if (ok && player.choice !== 'stop' && !player.on) play(src, false) }) }
  // gone for good, and not only drawn anew: the reader went to another page
  return () => { player.tell.delete(show); if (!player.tell.size) player.leaving = setTimeout(() => { if (player.tell.size) return; stop(); player.tried = false }, 600) }
}
export default { render: ({ model, el }) => mountMusic(el, { src: model.get('src') }) }
