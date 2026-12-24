// What the objects share: a few materials of real surfaces, and a soft dot for glowing points.
import * as THREE from 'three'
export const metal = (color, roughness = 0.3, extra = {}) => new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness, ...extra })
export const paint = (color, roughness = 0.55, extra = {}) => new THREE.MeshPhysicalMaterial({ color, metalness: 0, roughness, clearcoat: 0.3, clearcoatRoughness: 0.4, ...extra })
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
  g.font = f; const w = Math.ceil(g.measureText(text).width) + px * 0.4
  c.width = w; c.height = Math.ceil(px * 1.35); g.font = f; g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(text, px * 0.2, c.height / 2)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity, depthWrite: false, fog: true }))
  s.scale.set(height * c.width / c.height, height, 1); return s
}
