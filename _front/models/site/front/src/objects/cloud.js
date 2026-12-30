// A baked point cloud of an object's surfaces, drawn as small lit discs (surfels): the way the front page shows its
// objects, so that each reads as a real thing seen up close rather than a model of planes.
//
// File format (version 1), little-endian. A 64-byte header, then one 16-byte record per point.
//   header  0  'TWPC' (4 bytes)        4  version u16 = 1      6  flags u16 (0)       8  count u32
//          12  min  f32 x 3           24  max  f32 x 3        36  spacing f32: the typical distance between neighbouring
//          points of the whole cloud, in the model's units (metres for the detector)     40  total u32: the whole
//          cloud's count over all its files     44  part u32: this file's place among them     48..63  zero
//   record  0  position u16 x 3, quantised over [min, max]
//           6  normal i8 x 2, octahedral (-127..127)
//           8  albedo u8 x 3, sRGB: the surface's own colour, with the light it gets from its surroundings baked in
//          11  ao u8: how much of the sky the point sees (255 open, 0 shut in)
//          12  material u8: 0 matte, 1 metal, 2 painted or coated, 3 glass or plastic, 4 cable and rubber
//          13  radius u8: the disc's radius as radius / 64 x spacing (so 64 = one spacing)
//          14  part u8: which part the point is on (the baker's own numbering, for checks and colour keys)
//          15  feature: how much the point lies on an edge, a seam or a boundary (0..255), when flag 1 is set; else zero
//              (scripts/bake/cloud_features.py)
// Points are in random order, so the first k records of a file are an even sample of the whole object: a cloud can be
// split into files (name.0.bin, name.1.bin, ...) loaded one after another, each making the picture denser. With a
// fraction f of the points loaded, each disc grows by 1 / sqrt(f) so the surface stays closed.
//
// Drawing: discs are opaque and write depth, so surfaces hide what is behind them as solid things do. A disc is never
// drawn smaller than about 1.5 pixels, so a far surface stays closed: its many small discs cover each pixel, and keep
// their full colour (the clouds are closed surfaces, not sparse points). Light: a warm key light (the collision glow ahead), a cool fill from above, and the sky
// (ambient times ao); metals and coatings get a highlight.
//
// The other look (look: 'light', the detector at the end of the road): the points are light, not surfaces. Each is a grain
// of a fixed small size on the screen, a gaussian core 0.7 pixels wide (sigma) like the stars' (space.js), added to what
// is behind it, never written to depth. A grain carries the light of the patch of surface it stands for (its disc's area on
// the screen, softly capped), so a surface has the same brightness near and far and, seen edge-on, adds up into a bright
// line. Most of the light goes to the points on edges, seams and boundaries (the feature byte), little to plain faces, so
// the structure carries the picture and one sees into the volume. Depth: the far side of the object fades, and a grain
// behind a nearer surface (a coarse depth picture of the cloud drawn first, see occluder()) gives up most of its light.
// Colour: close to the stars, warm white near the collision to a cool white at the far end, with a trace of each
// material's own hue; light from the collision (glow uniforms) warms what is near it.
import { FINE_GLSL } from './common.js'
export const HEADER = 64, STRIDE = 16, MAGIC = 'TWPC'

export function parseHeader(buf) {
  const v = new DataView(buf), magic = String.fromCharCode(v.getUint8(0), v.getUint8(1), v.getUint8(2), v.getUint8(3))
  if (magic !== MAGIC) throw new Error(`not a point cloud (${magic})`)
  if (v.getUint16(4, true) !== 1) throw new Error(`point cloud version ${v.getUint16(4, true)}`)
  const f = (o) => v.getFloat32(o, true)
  return { flags: v.getUint16(6, true), count: v.getUint32(8, true), min: [f(12), f(16), f(20)], max: [f(24), f(28), f(32)], spacing: f(36), total: v.getUint32(40, true) || v.getUint32(8, true), part: v.getUint32(44, true) }
}

// several files of one cloud, joined: their headers must agree on min, max and spacing; total is the whole cloud's count
export function joinClouds(bufs) {
  const heads = bufs.map(parseHeader), h = heads[0]
  for (const o of heads) if (o.min.some((x, i) => x !== h.min[i]) || o.max.some((x, i) => x !== h.max[i])) throw new Error('point cloud parts do not agree')
  const count = heads.reduce((a, o) => a + o.count, 0), data = new Uint8Array(count * STRIDE)
  let at = 0; for (let i = 0; i < bufs.length; i++) { data.set(new Uint8Array(bufs[i], HEADER, heads[i].count * STRIDE), at); at += heads[i].count * STRIDE }
  return { ...h, count, data }
}

const vert = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
// the record's sixteen bytes as four groups of four, read as plain numbers 0..255 from one buffer
attribute vec4 b0; attribute vec4 b1; attribute vec4 b2; attribute vec4 b3;
uniform vec3 bmin; uniform vec3 bsize; uniform float spacing; uniform float fill; uniform float scale; uniform float dpr; uniform float fade;
uniform vec3 keyDir; uniform vec3 keyColor; uniform vec3 fillColor; uniform vec3 skyColor;
varying vec3 vColor; varying float vEdge;
vec3 octDecode(vec2 e) { vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y)); if (n.z < 0.0) n.xy = (1.0 - abs(n.yx)) * sign(n.xy); return normalize(n); }
vec3 toLinear(vec3 c) { return pow(c, vec3(2.2)); }
float sbyte(float b) { return b > 127.5 ? b - 256.0 : b; }
void main() {
  vec3 q = vec3(b0.x + b0.y * 256.0, b0.z + b0.w * 256.0, b1.x + b1.y * 256.0) / 65535.0;
  vec2 oct = max(vec2(sbyte(b1.z), sbyte(b1.w)) / 127.0, -1.0);
  vec3 albedo = b2.rgb / 255.0; vec4 extra = vec4(b2.a, b3.x, b3.y, b3.z) / 255.0;
  vec3 p = bmin + q * bsize;
  vec4 mv = modelViewMatrix * vec4(p, 1.0); float d = max(-mv.z, 1e-3);
  vec3 n = normalize(normalMatrix * octDecode(oct)), v = normalize(-mv.xyz);
  float r = extra.z * 255.0 / 64.0 * spacing * fill;
  float want = 2.0 * r * scale / d, least = 1.5 * dpr;
  gl_PointSize = clamp(want, least, 64.0 * dpr);
  // light, in view space; a disc seen from behind is the far side of a thin part: it takes the light as its front does
  if (dot(n, v) < 0.0) n = -n;
  vec3 l = normalize((modelViewMatrix * vec4(keyDir, 0.0)).xyz), up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
  float ao = extra.x, m = extra.y * 255.0;
  float diff = max(dot(n, l), 0.0), top = 0.5 + 0.5 * dot(n, up);
  float shine = m > 0.5 && m < 1.5 ? 1.0 : m > 1.5 && m < 3.5 ? 0.45 : 0.0, rough = m > 0.5 && m < 1.5 ? 24.0 : 60.0;
  vec3 a = toLinear(albedo), h = normalize(l + v);
  vec3 col = a * (skyColor * ao * (0.55 + 0.45 * top) + keyColor * diff * (0.35 + 0.65 * ao) + fillColor * top * ao)
    + mix(vec3(1.0), a, m > 0.5 && m < 1.5 ? 0.7 : 0.0) * keyColor * shine * pow(max(dot(n, h), 0.0), rough) * ao;
  vColor = col * fade;
  vEdge = clamp(want / least, 0.0, 1.0);
  gl_Position = projectionMatrix * mv;
  vec4 mvPosition = mv;
  #include <fog_vertex>
}`
const frag = /* glsl */ `
#include <common>
#include <fog_pars_fragment>
varying vec3 vColor; varying float vEdge;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0; if (dot(c, c) > 1.0) discard;
  gl_FragColor = vec4(vColor, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`

const lightVert = /* glsl */ `
#include <common>
#if defined(USE_FOG) && defined(FOG_EXP2)
uniform float fogDensity;
#endif
attribute vec4 b0; attribute vec4 b1; attribute vec4 b2; attribute vec4 b3;
uniform vec3 bmin; uniform vec3 bsize; uniform float spacing; uniform float fill; uniform float scale; uniform float dpr; uniform float fade;
uniform float motion; uniform float widen;
uniform float gain; uniform float face; uniform float tint; uniform float acap; uniform float dmid; uniform float rad; uniform float depthFall;
uniform vec4 glowA; uniform vec4 glowB; uniform vec3 glowColA; uniform vec3 glowColB; uniform vec3 hot; uniform float reach;
uniform float partGain[32];
uniform sampler2D occ; uniform float occOn; uniform float occFall; uniform vec2 occNF;
varying vec3 vColor; varying float vHalf; varying float vSigma;
vec3 octDecode(vec2 e) { vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y)); if (n.z < 0.0) n.xy = (1.0 - abs(n.yx)) * sign(n.xy); return normalize(n); }
float sbyte(float b) { return b > 127.5 ? b - 256.0 : b; }
uniform vec3 keyDir; uniform float keyGain; uniform float limb;
${FINE_GLSL}
/*STRUCTURE*/
void main() {
  vec3 q = vec3(b0.x + b0.y * 256.0, b0.z + b0.w * 256.0, b1.x + b1.y * 256.0) / 65535.0;
  vec3 p = bmin + q * bsize;
  vec3 nm = octDecode(max(vec2(sbyte(b1.z), sbyte(b1.w)) / 127.0, -1.0)), n = normalize(normalMatrix * nm);
  vec3 albedo = pow(b2.rgb / 255.0, vec3(2.2)); float ao = b2.a / 255.0, feat = b3.w / 255.0;
  // the points of a flat face were laid on a regular grid, which up close reads as dotted rows: each point is moved a
  // little within its face (up to about its own radius, fixed to the point, so it does not move from frame to frame)
  vec3 jh = fract(sin(vec3(dot(q, vec3(127.1, 311.7, 74.7)), dot(q, vec3(269.5, 183.3, 246.1)), dot(q, vec3(113.5, 271.9, 124.6)))) * 43758.5453) - 0.5;
  vec3 jt = jh - nm * dot(jh, nm);
  p += jt * 1.6 * b3.y / 64.0 * spacing;
  // the structure the bake left as flat faces (calorimeter cells, chamber pads, fibre mats, coil turns, plates), from
  // the published sizes, for the object that gives them (structure(); none by default)
  feat = max(feat, structure(p, nm, b3.z + 0.5, b2.rgb / 255.0, b3.y / 64.0 * spacing));
  // one soft light from a direction, so faces turned to it carry more than those turned away and the outlines are not all alike
  float key = mix(1.0 - keyGain, 1.0 + keyGain, 0.5 + 0.5 * dot(nm, keyDir));
  vec4 mv = modelViewMatrix * vec4(p, 1.0); float d = max(-mv.z, 1e-3);
  vec3 v = normalize(-mv.xyz);
  // the patch the point stands for, on the screen (px^2), and the grain that carries its light
  float r = b3.y / 64.0 * spacing * fill, want = 2.0 * r * scale / d;
  // (the cap is in CSS pixels, acap at a pixel ratio of one: in device pixels it would cut more grains at a ratio of two,
  // and the same picture would be brighter at one than at two)
  float area = 0.8 * want * want, flux = area / (1.0 + area / (acap * dpr * dpr));
  // (and wider while the camera moves fast, the same light spread over more pixels, so a grain crossing them does not
  // switch pixels on and off: a motion blur of sorts; widen, 1.9, less on a slow GPU, where the pixels cost)
  vSigma = 0.7 * fine(dpr) * clamp(sqrt(want / (2.5 * dpr)), 1.0, 1.4) * (1.0 + widen * motion); gl_PointSize = 4.4 * vSigma; vHalf = 2.2 * vSigma;
  // structure: edges, seams and boundaries carry the light, the faces between them a little
  // A face's grains crowd together on the screen as it turns edge-on (by 1 / |n.v|) and, all of them added, a face seen
  // edge-on, or a stack of plates seen along the beam, would burn to white; so the face's share of a grain is taken down
  // by |n.v|, which keeps a face's light per pixel about the same at every angle. Edges and seams (feat) keep theirs: they
  // are lines, they do not crowd that way
  // (limb: how much of that; an object whose outline is mostly the limb of a curved surface, as the dipole's vessel, keeps some)
  float edgeOn = mix(1.0, max(abs(dot(n, v)), 0.1), limb);
  float s = mix(face * edgeOn, 1.0, feat) * partGain[int(b3.z + 0.5) & 31] * key;
  // the inside of the object a little dimmer than what is open to the sky
  s *= mix(0.55, 1.0, ao);
  // depth: the far side fades
  s *= clamp(exp(-depthFall * (d - dmid) / rad), 0.3, 1.8);
  // a grain behind a nearer surface of the object gives up most of its light (the occluder's depth, linear, in its texel)
  if (occOn > 0.5) {
    vec4 clip = projectionMatrix * mv; vec2 uv = clip.xy / clip.w * 0.5 + 0.5;
    float z = texture2D(occ, uv).r, front = occNF.x * occNF.y / (occNF.y - z * (occNF.y - occNF.x));
    s *= mix(1.0, exp(-max(d - front - 0.008 * rad, 0.0) / (occFall * rad)), 0.93);
  }
  // colour: warm white near the collision, white in the middle, cool white at the far end; a trace of the material's hue
  float k = smoothstep(0.0, 1.0, length(p - hot) / reach);
  vec3 warm = vec3(1.0, 0.83, 0.64), white = vec3(1.0, 0.95, 0.89), cool = vec3(0.76, 0.85, 1.0);
  vec3 col = k < 0.5 ? mix(warm, white, k * 2.0) : mix(white, cool, k * 2.0 - 1.0);
  float la = dot(albedo, vec3(0.2126, 0.7152, 0.0722));
  col *= mix(vec3(1.0), clamp(albedo / max(la, 1e-3), 0.0, 2.0), tint);
  // and what each material gives back: bright metal a little more, black wrapping a little less
  col *= mix(0.8, 1.15, smoothstep(0.03, 0.45, la));
  // light from the collision and from the shower in the calorimeter: what is near and turned toward it glows warm
  vec3 la1 = glowA.xyz - p, la2 = glowB.xyz - p;
  float g1 = glowA.w / (1.0 + dot(la1, la1)) * (0.4 + 0.6 * abs(dot(nm, normalize(la1))));
  float g2 = glowB.w / (1.0 + dot(la2, la2));
  // (in proportion to the point's structure weight, as the rest of its light: a flat share for every point would add up,
  // through all the layers near the vertex, to a white disc)
  vec3 lit = col * s + (glowColA * g1 + glowColB * g2) * s;
  // grains are not all alike: a few brighter, most a little fainter (an exponential spread, mean one, half of it), so a
  // line of them reads as a crowd of points of light like the stars, not a drawn line. Fixed to the point, so it does not flicker
  float h = fract(sin(dot(q, vec3(12.9898, 78.233, 37.719)) * 43758.5453));
  float spread = mix(1.0, -log(1.0 - 0.985 * h) / 0.94, 0.5);
  // while the camera moves fast the grains dim a little, as the small stars do (scene.js, MOTION_DIM)
  vColor = lit * gain * flux * fade * spread * (1.0 - 0.4 * motion);
  vec4 mvPosition = mv;
  gl_Position = projectionMatrix * mv;
  // light lost to the fog (none is added: these points are light, not surfaces lit by it)
  #if defined(USE_FOG) && defined(FOG_EXP2)
  vColor *= exp(-fogDensity * fogDensity * d * d * 0.6);
  #endif
}`
const lightFrag = /* glsl */ `
#define SCREEN_GAIN 1.6
varying vec3 vColor; varying float vHalf; varying float vSigma;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0; float r2 = dot(c, c); if (r2 > 1.0) discard;
  // the gaussian, cut at 2.2 sigma and lowered by its value there so it meets zero at the rim (the light it keeps, 0.696
  // of the whole, made up)
  float rp2 = r2 * vHalf * vHalf, a = max(exp(-rp2 / (2.0 * vSigma * vSigma)) - 0.0889, 0.0) / (0.696 * 6.28318 * vSigma * vSigma);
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
// the occluder's own shader: the cloud as large opaque discs, depth only, at a quarter of the screen's pixels
const occVert = /* glsl */ `
attribute vec4 b0; attribute vec4 b1; attribute vec4 b2; attribute vec4 b3;
uniform vec3 bmin; uniform vec3 bsize; uniform float spacing; uniform float fill; uniform float scale; uniform float grow;
void main() {
  vec3 q = vec3(b0.x + b0.y * 256.0, b0.z + b0.w * 256.0, b1.x + b1.y * 256.0) / 65535.0;
  vec4 mv = modelViewMatrix * vec4(bmin + q * bsize, 1.0); float d = max(-mv.z, 1e-3);
  gl_PointSize = clamp(2.0 * b3.y / 64.0 * spacing * fill * grow * scale / d, 1.0, 48.0);
  gl_Position = projectionMatrix * mv;
}`
const occFrag = /* glsl */ `void main() { vec2 c = gl_PointCoord * 2.0 - 1.0; if (dot(c, c) > 1.0) discard; gl_FragColor = vec4(1.0); }`

// The geometry of one file's records: one buffer of 16-byte records, read by four attributes of four bytes each
function partGeometry(THREE, data, count, box) {
  const ib = new THREE.InterleavedBuffer(new Uint8Array(data.buffer, data.byteOffset, count * STRIDE), STRIDE)
  const g = new THREE.BufferGeometry()
  for (let k = 0; k < 4; k++) g.setAttribute('b' + k, new THREE.InterleavedBufferAttribute(ib, 4, 4 * k, false))
  g.boundingBox = box.clone(); g.boundingSphere = box.getBoundingSphere(new THREE.Sphere())
  g.setDrawRange(0, count) // there is no position attribute, so three.js learns the count only from here
  return g
}

// The material every file of one cloud shares: its bounds, spacing and light, and the fill (how much of it is loaded)
function cloudMaterial(THREE, head, light) {
  const min = new THREE.Vector3(...head.min), size = new THREE.Vector3(...head.max).sub(min)
  const L = { keyDir: [0.25, 0.55, -0.8], keyColor: [1.5, 1.32, 1.1], fillColor: [0.12, 0.16, 0.24], skyColor: [0.2, 0.23, 0.3], ...light }
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    bmin: { value: min }, bsize: { value: size }, spacing: { value: head.spacing }, fill: { value: 1 }, scale: { value: 500 }, dpr: { value: 1 }, fade: { value: 1 },
    keyDir: { value: new THREE.Vector3(...L.keyDir).normalize() }, keyColor: { value: new THREE.Color(...L.keyColor) }, fillColor: { value: new THREE.Color(...L.fillColor) }, skyColor: { value: new THREE.Color(...L.skyColor) },
  }])
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: frag, fog: true })
  const box = new THREE.Box3(min.clone(), min.clone().add(size)), tmp = new THREE.Vector2()
  // the size of a world unit on the screen at distance 1, from the camera drawing it, set just before each draw
  // times the object's own scale in the world, since a disc's radius is in the cloud's units and its distance in the world's
  const tmp3 = new THREE.Vector3()
  const before = function (renderer, scene, camera) {
    const s = this.getWorldScale(tmp3), w = Math.cbrt(Math.abs(s.x * s.y * s.z))
    uniforms.scale.value = (w * 0.5 * renderer.getDrawingBufferSize(tmp).y) / Math.tan((camera.fov * Math.PI) / 360); uniforms.dpr.value = renderer.getPixelRatio()
  }
  return { mat, uniforms, box, before }
}

// The material of the other look (look: 'light'), and its occluder: a coarse depth picture of the cloud's first file as
// large opaque discs, at half the screen's width and height, drawn once a frame just before the cloud itself
function lightMaterial(THREE, head, opts = {}) {
  const min = new THREE.Vector3(...head.min), size = new THREE.Vector3(...head.max).sub(min)
  const box = new THREE.Box3(min.clone(), min.clone().add(size)), sphere = box.getBoundingSphere(new THREE.Sphere())
  const L = { gain: 1, face: 0.22, tint: 0.1, parts: {}, acap: 1.25, depthFall: 0.7, occFall: 0.025, keyDir: [0, 1, 0], keyGain: 0, limb: 1, structure: '', hot: [0, 0, 0], reach: sphere.radius * 2, ...opts }
  const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    bmin: { value: min }, bsize: { value: size }, spacing: { value: head.spacing }, fill: { value: 1 }, scale: { value: 500 }, dpr: { value: 1 }, fade: { value: 1 }, motion: { value: 0 }, widen: { value: 1.9 },
    gain: { value: L.gain }, face: { value: L.face }, tint: { value: L.tint }, acap: { value: L.acap }, dmid: { value: 1 }, rad: { value: sphere.radius }, depthFall: { value: L.depthFall },
    glowA: { value: new THREE.Vector4() }, glowB: { value: new THREE.Vector4() }, glowColA: { value: new THREE.Color(1, 0.75, 0.5) }, glowColB: { value: new THREE.Color(1, 0.6, 0.3) },
    hot: { value: new THREE.Vector3(...L.hot) }, reach: { value: L.reach }, keyDir: { value: new THREE.Vector3(...L.keyDir).normalize() }, keyGain: { value: L.keyGain }, limb: { value: L.limb },
    partGain: { value: Array.from({ length: 32 }, (_, k) => L.parts[k] ?? 1) },
    occ: { value: null }, occOn: { value: 0 }, occFall: { value: L.occFall }, occNF: { value: new THREE.Vector2(0.5, 900) },
  }])
  const structure = L.structure || 'float structure(vec3 p, vec3 n, float part, vec3 alb, float r) { return 0.0; }'
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: lightVert.replace('/*STRUCTURE*/', structure), fragmentShader: lightFrag, fog: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  const occMat = new THREE.ShaderMaterial({ uniforms: { bmin: uniforms.bmin, bsize: uniforms.bsize, spacing: uniforms.spacing, fill: { value: 1 }, scale: { value: 250 }, grow: { value: 1.15 } }, vertexShader: occVert, fragmentShader: occFrag })
  occMat.colorWrite = false
  const tmp = new THREE.Vector2(), tmp3 = new THREE.Vector3(), centre = new THREE.Vector3()
  const occScene = new THREE.Scene(); let occPts = null, rt = null, lastFrame = -1
  const occluder = (geometry, count, total) => {
    if (opts.occlude === false) return
    occPts = new THREE.Points(geometry, occMat); occPts.frustumCulled = false; occPts.matrixAutoUpdate = false; occScene.add(occPts)
    occMat.uniforms.fill.value = 1 / Math.sqrt(Math.max(1e-3, Math.min(1, count / total)))
  }
  const before = function (renderer, scene, camera) {
    const s = this.getWorldScale(tmp3), w = Math.cbrt(Math.abs(s.x * s.y * s.z)), buf = renderer.getDrawingBufferSize(tmp)
    const k = (w * 0.5) / Math.tan((camera.fov * Math.PI) / 360)
    uniforms.scale.value = k * buf.y; uniforms.dpr.value = renderer.getPixelRatio()
    centre.copy(sphere.center).applyMatrix4(this.matrixWorld).applyMatrix4(camera.matrixWorldInverse); uniforms.dmid.value = Math.max(1e-3, -centre.z); uniforms.rad.value = sphere.radius * w
    // the occluder, once a frame: drawn into its own target with the same camera, then the frame goes on where it was
    if (!occPts || renderer.info.render.frame === lastFrame) return
    lastFrame = renderer.info.render.frame
    const W = Math.max(1, Math.round(buf.x / 2)), H = Math.max(1, Math.round(buf.y / 2))
    if (!rt) { rt = new THREE.WebGLRenderTarget(W, H, { depthBuffer: true }); rt.depthTexture = new THREE.DepthTexture(W, H); rt.depthTexture.type = THREE.UnsignedIntType; uniforms.occ.value = rt.depthTexture }
    if (rt.width !== W || rt.height !== H) rt.setSize(W, H)
    occPts.matrix.copy(this.matrixWorld); occMat.uniforms.scale.value = k * H
    const was = renderer.getRenderTarget(), auto = renderer.autoClear, xr = renderer.xr.enabled
    renderer.xr.enabled = false; renderer.autoClear = true
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(occScene, camera)
    renderer.setRenderTarget(was); renderer.autoClear = auto; renderer.xr.enabled = xr
    lastFrame = renderer.info.render.frame // (the occluder's own drawing counted a frame)
    uniforms.occNF.value.set(camera.near, camera.far); uniforms.occOn.value = 1
  }
  const dispose = () => { rt?.dispose(); occMat.dispose() }
  return { mat, uniforms, box, before, occluder, dispose }
}

// A cloud that arrives file by file: one THREE.Points per file, all sharing one material. Each file is uploaded on its
// own (a part of about 1.6 MB), so no frame carries the whole cloud. add(buffer) takes a file as fetched; the discs grow
// by 1 / sqrt(loaded / total) so the surface stays closed at every stage. drop(n) keeps only the first n files.
// light: { keyDir (in the cloud's own frame, so it turns with the object), keyColor, fillColor, skyColor }
// look: 'light' draws the points as light (see the top of this file); lit: its settings (lightMaterial's L)
export function cloudParts(THREE, head, { light, look, lit } = {}) {
  const asLight = look === 'light'
  const { mat, uniforms, box, before, occluder, dispose } = asLight ? lightMaterial(THREE, head, lit) : cloudMaterial(THREE, head, light), group = new THREE.Group(), parts = []
  const total = head.total ?? head.count
  const refill = () => { const k = parts.reduce((a, p) => a + p.count, 0); uniforms.fill.value = 1 / Math.sqrt(Math.max(1e-3, Math.min(1, k / total))); return k }
  const c = {
    group, uniforms, material: mat, total, parts, look: asLight ? 'light' : 'solid',
    get loaded() { return parts.reduce((a, p) => a + p.count, 0) },
    add(buf) {
      const h = parseHeader(buf), pts = new THREE.Points(partGeometry(THREE, new Uint8Array(buf, HEADER, h.count * STRIDE), h.count, box), mat)
      pts.onBeforeRender = before; pts.frustumCulled = false; pts.count = h.count
      if (asLight && !parts.length) occluder(pts.geometry, h.count, total)
      parts.push(pts); group.add(pts); refill(); return pts
    },
    drop(n) { while (parts.length > n) { const p = parts.pop(); group.remove(p); p.geometry.dispose() } refill() },
    dispose() { c.drop(0); mat.dispose(); dispose?.() },
  }
  return c
}

// the whole of a joined cloud as one THREE.Points (for the viewer); setLoaded(k) draws only its first k points
export function cloudPoints(THREE, cloud, { light } = {}) {
  const { mat, uniforms, box, before } = cloudMaterial(THREE, cloud, light)
  const pts = new THREE.Points(partGeometry(THREE, cloud.data, cloud.count, box), mat)
  pts.onBeforeRender = before
  pts.setLoaded = (k) => { pts.geometry.setDrawRange(0, k); uniforms.fill.value = 1 / Math.sqrt(Math.max(1e-3, k / cloud.count)) }
  pts.setLoaded(cloud.count)
  pts.uniforms = uniforms
  return pts
}

/** A cloud on the page, put into `into` (a THREE.Group) as its files arrive: nothing is fetched until start() (the first
 *  file), then more() fetches the next ones up to `want` files, one after another, and tick() joins one a frame. all() is
 *  for stills: everything up to `want`, joined now. Returns null when the page has no such cloud. */
// how much the grains widen while the camera moves fast, on a GPU of tier 2 (1.9 elsewhere): its pixels are what it pays for
export const WIDEN_SLOW = 0.9
export function streamCloud(THREE, urls, want = Infinity, opts, into, { renderer, scene } = {}) {
  if (!urls?.length) return null
  // want: how many files to draw; a function is read when the further files are fetched (the page's tier may lower it);
  // opts.ready: a promise awaited before the second file, so that none is fetched before the tier is known
  const count = () => Math.min(typeof want === 'function' ? want() : want, urls.length)
  const get = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r.arrayBuffer() }
  const queue = [], o = { c: null, first: null, chain: null, failed: false }
  // its shader made in the background before it joins the picture, so its first frame does not wait for it
  const cam = new THREE.PerspectiveCamera()
  o.start = () => (o.first ??= get(urls[0]).then(async (b) => {
    const c = cloudParts(THREE, parseHeader(b), opts); c.add(b)
    if (renderer?.compileAsync && scene) await renderer.compileAsync(c.group, cam, scene).catch(() => {})
    o.c = c; into.add(c.group); return c
  }, (e) => { o.failed = true; console.warn(`point cloud: ${e.message}`); return null }))
  o.fade = (f, m = 0) => { if (o.c) { o.c.uniforms.fade.value = f; if (o.c.uniforms.motion) o.c.uniforms.motion.value = m; if (opts.widen && o.c.uniforms.widen) o.c.uniforms.widen.value = opts.widen() } }
  o.more = () => (o.chain ??= o.start().then(async (c) => { if (!c) return; await opts.ready?.(); for (let k = 1; k < count(); k++) { try { queue.push(await get(urls[k])) } catch (e) { console.warn(`point cloud: ${e.message}`); break } } }))
  // a computer that draws fewer files than the cloud has (a weaker GPU's tier): each grain's light is capped (acap), so up
  // close the light of a surface goes with its number of grains; it rises with each further file, from the far level's as
  // it was to about the light of the whole cloud (boost: the power of the ratio of the points, or none)
  const boost = opts.boost ?? (() => 0)
  const lift = () => {
    const p = boost(), n = count(); if (!p || n >= urls.length || !o.c) return
    const c = o.c, first = c.parts[0].count, per = c.parts[1]?.count ?? first, target = first + (n - 1) * per
    o.base ??= c.uniforms.gain.value
    const k = Math.min(1, (c.loaded - first) / Math.max(1, target - first)), most = (c.total / target) ** p
    c.uniforms.gain.value = o.base * (1 + (most - 1) * k)
  }
  o.tick = () => { if (o.c && queue.length) { o.c.add(queue.shift()); lift() } }
  o.all = async () => { await o.more(); while (queue.length) o.c.add(queue.shift()); lift() }
  return o
}

// fetch the files of a cloud in order, calling back after each with the cloud so far (prefixes are even samples)
export async function fetchCloud(urls, onPart) {
  const bufs = []
  for (const u of urls) { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: ${r.status}`); bufs.push(await r.arrayBuffer()); onPart?.(joinClouds(bufs), bufs.length) }
  return joinClouds(bufs)
}
