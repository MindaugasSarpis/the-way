// Light drawn as light: thin lines with a soft falloff across them, and grains of light, both of a fixed small size on
// the screen and added to what is behind. Neither twinkles as the camera moves: a line's core and a grain's are gaussians
// at least 0.7 pixels wide (sigma), wider than a pixel, as the stars' are (space.js); thinner or smaller than that, they
// keep their width and give up brightness instead.
import * as THREE from 'three'
import { FINE_GLSL } from './common.js'

const lineVert = /* glsl */ `
attribute vec3 tang; attribute float side;
uniform float dpr; uniform vec2 res; uniform float scale; uniform float core; uniform float halo; uniform float width;
varying float vX; varying float vCore; varying float vHalo; varying float vGain; varying float vD;
${FINE_GLSL}
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0), mt = modelViewMatrix * vec4(position + tang * 0.05, 1.0);
  vec4 a = projectionMatrix * mv, b = projectionMatrix * mt;
  vec2 dir = (b.xy / b.w - a.xy / a.w) * res; dir = length(dir) > 1e-6 ? normalize(dir) : vec2(1.0, 0.0);
  float d = max(-mv.z, 1e-3), px = width * scale / d; // the line's own width in pixels (sigma of its core)
  // (its least width follows fine(), common.js: narrower on a screen of higher pixel ratio, and brighter across by as much,
  // so the line carries the light it had)
  float f = fine(dpr), sc = max(core * f, px), sh = max(halo * f, 3.0 * px);
  // a line is dimmer for its first metres from the vertex, where all of them meet and, the shallow ones lying almost on
  // top of each other, would add up to one bright bar
  float start = mix(0.12, 1.0, smoothstep(0.0, 5.0, position.z));
  vCore = sc; vHalo = sh; vGain = start * (width > 0.0 ? min(1.0, px / (core * f)) * 0.6 + 0.4 : 1.0) * clamp(core * dpr / sc, 1.0, dpr / f); vD = d;
  float hw = 3.0 * sh; vX = side * hw;
  a.xy += vec2(-dir.y, dir.x) * side * hw / res * 2.0 * a.w;
  gl_Position = a;
}`
const lineFrag = /* glsl */ `
#define SCREEN_GAIN 1.6
uniform vec3 color; uniform float opacity; uniform float haloGain;
varying float vX; varying float vCore; varying float vHalo; varying float vGain;
void main() {
  float c = exp(-vX * vX / (2.0 * vCore * vCore)), h = exp(-vX * vX / (2.0 * vHalo * vHalo)) * haloGain;
  gl_FragColor = vec4(color * (c + h) * vGain * opacity, 1.0);
  // drawn into the scene's linear target (the computer's path, with the glow) the light adds up as light; drawn straight
  // to the screen (a phone: no glow pass, tone mapping on) it would be tone-mapped and encoded grain by grain and add up far
  // too bright, so there it is added as it is, a little raised
  #ifdef TONE_MAPPING
  gl_FragColor.rgb = mix(vec3(dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722))), gl_FragColor.rgb, 0.7) * SCREEN_GAIN; // (and a little less colour, as the tone curve would give)
  #else
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #endif
}`

/**
 * A line of light through points: a ribbon turned to the camera, its core `core` pixels wide (sigma, times the pixel
 * ratio, or its world width `width` if that is wider) with a halo `halo` pixels wide of strength haloGain. Drawn up to the
 * k-th point with geometry.setDrawRange(0, (k - 1) * PER_SEGMENT). The material is shared between lines of one look.
 */
export const PER_SEGMENT = 6
export function lightLine(pts, material) {
  const n = pts.length, P = new Float32Array(n * 6), T = new Float32Array(n * 6), S = new Float32Array(n * 2), idx = []
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], t = b.clone().sub(a).normalize()
    for (let s = 0; s < 2; s++) { P.set(pts[i].toArray(), i * 6 + s * 3); T.set(t.toArray(), i * 6 + s * 3); S[i * 2 + s] = s ? 1 : -1 }
    if (i < n - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('tang', new THREE.BufferAttribute(T, 3)); g.setAttribute('side', new THREE.BufferAttribute(S, 1))
  g.setIndex(idx)
  const m = new THREE.Mesh(g, material); m.frustumCulled = false; m.onBeforeRender = material.userData.before; return m
}
/** The material of lines of one colour. shared: the scene's { dpr } and the size of a world unit on the screen are set before each draw. */
export function lineMaterial(color, { core = 0.7, halo = 2.6, haloGain = 0.18, width = 0, opacity = 1 } = {}) {
  const uniforms = {
    color: { value: new THREE.Color(color) }, opacity: { value: opacity }, haloGain: { value: haloGain }, core: { value: core }, halo: { value: halo }, width: { value: width },
    dpr: { value: 1 }, res: { value: new THREE.Vector2(1, 1) }, scale: { value: 500 },
  }
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: lineVert, fragmentShader: lineFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })
  mat.userData.before = before(uniforms)
  Object.defineProperty(mat, 'opacity', { get: () => uniforms.opacity.value, set: (v) => { uniforms.opacity.value = v } })
  return mat
}

const grainVert = /* glsl */ `
attribute vec4 grain; // radius in the world (0: a point), flux, the plane z the light comes on at, and a flash
uniform float dpr; uniform float scale; uniform float reach; uniform float opacity; uniform float wide;
varying vec3 vColor; varying float vHalf; varying float vSigma;
${FINE_GLSL}
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0); float d = max(-mv.z, 1e-3);
  vSigma = max(0.7 * fine(dpr) * wide, 0.5 * grain.x * scale / d); gl_PointSize = 5.0 * vSigma; vHalf = 2.5 * vSigma;
  float since = reach - grain.z, on = step(0.0, since);
  vColor = color * grain.y * on * (1.0 + grain.w * exp(-since * 0.6)) * opacity;
  gl_Position = projectionMatrix * mv;
}`
const grainFrag = /* glsl */ `
#define SCREEN_GAIN 1.6
varying vec3 vColor; varying float vHalf; varying float vSigma;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0; float r2 = dot(c, c); if (r2 > 1.0) discard;
  float rp2 = r2 * vHalf * vHalf, a = exp(-rp2 / (2.0 * vSigma * vSigma)) / (6.28318 * vSigma * vSigma);
  gl_FragColor = vec4(vColor * a, 1.0);
  // drawn into the scene's linear target (the computer's path, with the glow) the light adds up as light; drawn straight
  // to the screen (a phone: no glow pass, tone mapping on) it would be tone-mapped and encoded grain by grain and add up far
  // too bright, so there it is added as it is, a little raised
  #ifdef TONE_MAPPING
  gl_FragColor.rgb = mix(vec3(dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722))), gl_FragColor.rgb, 0.7) * SCREEN_GAIN; // (and a little less colour, as the tone curve would give)
  #else
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #endif
}`
/**
 * Grains of light: positions, colours and for each [radius in the world, flux, z where it comes on, flash]. The light
 * of a grain is its flux whatever its size on the screen; it shows once the uniform reach passes its z, brighter at first
 * by (1 + flash) and settling over a few units of reach.
 */
export function lightGrains(pos, col, grain) {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('grain', new THREE.Float32BufferAttribute(grain, 4))
  const uniforms = { dpr: { value: 1 }, scale: { value: 500 }, reach: { value: 1e9 }, opacity: { value: 1 }, wide: { value: 1 }, res: { value: new THREE.Vector2() } }
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: grainVert, fragmentShader: grainFrag, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  const p = new THREE.Points(g, mat); p.frustumCulled = false; p.onBeforeRender = before(uniforms)
  // three's opacity on the material, kept in step with the shader's (the page fades objects through material.opacity)
  Object.defineProperty(mat, 'opacity', { get: () => uniforms.opacity.value, set: (v) => { uniforms.opacity.value = v } })
  return p
}

// the size of a world unit at distance 1 on the screen, in pixels, for the camera drawing it, times the object's scale
function before(uniforms) {
  const tmp = new THREE.Vector2(), s3 = new THREE.Vector3()
  return function (renderer, scene, camera) {
    const s = this.getWorldScale(s3), w = Math.cbrt(Math.abs(s.x * s.y * s.z)), buf = renderer.getDrawingBufferSize(tmp)
    uniforms.scale.value = (w * 0.5 * buf.y) / Math.tan((camera.fov * Math.PI) / 360); uniforms.dpr.value = renderer.getPixelRatio()
    uniforms.res.value?.set(buf.x, buf.y)
  }
}

// The stops beside the road draw with the detector's two shaders as they are. The detector draws from the first frame, so
// on this GPU (ANGLE on D3D12) a stop's first frame then has no new shader to make, which costs 30 to 180 ms a shader.
// What the stops need beyond them is done here, outside the shaders.

/** A line of lightLine's look at its full light everywhere. lineMaterial dims the first metres from z = 0, where the
 * detector's tracks meet; this line stands LIFT units up in its own frame and is moved back by as much. */
export const LIFT = 6
export function evenLine(pts, material) {
  const m = lightLine(pts.map((p) => p.clone().setZ(p.z + LIFT)), material); m.position.z = -LIFT; m.userData.lift = LIFT; return m
}
/** Moves the points of a line made by lightLine or evenLine; pts: as many points as it was made with. */
export function setLine(line, pts) {
  const g = line.geometry, P = g.attributes.position, T = g.attributes.tang, n = pts.length, t = new THREE.Vector3(), dz = line.userData.lift ?? 0
  for (let i = 0; i < n; i++) {
    t.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize()
    for (let s = 0; s < 2; s++) { P.setXYZ(i * 2 + s, pts[i].x, pts[i].y, pts[i].z + dz); T.setXYZ(i * 2 + s, t.x, t.y, t.z) }
  }
  P.needsUpdate = true; T.needsUpdate = true
}
/** n straight pieces of line in one draw, in lightLine's look and shader, placed by setPieces. Lifted as evenLine's are. */
export function lightPieces(n, material) {
  const P = new Float32Array(n * 12), T = new Float32Array(n * 12), S = new Float32Array(n * 4), idx = []
  for (let i = 0; i < n; i++) { S.set([-1, 1, -1, 1], i * 4); const k = i * 4; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); T.set([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], i * 12) }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('tang', new THREE.BufferAttribute(T, 3)); g.setAttribute('side', new THREE.BufferAttribute(S, 1))
  g.setIndex(idx)
  const m = new THREE.Mesh(g, material); m.frustumCulled = false; m.onBeforeRender = material.userData.before
  m.position.z = -LIFT; m.userData.lift = LIFT; return m
}
/** Places the pieces of lightPieces: ends, [[a, b], ...] (Vector3), as many as it was made with. */
export function setPieces(mesh, ends) {
  const g = mesh.geometry, P = g.attributes.position, T = g.attributes.tang, t = new THREE.Vector3(), dz = mesh.userData.lift ?? 0
  ends.forEach(([a, b], i) => {
    t.subVectors(b, a).normalize()
    for (let k = 0; k < 4; k++) { const p = k < 2 ? a : b; P.setXYZ(i * 4 + k, p.x, p.y, p.z + dz); T.setXYZ(i * 4 + k, t.x, t.y, t.z) }
  })
  P.needsUpdate = true; T.needsUpdate = true
}
/**
 * The light of a line or of grains set just before each draw: gain(d, pr), d the distance from the camera to the object's
 * origin and pr the renderer's pixel ratio, becomes the material's opacity (in place of what the page set), and spread()
 * widens a grain (at its smallest size) by as much.
 */
export function drawGain(obj, gain, spread = () => 1) {
  const was = obj.onBeforeRender, at = new THREE.Vector3(), me = new THREE.Vector3()
  obj.onBeforeRender = function (renderer, scene, camera, ...rest) {
    was.call(this, renderer, scene, camera, ...rest)
    const u = this.material.uniforms; if (u.wide) u.wide.value = spread()
    u.opacity.value = gain(camera.getWorldPosition(at).distanceTo(this.getWorldPosition(me)), renderer.getPixelRatio())
  }
  return obj
}
/**
 * The light of a stop's lines and grains, set before each draw. light.approach(ahead, f, motion) is the stop's approach()
 * (scene.js calls it every frame with the stop's fade f and the camera's motion, 0 still to 1 fast); light.add(obj, own, d0)
 * gives obj the light f × own() × the fall with distance beyond d0 (1/d², as the light of a patch of fixed surface
 * brightness falls, so a cloud of many grains does not add up into one bright point from far away). While the camera
 * moves fast, a thin line or a small grain crosses several pixels a frame and each pixel flashes once as it passes, so
 * then grains are wider and a little dimmer, as the detector's clouds are (cloud.js), and lines dimmer (a wider line
 * would light more pixels as it passes). A grain's flux is in the device's pixels, so on a screen of pixel ratio 1 it
 * would look four times as bright as at 2; the stops' grains are set for 2 and scaled by (ratio / 2)², so they look the
 * same on every screen (a line's light is per pixel across it, and already does).
 */
export function stopLight() {
  const light = { f: 1, m: 0 } // until the page calls approach (the object viewer, tools/view.mjs, does not)
  light.approach = (ahead, f = 1, m = 0) => { light.f = f; light.m = m }
  light.add = (obj, own = () => 1, d0 = Infinity) => {
    const grains = obj.isPoints, moving = () => (grains ? 1 - 0.3 * light.m : 1 - LINE_DIM * light.m)
    return drawGain(obj, (d, pr) => light.f * own() * Math.min(1, (d0 / d) ** 2) * moving() * (grains ? (pr / 2) ** 2 : 1), grains ? () => 1 + 1.3 * light.m : undefined)
  }
  return light
}
const LINE_DIM = 0.75
