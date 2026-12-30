// What the objects share: a few materials of real surfaces, and a soft dot for glowing points.
import * as THREE from 'three'
export const metal = (color, roughness = 0.3, extra = {}) => new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness, ...extra })
export const paint = (color, roughness = 0.55, extra = {}) => new THREE.MeshPhysicalMaterial({ color, metalness: 0, roughness, clearcoat: 0.3, clearcoatRoughness: 0.4, ...extra })
/**
 * How wide a point or a line of light is drawn. Its core is a gaussian whose width (sigma) is set in pixels of the
 * drawing buffer, never below 0.7 of them: narrower than that, a point's brightness depends on where it falls between
 * pixels, and it twinkles as the camera moves. A core of 0.7 CSS pixels at every pixel ratio (as it was) makes a screen of
 * ratio 2 draw each star 1.4 of its own pixels wide, with no more detail than a screen of ratio 1 shows. So the
 * core is 0.45 CSS pixels wherever that is at least 0.7 buffer pixels (a pixel ratio of 1.56 and above) and 0.7 buffer
 * pixels below that. fine(dpr) is the factor that replaces dpr in every size that is a spread of light: 1 up to a ratio of
 * 1.56, then 0.643 dpr. Sizes that are distances on the page (the cap on a grain's light, a topic's disc) keep dpr, so
 * the light of every point is what it was and only its spread is narrower.
 */
export const CORE = 0.7, CORE_CSS = 0.45
export const FINE_GLSL = /* glsl */ `float fine(float dpr) { return max(1.0, ${(CORE_CSS / CORE).toFixed(4)} * dpr); }`
/** The same in JavaScript, for sizes set outside a shader. */
export const fine = (dpr) => Math.max(1, (CORE_CSS / CORE) * dpr)
let dot = null
/** A round soft sprite for points that glow. */
export function dotTexture() {
  if (dot) return dot
  const c = document.createElement('canvas'); c.width = c.height = 64
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.75)'); r.addColorStop(0.6, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); dot = new THREE.CanvasTexture(c); dot.colorSpace = THREE.SRGBColorSpace; return dot
}
/** Points that glow: additive, round, sized in world units. */
export const glowPoints = (geometry, size, opts = {}) => new THREE.Points(geometry, new THREE.PointsMaterial({ size, map: dotTexture(), vertexColors: !!geometry.attributes.color, color: opts.color ?? 0xffffff, transparent: true, opacity: opts.opacity ?? 1, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }))
/** A thin glowing line through points. */
export function glowLine(points, color, opacity = 0.9) {
  const g = new THREE.BufferGeometry().setFromPoints(points)
  return new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }))
}
/** A tube along a curve, for edges that must read at a distance. */
export function tube(points, radius, material, segments = 64) {
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), segments, radius, 8, false), material)
}
export const emissive = (color, intensity = 2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), toneMapped: false })
/** A word or a symbol in the world, always facing the camera: a sprite drawn from a canvas. height: in world units. */
export function label(text, { height = 0.5, color = '#dfe6f0', font = "'Latin Modern Roman', 'Times New Roman', serif", italic = false, opacity = 0.95 } = {}) {
  const px = 96, c = document.createElement('canvas'), g = c.getContext('2d'), f = `${italic ? 'italic ' : ''}${px}px ${font}`
  // the bar of an antiparticle (U+0304 after its letter) is drawn here: the fonts place the combining mark badly or leave it out
  const bars = []; let plain = ''
  for (const ch of text) { if (ch === '\u0304') bars.push(plain.length); else plain += ch }
  text = plain
  g.font = f; const w = Math.ceil(g.measureText(text).width) + px * 0.4
  c.width = w; c.height = Math.ceil(px * 1.35); g.font = f; g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(text, px * 0.2, c.height / 2)
  for (const i of bars) {
    const last = [...text.slice(0, i)].at(-1) ?? '', x0 = px * 0.2 + g.measureText(text.slice(0, i - last.length)).width, m = g.measureText(last)
    const y = c.height / 2 - m.actualBoundingBoxAscent - px * 0.09, lean = italic ? px * 0.12 : 0
    g.fillRect(x0 + lean + m.width * 0.08, y, m.width * 0.84, px * 0.055)
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity, depthWrite: false, fog: true }))
  s.scale.set(height * c.width / c.height, height, 1); return s
}
