// The end of the road: the LHCb detector of Run 3 as a simplified picture, about 20 m along the beam, and a collision drawn in it.
// Positions and sizes in metres, rounded from the public descriptions of the detector (JINST 3 (2008) S08005 and the
// Upgrade I paper, JINST 19 (2024) P05065): vertex locator, RICH1, upstream tracker, the dipole magnet (about 4 Tm),
// the three SciFi stations, RICH2, the calorimeters and the muon stations with their iron filters.
// The collision is drawn, not data: charged particles with pseudorapidity 2 to 5, bent in the field, and one decay
// B⁺ → J/ψ K⁺ with J/ψ → μ⁺μ⁻: the two muons (amber) go through the muon stations, the kaon (rose) stops in the
// hadron calorimeter. The light in the calorimeter cells is the energy the particles leave there, in cells of the ECAL's
// and HCAL's sizes (40, 61 and 121 mm; 131 and 263 mm, S08005 section 6.2; their regions' bounds rounded); the light
// in the muon stations is the pad each muon crosses. All of it is drawn as light (glow.js): lines and grains, no solids.
// Event n starts at n × 6.5 s of the scene's clock, so a picture at a given time is always the same.
import * as THREE from 'three'
import { streamCloud, WIDEN_SLOW } from './cloud.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { glowPoints } from './common.js'
import { lightLine, lineMaterial, lightGrains, PER_SEGMENT } from './glow.js'

// [name, z from, z to, half-width x, half-height y]
const STATIONS = [
  ['velo', -0.3, 0.75, 0.12, 0.12], ['rich1', 0.99, 2.2, 0.75, 0.62], ['ut', 2.3, 2.7, 0.85, 0.7],
  ['t1', 7.75, 7.95, 3.0, 2.4], ['t2', 8.45, 8.65, 3.1, 2.5], ['t3', 9.15, 9.35, 3.2, 2.55],
  ['rich2', 9.5, 11.8, 2.4, 2.0], ['ecal', 12.3, 13.0, 3.9, 3.15], ['hcal', 13.3, 15.0, 4.2, 3.5],
  ['m2', 15.2, 15.4, 4.0, 3.4], ['m3', 16.4, 16.6, 4.4, 3.7], ['m4', 17.6, 17.8, 4.8, 4.0], ['m5', 18.8, 19.0, 5.2, 4.3],
]
const FILTERS = [[15.6, 16.2, 4.2, 3.6], [16.8, 17.4, 4.6, 3.9], [18.0, 18.6, 5.0, 4.2]] // iron between the muon stations
// The magnet. Its two coils follow LHCb's open detector geometry (DD4hep, read for their sizes only): conical saddles of
// aluminium, one above and one below the beam. Each runs along the two sides of the opening (the legs, 0.4 m wide and
// 1.46 m tall, spreading and rising downstream) and crosses over the beam at both ends (the heads, about 1 m square),
// outside the iron. Metres, LHCb's frame; the upper coil, the lower one is its mirror.
export const COIL = {
  up: { z: 3.25, y: 1.59 }, down: { z: 6.89, y: 2.52 }, // the heads: their middle lines
  leg: [[2.2, 0.8, 4.05], [3.17, 1.08, 6.15]], // the middle line of a leg: x, y at two z
  round: [1.2, 0.6], // radius of the upstream and the downstream corner, seen from above
  rise: [[0.5, 2.3], [1.0, 0.7]], // where the height changes: upstream from 0.5 m out along the head over 2.3 m; downstream from 1 m before the corner to 0.7 m after it
  head: 0.49, legThin: 0.2, legTall: 0.73, // half sizes
}
// The yoke, drawn simplified: a window frame as long as the legs, with a pole above and below the beam between them;
// the opening and the poles widen downstream with the coils. Outer size approximate. Each part is a box whose x and y
// bounds change linearly from z0 to z1: [x0, x1, y0, y1] at z0 and at z1.
const Z0 = 3.95, Z1 = 6.0, W = 5.2, H = 4.0
export const YOKE = [
  { name: 'top', a: [-W, W, 2.1, H], b: [-W, W, 2.38, H] },
  { name: 'pole', a: [-1.45, 1.45, 1.15, 2.1], b: [-2.6, 2.6, 1.6, 2.38] },
  { name: 'side', a: [2.5, W, -2.1, 2.1], b: [3.62, W, -2.38, 2.38] },
].flatMap((p) => {
  const flip = (r, sx, sy) => { const [x0, x1] = sx > 0 ? [r[0], r[1]] : [-r[1], -r[0]], [y0, y1] = sy > 0 ? [r[2], r[3]] : [-r[3], -r[2]]; return [x0, x1, y0, y1] }
  return p.name === 'side' ? [1, -1].map((sx) => ({ name: `side${sx > 0 ? '+' : '-'}`, z0: Z0, z1: Z1, a: flip(p.a, sx, 1), b: flip(p.b, sx, 1) }))
    : [1, -1].map((sy) => ({ name: `${p.name}${sy > 0 ? '+' : '-'}`, z0: Z0, z1: Z1, a: flip(p.a, 1, sy), b: flip(p.b, 1, sy) }))
})
/** Whether a point lies inside a part of the yoke, by more than the margin. */
export function inYoke([x, y, z], margin = 0) {
  return YOKE.find((p) => {
    if (z < p.z0 + margin || z > p.z1 - margin) return false
    const k = (z - p.z0) / (p.z1 - p.z0), r = p.a.map((v, i) => v + (p.b[i] - v) * k)
    return x > r[0] + margin && x < r[1] - margin && y > r[2] + margin && y < r[3] - margin
  })?.name ?? null
}
/**
 * The coil as rings of four corners along its closed middle line, every `step` metres. Seen from above the line is a
 * trapezium with rounded corners (heads across, legs along the opening); its height follows the heads and the legs and
 * changes smoothly in the corners. The frame of each ring is tied to the vertical (b: up, n: across), so it cannot turn
 * over along the line.
 */
export function coilRings(sy = 1, step = 0.03) {
  const C = COIL, [[lx0, ly0, lz0], [lx1, ly1, lz1]] = C.leg, sl = (lx1 - lx0) / (lz1 - lz0), legX = (z) => lx0 + (z - lz0) * sl, legY = (z) => ly0 + (z - lz0) * (ly1 - ly0) / (lz1 - lz0)
  const d = new THREE.Vector2(sl, 1).normalize() // along the leg, in (x, z)
  // the right half, from the middle of the upstream head to the middle of the downstream head, as (x, z) pieces
  const P1 = new THREE.Vector2(legX(C.up.z), C.up.z), P2 = new THREE.Vector2(legX(C.down.z), C.down.z)
  const fillet = (P, d1, d2, R) => {
    const th = Math.acos(THREE.MathUtils.clamp(d1.dot(d2), -1, 1)), T = R * Math.tan(th / 2), s0 = P.clone().addScaledVector(d1, -T)
    const left = d1.x * d2.y - d1.y * d2.x > 0 ? 1 : -1, n1 = new THREE.Vector2(-d1.y, d1.x).multiplyScalar(left), c = s0.clone().addScaledVector(n1, R)
    return { s0, s1: P.clone().addScaledVector(d2, T), len: R * th, at: (u) => { const r = s0.clone().sub(c); return r.rotateAround(new THREE.Vector2(), left * th * u).add(c) } }
  }
  const ex = new THREE.Vector2(1, 0), f1 = fillet(P1, ex, d, C.round[0]), f2 = fillet(P2, d, ex.clone().negate(), C.round[1])
  const smooth = (u) => u * u * (3 - 2 * u), soft = (u) => (1 - Math.cos(Math.PI * THREE.MathUtils.clamp(u, 0, 1))) / 2
  // (x, z) along the right half, with the share of leg in the thickness across (it changes in the corners)
  const pieces = [
    { len: f1.s0.x, at: (u) => new THREE.Vector2(f1.s0.x * u, C.up.z), legness: () => 0 },
    { len: f1.len, at: f1.at, legness: (u) => smooth(u) },
    { len: f1.s1.distanceTo(f2.s0), at: (u) => f1.s1.clone().lerp(f2.s0, u), legness: () => 1 },
    // the downstream corner is tight: it keeps the leg's thickness across, and the head's comes in the first 0.6 m after it
    { len: f2.len, at: f2.at, legness: () => 1 },
    { len: f2.s1.x, at: (u) => new THREE.Vector2(f2.s1.x * (1 - u), C.down.z), legness: (u) => 1 - smooth(Math.min(1, (u * f2.s1.x) / 0.6)) },
  ]
  const xz = []; let s = 0, f2s = 0
  pieces.forEach((p, k) => { const m = Math.max(2, Math.ceil(p.len / step)); if (k === 3) f2s = s; for (let i = xz.length ? 1 : 0; i <= m; i++) { if (i) s += p.len / m; xz.push({ q: p.at(i / m), s, l: p.legness(i / m) }) } })
  // the height and the height of the section change smoothly over long stretches, so the coil never bends tighter
  // up or down than about a metre
  const [[ua, ul], [da, db]] = C.rise, d0 = f2s - da, d1 = f2s + f2.len + db
  const half = xz.map(({ q, s, l }) => {
    const toLeg = s < d0 ? soft((s - ua) / ul) : 1 - soft((s - d0) / (d1 - d0)), headY = s < d0 ? C.up.y : C.down.y
    return { x: q.x, z: q.y, y: headY + (legY(q.y) - headY) * toLeg, n: C.head + (C.legThin - C.head) * l, b: C.head + (C.legTall - C.head) * toLeg }
  })
  const loop = [...half, ...half.slice(1, -1).reverse().map((h) => ({ ...h, x: -h.x }))]
  const pts = loop.map((h) => new THREE.Vector3(h.x, h.y * sy, h.z)), N = loop.length, up = new THREE.Vector3(0, 1, 0)
  return loop.map((h, i) => {
    const t = pts[(i + 1) % N].clone().sub(pts[(i - 1 + N) % N]).normalize()
    const b = up.clone().addScaledVector(t, -up.dot(t)).normalize(), n = new THREE.Vector3().crossVectors(t, b)
    return { p: pts[i], t, n, b, hn: h.n, hb: h.b, corners: [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, c]) => pts[i].clone().addScaledVector(n, a * h.n).addScaledVector(b, c * h.b)) }
  })
}
const HITS = [2.5, 7.85, 8.55, 9.25] // the tracking planes where every long track leaves a hit: UT and the three SciFi stations
const MUON = [15.3, 16.5, 17.7, 18.9]
const EVENT = 6.5 // seconds per drawn collision

/** Points along a track: straight, kicked sideways in the field (its integral about 4 Tm), straight again. */
export function trackPath(dir, p, q, end, step = 0.2) {
  const pts = []; let x = 0, y = 0, z = 0, px = dir[0] * p, py = dir[1] * p, pz = dir[2] * p
  while (z <= end && Math.abs(x) < 6 && Math.abs(y) < 5) {
    pts.push(new THREE.Vector3(x, y, z))
    const B = z > 2.6 && z < 7.8 ? Math.sin(Math.PI * (z - 2.6) / 5.2) : 0 // tesla, peak 1.2 T
    px += 0.3 * 1.2 * B * q * step // GeV/c gained per step in the field
    x += (px / pz) * step; y += (py / pz) * step; z += step
    if (Math.hypot(px, pz) < 0.4) break
  }
  return pts
}
/** Where a track crosses the plane z, or null when it stopped before. */
// The drawn decay B⁺ → J/ψ K⁺, J/ψ → μ⁺μ⁻, made as a decay: a B with η 3.2 to 3.8 and pT 3 to 6 GeV/c (so about
// 70 to 130 GeV/c), its two daughters back to back in its rest frame, the J/ψ's two muons back to back in the J/ψ's, each
// pair turned at random and boosted. So the muons give the J/ψ mass and all three the B mass. A draw is kept when all three are inside
// the acceptance (η 2 to 5), the muons reach the muon stations (p above 6 GeV/c) and the kaon the calorimeters; rnd is the event's seeded generator.
// Masses in GeV (PDG 2024). Returns [μ⁺, μ⁻, K⁺], each { q, m, p, dir, four: [E, px, py, pz] }.
export const MASS = { B: 5.27941, Jpsi: 3.0969, K: 0.493677, mu: 0.1056584 }
const kallen = (M, a, b) => Math.sqrt((M * M - (a + b) ** 2) * (M * M - (a - b) ** 2)) / (2 * M)
function boost([E, px, py, pz], [bx, by, bz]) { // the four-vector seen from a frame moving with velocity -b, i.e. a parent moving with b
  const b2 = bx * bx + by * by + bz * bz; if (b2 < 1e-15) return [E, px, py, pz]
  const g = 1 / Math.sqrt(1 - b2), bp = bx * px + by * py + bz * pz, k = ((g - 1) * bp) / b2 + g * E
  return [g * (E + bp), px + k * bx, py + k * by, pz + k * bz]
}
function twoBody(parent, M, m1, m2, rnd) { // parent's four-vector; the daughters isotropic in its rest frame
  const p = kallen(M, m1, m2), c = 2 * rnd() - 1, s = Math.sqrt(1 - c * c), f = 2 * Math.PI * rnd(), d = [s * Math.cos(f), s * Math.sin(f), c]
  const b = [parent[1] / parent[0], parent[2] / parent[0], parent[3] / parent[0]]
  return [boost([Math.hypot(p, m1), p * d[0], p * d[1], p * d[2]], b), boost([Math.hypot(p, m2), -p * d[0], -p * d[1], -p * d[2]], b)]
}
export function signalDecay(rnd) {
  let out = null
  for (let tries = 0; tries < 60; tries++) {
    const eta = 3.2 + 0.6 * rnd(), pt = 3 + 3 * rnd(), phi = 2 * Math.PI * rnd(), pz = pt * Math.sinh(eta)
    const B = [Math.hypot(pt * Math.cosh(eta), MASS.B), pt * Math.cos(phi), pt * Math.sin(phi), pz]
    const [J, K] = twoBody(B, MASS.B, MASS.Jpsi, MASS.K, rnd), [m1, m2] = twoBody(J, MASS.Jpsi, MASS.mu, MASS.mu, rnd)
    out = [[1, MASS.mu, m1], [-1, MASS.mu, m2], [1, MASS.K, K]].map(([q, m, four]) => { const p = Math.hypot(four[1], four[2], four[3]); return { q, m, p, four, dir: [four[1] / p, four[2] / p, four[3] / p] } })
    const reach = (t, z) => { const pts = trackPath(t.dir, t.p, t.q, z + 0.3, 0.25); return pts[pts.length - 1].z >= z }
    const seen = out.every((t) => { const eta = Math.atanh(t.dir[2]); return eta > 2 && eta < 5 }) // inside LHCb's acceptance
    if (seen && out[0].p > 6 && out[1].p > 6 && reach(out[0], 18.9) && reach(out[1], 18.9) && reach(out[2], 12.3)) break
  }
  return out
}
function at(pts, z) {
  for (let i = 1; i < pts.length; i++) if (pts[i].z >= z) { const a = pts[i - 1], b = pts[i], k = (z - a.z) / (b.z - a.z || 1); return a.clone().lerp(b, k) }
  return null
}

function box(z0, z1, hx, hy) { const g = new THREE.BoxGeometry(hx * 2, hy * 2, z1 - z0); g.translate(0, 0, (z0 + z1) / 2); return g }
function rbox(z0, z1, hx, hy, r = 0.08) { const g = new RoundedBoxGeometry(hx * 2, hy * 2, z1 - z0, 3, r); g.translate(0, 0, (z0 + z1) / 2); return g }
/** A saddle coil as a mesh: the rings joined into four strips, one a side, so its edges stay sharp. */
export function saddle(sy) {
  const rings = coilRings(sy), n = rings.length, pos = [], idx = []
  for (let side = 0; side < 4; side++) {
    const base = pos.length / 3
    for (let i = 0; i <= n; i++) for (const k of [side, (side + 1) % 4]) pos.push(...rings[i % n].corners[k].toArray())
    for (let i = 0; i < n; i++) { const a = base + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) } // the same turning for both coils: their frames are not mirrored
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g
}
/** A six-faced block between four corners at z0 and four at z1, [x, y] each, in the same turning order. */
function block(z0, c0, z1, c1) {
  const v = [...c0.map(([x, y]) => [x, y, z0]), ...c1.map(([x, y]) => [x, y, z1])], pos = []
  for (const f of [[0, 1, 2, 3], [7, 6, 5, 4], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]]) for (const k of [0, 1, 2, 0, 2, 3]) pos.push(...v[f[k]])
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g
}
/** A faint grid of modules for the calorimeter faces. */
function gridTexture(n) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')
  g.fillStyle = '#3a4250'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(160,180,210,0.35)'; g.lineWidth = 1.5
  for (let i = 0; i <= n; i++) { const v = (i / n) * 256; g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 256); g.moveTo(0, v); g.lineTo(256, v); g.stroke() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t
}

/** The detector drawn as solids: the look before the baked cloud, and the fallback when the cloud cannot load. */
function solids(det) {
  const face = new THREE.MeshBasicMaterial({ color: 0x3d6fd6, transparent: true, opacity: 0.06, depthWrite: false })
  const edge = new THREE.LineBasicMaterial({ color: 0x7aa6ff, transparent: true, opacity: 0.6 })
  const filter = new THREE.MeshPhysicalMaterial({ color: 0x353b43, metalness: 0.4, roughness: 0.55, envMapIntensity: 0.5, transparent: true, opacity: 0.7, depthWrite: false })
  const calo = (n) => new THREE.MeshPhysicalMaterial({ map: gridTexture(n), metalness: 0.2, roughness: 0.6, transparent: true, opacity: 0.62, depthWrite: false, envMapIntensity: 0.5 })
  for (const [name, z0, z1, hx, hy] of STATIONS) {
    if (name === 'ecal' || name === 'hcal') { det.add(new THREE.Mesh(rbox(z0, z1, hx, hy, 0.05), calo(name === 'ecal' ? 16 : 8))); continue }
    const g = box(z0, z1, hx, hy)
    det.add(new THREE.Mesh(g, face), new THREE.LineSegments(new THREE.EdgesGeometry(g), edge))
  }
  for (const [z0, z1, hx, hy] of FILTERS) det.add(new THREE.Mesh(rbox(z0, z1, hx, hy, 0.05), filter))
  // the magnet: the yoke, dark matt iron; the quarter above the beam on the viewer's side (+x) is clear glass with its
  // edges drawn, so the tracks show and the frame still reads closed. The coils: bright, slightly warm aluminium
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xb4c8dc, metalness: 0, roughness: 0.15, transparent: true, opacity: 0.07, depthWrite: false, envMapIntensity: 0.5 })
  const glassEdge = new THREE.LineBasicMaterial({ color: 0xc4d4e6, transparent: true, opacity: 0.6 })
  const ironEdge = new THREE.LineBasicMaterial({ color: 0x6d7886, transparent: true, opacity: 0.22 })
  const yokeIron = new THREE.MeshPhysicalMaterial({ color: 0x24282e, metalness: 0.25, roughness: 0.85, envMapIntensity: 0.22 })
  const coilAlu = new THREE.MeshPhysicalMaterial({ color: 0xa49a88, metalness: 0.5, roughness: 0.5, envMapIntensity: 0.45 })
  for (const p of YOKE) {
    // the glass quarter: the top and the pole above the beam, the side's upper half, all on the +x side
    const parts = p.name === 'side+' ? [[p.a[0], p.a[1], p.a[2], 0, p.b[0], p.b[1], p.b[2], 0, false], [p.a[0], p.a[1], 0, p.a[3], p.b[0], p.b[1], 0, p.b[3], true]]
      : p.name.endsWith('+') && p.name !== 'side+' ? [[p.a[0], 0, p.a[2], p.a[3], p.b[0], 0, p.b[2], p.b[3], false], [0, p.a[1], p.a[2], p.a[3], 0, p.b[1], p.b[2], p.b[3], true]]
      : [[...p.a, ...p.b, false]]
    for (const [ax0, ax1, ay0, ay1, bx0, bx1, by0, by1, clear] of parts) {
      const g = block(p.z0, [[ax0, ay0], [ax1, ay0], [ax1, ay1], [ax0, ay1]], p.z1, [[bx0, by0], [bx1, by0], [bx1, by1], [bx0, by1]])
      det.add(new THREE.Mesh(g, clear ? glass : yokeIron), new THREE.LineSegments(new THREE.EdgesGeometry(g, 20), clear ? glassEdge : ironEdge))
    }
  }
  det.add(new THREE.Mesh(saddle(1), coilAlu), new THREE.Mesh(saddle(-1), coilAlu))
  // the beam pipe: thin, conical, metal
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.09, 20.5, 16, 1, true).rotateX(-Math.PI / 2).translate(0, 0, 9.6), new THREE.MeshPhysicalMaterial({ color: 0x6f7780, metalness: 1, roughness: 0.35, envMapIntensity: 0.5 }))
  det.add(pipe)
}

// The phone's share of the cloud: its first three files (about 300 000 points); a computer loads all of them
const PHONE_PARTS = 3
// on a computer whose tier keeps it at the phone's files, their light is raised toward the whole cloud's (cloud.js, streamCloud)
const BOOST = 0.75
// the light on the cloud, in the detector's frame: a warm key from above the viewer's side and ahead (the collision's
// glow down the road), a cool fill from above, and a sky light for the faces turned away
const LIGHT = { keyDir: [0.55, 0.65, -0.5], keyColor: [2.5, 2.2, 1.85], fillColor: [0.3, 0.36, 0.48], skyColor: [0.45, 0.5, 0.6] }
// the detector as light: its settings (objects/cloud.js, lightMaterial). The colour runs from warm near the collision
// point to cool at the muon stations, about 20 m on
// (RICH1's magnetic shielding, part 3, at a quarter: its nested plates put about eleven layers of surface behind each
// other along the beam, three times any other part, and from up the road they added up to a white block;
// the beam pipe, part 1, dimmer: thin and densely sampled, it would draw a bright rod along the axis; the cut faces, parts 26 to 30, dimmer: a section through solid matter is a face, not structure)
// the structure the bake leaves on flat faces, in the detector's frame (metres, z along the beam), from the published
// sizes (JINST 3 (2008) S08005; the Upgrade I paper, JINST 19 (2024) P05065), as extra light on the lines between:
// - ECAL (part 12): its modules, 121.2 mm square (the inner and middle cells, 40.4 and 60.6 mm, are finer than the
//   points and are left out);
// - HCAL (13): its cells, 131.3 mm in the inner region, 262.6 mm outside;
// - muon chambers (15): their pads, larger with distance from the collision, as the hits draw them;
// - SciFi modules (8): the fibre mats, 135 mm wide, four to a module of 0.53 m, the upper and lower halves;
// - the magnet's coil (5): its turns, the grooves the bake shaded darker;
// - the yoke (6): its 100 mm plates, standing in the uprights, lying in the top and bottom.
// A line is drawn only across a face, never along the face's own normal, so a face that happens to lie on a line is
// not lit whole
const STRUCTURE = /* glsl */ `
float seam(float v, float pitch, float w) { float a = abs(fract(v / pitch + 0.5) - 0.5) * pitch; return 1.0 - smoothstep(0.35 * w, w, a); }
float grid(vec3 p, vec3 n, float cx, float cy, float w) { return max(seam(p.x, cx, w) * (1.0 - abs(n.x)), seam(p.y, cy, w) * (1.0 - abs(n.y))); }
float structure(vec3 p, vec3 n, float part, vec3 alb, float r) {
  int k = int(part); float w = max(r, 0.012);
  if (k == 12) return 0.75 * grid(p, n, 0.1212, 0.1212, w);
  if (k == 13) { float c = abs(p.x) < 2.1 && abs(p.y) < 1.84 ? 0.1313 : 0.2626; return 0.7 * grid(p, n, c, c, w); }
  if (k == 15) { float f = p.z / 15.3; return 0.6 * grid(p, n, 0.16 * f, 0.08 * f, w); }
  if (k == 8) return max(0.45 * seam(p.x, 0.135, w), 0.85 * seam(p.x, 0.53, w)) * (1.0 - abs(n.x)) + 0.6 * (1.0 - smoothstep(0.35 * w, w, abs(p.y))) * (1.0 - abs(n.y));
  if (k == 5) return 0.8 * smoothstep(0.93, 0.72, dot(alb, vec3(0.2126, 0.7152, 0.0722)) / 0.30);
  if (k == 6) { bool up = abs(p.x) > 3.55 && abs(p.y) < 3.2; return 0.5 * (up ? seam(p.x, 0.1, w) * (1.0 - abs(n.x)) : seam(p.y, 0.1, w) * (1.0 - abs(n.y))); }
  return 0.0;
}`
// (the yoke's plain faces, part 6, a little fainter, so its plates and edges carry it)
const LIT = { gain: 0.4, tint: 0.18, hot: [0, 0, 0], reach: 20, depthFall: 1.2, keyDir: LIGHT.keyDir, keyGain: 0.45, structure: STRUCTURE, parts: { 1: 0.45, 3: 0.18, 6: 0.5, 26: 0.45, 27: 0.3, 28: 0.5, 29: 0.5, 30: 0.45 } }
export function make({ quality, clouds = {}, renderer, scene, tier = () => 0, tierKnown }) {
  const low = quality === 'low'
  const group = new THREE.Group(), det = new THREE.Group(); group.add(det)
  // the detector itself: a baked point cloud of its surfaces when the page has one (lhcb-cloud.N.bin), else the drawn
  // solids below. The cloud's first file (the far look) comes now; the rest as the camera nears, a phone stopping early
  // the cloud's first file comes once the first screen is up (it is not part of the first screen's cost), then the rest
  // from a dozen road units away; if it cannot load, the drawn solids stand in
  const cloud = streamCloud(THREE, clouds['lhcb-cloud'], () => (low || tier() >= 1 ? PHONE_PARTS : Infinity), { light: LIGHT, look: 'light', lit: LIT, ready: tierKnown, widen: () => (tier() >= 2 ? WIDEN_SLOW : 1.9), boost: () => (!low && tier() >= 1 ? BOOST : 0) }, det, { renderer, scene })
  if (!cloud) solids(det)
  else setTimeout(() => cloud.start().then((c) => { if (!c) solids(det) }), 2000)

  // ---------------------------------------------------------------- the light of the collision: a flash, then a glow that fades
  const light = new THREE.PointLight(0xffc890, 0, 0, 2); light.position.set(0, 0.3, 0.6); group.add(light)
  const caloLight = new THREE.PointLight(0xff9a50, 0, 0, 2); caloLight.position.set(0, 0, 11.6); group.add(caloLight)

  // ---------------------------------------------------------------- the collision
  const ev = new THREE.Group(); group.add(ev)
  const flash = glowPoints(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3)), 1.2, { color: 0xfff0d0 }); group.add(flash)
  let tracks = [], extras = [], current = -1, seed = 1
  // the materials are made once and shared by every collision: a new collision then only uploads its tracks' geometry,
  // and its first frame costs no more than any other. Tracks are lines of light (glow.js): a thin core and a soft halo,
  // pale blue and violet for the others, amber for the two muons, rose for the kaon
  const mats = new Map(), shared = (key, make) => { if (!mats.has(key)) { const m = make(); m.userData.shared = true; mats.set(key, m) } return mats.get(key) }
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
  // a collision is planned at once (its random draws and paths, cheap) and made piece by piece: each step makes one object.
  // The next collision is made a few pieces a frame while this one dims, so no single frame builds a whole collision
  const drop = (c) => { for (const t of [...c.tracks, ...c.extras]) { ev.remove(t.obj); if (!t.obj.geometry.userData.shared) t.obj.geometry.dispose(); if (!t.obj.material.userData.shared) t.obj.material.dispose() } }
  const addTrack = (c, rec) => { rec.obj.geometry.setDrawRange(0, 0); ev.add(rec.obj); c.tracks.push(rec) }
  const addExtra = (c, rec) => { ev.add(rec.obj); c.extras.push(rec) }
  const TRACK = { 1: [0.55, 0.72, 1.0], [-1]: [0.72, 0.66, 1.0] }, MU = [1.0, 0.6, 0.27], KAON = [1.0, 0.42, 0.6]
  function plan(n) {
    const c = { n, tracks: [], extras: [], steps: [], calo: [0, 0, 0, 0] }
    seed = (7919 * (n + 1)) % 2147483647 || 1; for (let i = 0; i < 4; i++) rnd()
    // the hits: grains of light, each [x, y, z], colour, and [radius, flux, z it comes on at, flash] (glow.js, lightGrains).
    // Their own small generator, so the collision's draws (and so its tracks) stay as they were
    const G = { pos: [], col: [], grain: [] }; let gs = 977 * (n + 3)
    const jr = () => { gs = (gs * 48271) % 2147483647; return gs / 2147483647 }
    const grain = (x, y, z, col, r, flux, on, flash) => { G.pos.push(x, y, z); G.col.push(...col); G.grain.push(r, flux, on, flash) }
    // a deposit in a calorimeter: light in the cell it falls in and, for a hadron's shower, a little in the four around;
    // fine grains filling each cell across and along its depth (more near the front for the ECAL, deeper for the HCAL),
    // and a soft glow at its middle
    const cellOf = (x, y, ecal) => ecal ? (Math.abs(x) < 0.97 && Math.abs(y) < 0.73 ? 0.0404 : Math.abs(x) < 1.94 && Math.abs(y) < 1.45 ? 0.0606 : 0.1212)
      : (Math.abs(x) < 2.1 && Math.abs(y) < 1.7 ? 0.1313 : 0.2626)
    const deposit = (x, y, e, ecal, spread) => {
      const cs = cellOf(x, y, ecal), z0 = ecal ? 12.3 : 13.3, depth = ecal ? 0.7 : 1.6
      const cx = (Math.floor(x / cs) + 0.5) * cs, cy = (Math.floor(y / cs) + 0.5) * cs
      const cells = [[cx, cy, 1 - 4 * spread], ...(spread > 0 ? [[cs, 0], [-cs, 0], [0, cs], [0, -cs]].map(([dx, dy]) => [cx + dx, cy + dy, spread]) : [])]
      for (const [px, py, f] of cells) {
        const E = e * f, k = Math.round(10 + 90 * Math.sqrt(E) * (cs / 0.12)), col = [1.0, 0.82 - 0.2 * Math.min(1, E), 0.55 - 0.25 * Math.min(1, E)]
        for (let i = 0; i < k; i++) {
          const t = ecal ? Math.pow(jr(), 1.6) : 0.15 + 0.7 * jr() * jr() + 0.15 * jr()
          grain(px + (jr() - 0.5) * cs * 0.92, py + (jr() - 0.5) * cs * 0.92, z0 + t * depth, col, 0, 150 * E / k, z0, 0.6)
        }
        grain(px, py, z0 + depth * (ecal ? 0.25 : 0.4), col, cs * 0.8, 10 * E, z0, 0.6)
        c.calo[0] += px * E; c.calo[1] += py * E; c.calo[2] += (z0 + depth * 0.3) * E; c.calo[3] += E
      }
    }
    const count = low ? 22 : 40
    for (let i = 0; i < count; i++) {
      const eta = 2 + rnd() * 3, th = 2 * Math.atan(Math.exp(-eta)), ph = rnd() * Math.PI * 2, p = 2 + -Math.log(1 - rnd()) * 10, q = rnd() < 0.5 ? -1 : 1
      const end = 12.3 + rnd() * 1.6, pts = trackPath([Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)], p, q, end)
      if (pts.length < 3) continue
      const color = TRACK[q]
      // the tracks within about 2 degrees of the beam (eta above 4) lie almost on top of each other and on the beam pipe:
      // at full light a dozen of them add up to one bright rod, so they are drawn at a third (the paths are the same)
      const shallow = eta > 4, gain = shallow ? 0.08 : 0.24
      c.steps.push(() => addTrack(c, { obj: lightLine(pts, shared('bg' + q + shallow, () => lineMaterial(new THREE.Color(...color).multiplyScalar(gain), { core: 0.7, halo: 2.0, haloGain: 0.05 }))), pts }))
      for (const z of HITS) { const h = at(pts, z); if (h) grain(h.x, h.y, h.z, color, 0, 7, z, 3) }
      const e = at(pts, 12.3); if (e && pts[pts.length - 1].z > 12.25) { const E = Math.min(1, p / 25); deposit(e.x, e.y, E * 0.3, true, 0); const hh = at(pts, Math.min(13.3, pts[pts.length - 1].z)) ?? e; deposit(hh.x, hh.y, E * 0.7, false, 0.08) }
    }
    // the decay: two muons and a kaon, a few degrees from the beam, brighter and a little wider, so they read from far away
    const sig = signalDecay(rnd).map((s, k) => ({ ...s, color: k < 2 ? MU : KAON, end: k < 2 ? 19.2 : 14.6 }))
    for (const { color, q, p, dir, end } of sig) {
      const pts = trackPath(dir, p, q, end, 0.25)
      c.steps.push(() => addTrack(c, { obj: lightLine(pts, shared('strong' + color, () => lineMaterial(new THREE.Color(...color).multiplyScalar(1.3), { core: 0.9, width: 0.005, halo: 3.5, haloGain: 0.12 }))), pts, strong: true }))
      for (const z of HITS) { const h = at(pts, z); if (h) grain(h.x, h.y, h.z, color, 0, 14, z, 3) }
      const e = at(pts, 12.3)
      if (e) { const kaon = color === KAON; deposit(e.x, e.y, kaon ? 0.12 : 0.05, true, 0); if (kaon) { const hh = at(pts, 13.6) ?? e; deposit(hh.x, hh.y, 0.3, false, 0.1) } else { const hh = at(pts, 14.1) ?? e; deposit(hh.x, hh.y, 0.07, false, 0) } }
      // the muon stations: light in the pad each muon crosses, a thin slab of grains the pad's size
      if (end > 18) for (const z of MUON) {
        const h = at(pts, z); if (!h) continue
        const w = 0.16 * (z / 15.3), hgt = 0.08 * (z / 15.3), px = (Math.floor(h.x / w) + 0.5) * w, py = (Math.floor(h.y / hgt) + 0.5) * hgt
        for (let i = 0; i < 70; i++) grain(px + (jr() - 0.5) * w * 0.94, py + (jr() - 0.5) * hgt * 0.94, z + (jr() - 0.5) * 0.06, color, 0, 3.5, z, 2.5)
        grain(px, py, z, color, w * 0.6, 30, z, 2.5)
      }
    }
    c.steps.push(() => { const obj = lightGrains(G.pos, G.col, G.grain); addExtra(c, { obj, grains: true }) })
    return c
  }
  const make1 = (c, k) => { while (k-- > 0 && c.steps.length) c.steps.shift()() }
  let now = null, next = null
  // from far down the road the whole collision falls on a few pixels and its lights add up to one white spot: it is
  // dimmer there and comes up to full as the camera nears (set by approach)
  let far = 1
  group.scale.setScalar(1.2); group.rotation.y = Math.PI // the beam goes down the road
  function update(time) {
    cloud?.tick()
    const n = Math.floor(time / EVENT)
    if (n !== current) { // the next collision: the one made in advance if it is this one, else made now
      if (next && next.n !== n) { drop(next); next = null }
      const c = next ?? plan(n); make1(c, Infinity)
      if (now) drop(now)
      now = c; next = null; tracks = c.tracks; extras = c.extras; current = n
    }
    if (time - n * EVENT > 4.2) { next ??= plan(n + 1); make1(next, 4) }
    const u = time - n * EVENT, reach = u * 12, fade = far * (1 - 0.65 * Math.min(1, Math.max(0, (u - 5.2) / 1.3))) // never empty: it dims, the next collision comes
    for (const t of tracks) {
      let k = 0; while (k < t.pts.length && t.pts[k].z <= reach) k++
      t.obj.geometry.setDrawRange(0, Math.max(0, k - 1) * PER_SEGMENT)
      t.obj.material.opacity = (t.strong ? 1 : 0.85) * fade
    }
    for (const x of extras) { x.obj.material.uniforms.reach.value = reach; x.obj.material.opacity = fade }
    const burst = Math.exp(-u * 2.2)
    flash.material.opacity = 0.35 * Math.max(0, burst) * far; flash.material.size = 0.5 + u // a small, short flash: the collision is told by its tracks, not by a blot over them
    light.intensity = (low ? 0 : 1) * (14 * burst + 2.5) * fade
    caloLight.intensity = (low ? 0 : 1) * (reach > 12.3 ? 6 * Math.exp(-(u - 1.03) * 0.8) : 0) * fade
    // the same light on the cloud: the collision's at the vertex, the showers' at the middle of their energy
    if (cloud?.c?.look === 'light') {
      const U = cloud.c.uniforms, cc = now.calo, E = Math.max(cc[3], 1e-6)
      U.glowA.value.set(0, 0, 0.3, (0.6 * burst + 0.18) * fade)
      U.glowB.value.set(cc[0] / E, cc[1] / E, cc[2] / E, reach > 12.3 ? 0.3 * Math.min(1, cc[3] / 3) * Math.exp(-(u - 1.03) * 0.7) * fade : 0)
    }
  }
  // the camera nearing: the rest of the cloud is fetched from a dozen road units away; each part joins on its own frame
  function approach(ahead, f = 1, motion = 0) { far = 0.15 + 0.85 * (1 - Math.min(1, Math.max(0, (ahead - 3) / 12))); if (!cloud) return; if (ahead < 12) cloud.more(); cloud.tick(); cloud.fade(f, motion) }
  // for stills: the whole of what the camera would have by now (all of it from a dozen road units away)
  const complete = (ahead) => (cloud ? (ahead < 12 ? cloud.all() : cloud.start()) : null)
  return { group, update, approach, complete }
}
