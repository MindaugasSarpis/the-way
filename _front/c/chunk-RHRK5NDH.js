import{ta as A}from"./chunk-XTKQ423W.js";var I=64,_=16,j="TWPC";function B(e){let o=new DataView(e),v=String.fromCharCode(o.getUint8(0),o.getUint8(1),o.getUint8(2),o.getUint8(3));if(v!==j)throw new Error(`not a point cloud (${v})`);if(o.getUint16(4,!0)!==1)throw new Error(`point cloud version ${o.getUint16(4,!0)}`);let a=h=>o.getFloat32(h,!0);return{flags:o.getUint16(6,!0),count:o.getUint32(8,!0),min:[a(12),a(16),a(20)],max:[a(24),a(28),a(32)],spacing:a(36),total:o.getUint32(40,!0)||o.getUint32(8,!0),part:o.getUint32(44,!0)}}var q=`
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
}`,O=`
#include <common>
#include <fog_pars_fragment>
varying vec3 vColor; varying float vEdge;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0; if (dot(c, c) > 1.0) discard;
  gl_FragColor = vec4(vColor, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`,L=`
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
${A}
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
}`,W=`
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
}`,$=`
attribute vec4 b0; attribute vec4 b1; attribute vec4 b2; attribute vec4 b3;
uniform vec3 bmin; uniform vec3 bsize; uniform float spacing; uniform float fill; uniform float scale; uniform float grow;
void main() {
  vec3 q = vec3(b0.x + b0.y * 256.0, b0.z + b0.w * 256.0, b1.x + b1.y * 256.0) / 65535.0;
  vec4 mv = modelViewMatrix * vec4(bmin + q * bsize, 1.0); float d = max(-mv.z, 1e-3);
  gl_PointSize = clamp(2.0 * b3.y / 64.0 * spacing * fill * grow * scale / d, 1.0, 48.0);
  gl_Position = projectionMatrix * mv;
}`,X="void main() { vec2 c = gl_PointCoord * 2.0 - 1.0; if (dot(c, c) > 1.0) discard; gl_FragColor = vec4(1.0); }";function J(e,o,v,a){let h=new e.InterleavedBuffer(new Uint8Array(o.buffer,o.byteOffset,v*_),_),s=new e.BufferGeometry;for(let l=0;l<4;l++)s.setAttribute("b"+l,new e.InterleavedBufferAttribute(h,4,4*l,!1));return s.boundingBox=a.clone(),s.boundingSphere=a.getBoundingSphere(new e.Sphere),s.setDrawRange(0,v),s}function K(e,o,v){let a=new e.Vector3(...o.min),h=new e.Vector3(...o.max).sub(a),s={keyDir:[.25,.55,-.8],keyColor:[1.5,1.32,1.1],fillColor:[.12,.16,.24],skyColor:[.2,.23,.3],...v},l=e.UniformsUtils.merge([e.UniformsLib.fog,{bmin:{value:a},bsize:{value:h},spacing:{value:o.spacing},fill:{value:1},scale:{value:500},dpr:{value:1},fade:{value:1},keyDir:{value:new e.Vector3(...s.keyDir).normalize()},keyColor:{value:new e.Color(...s.keyColor)},fillColor:{value:new e.Color(...s.fillColor)},skyColor:{value:new e.Color(...s.skyColor)}}]),c=new e.ShaderMaterial({uniforms:l,vertexShader:q,fragmentShader:O,fog:!0}),u=new e.Box3(a.clone(),a.clone().add(h)),b=new e.Vector2,t=new e.Vector3;return{mat:c,uniforms:l,box:u,before:function(x,g,r){let n=this.getWorldScale(t),f=Math.cbrt(Math.abs(n.x*n.y*n.z));l.scale.value=f*.5*x.getDrawingBufferSize(b).y/Math.tan(r.fov*Math.PI/360),l.dpr.value=x.getPixelRatio()}}}function Q(e,o,v={}){let a=new e.Vector3(...o.min),h=new e.Vector3(...o.max).sub(a),s=new e.Box3(a.clone(),a.clone().add(h)),l=s.getBoundingSphere(new e.Sphere),c={gain:1,face:.22,tint:.1,parts:{},acap:1.25,depthFall:.7,occFall:.025,keyDir:[0,1,0],keyGain:0,limb:1,structure:"",hot:[0,0,0],reach:l.radius*2,...v},u=e.UniformsUtils.merge([e.UniformsLib.fog,{bmin:{value:a},bsize:{value:h},spacing:{value:o.spacing},fill:{value:1},scale:{value:500},dpr:{value:1},fade:{value:1},motion:{value:0},widen:{value:1.9},gain:{value:c.gain},face:{value:c.face},tint:{value:c.tint},acap:{value:c.acap},dmid:{value:1},rad:{value:l.radius},depthFall:{value:c.depthFall},glowA:{value:new e.Vector4},glowB:{value:new e.Vector4},glowColA:{value:new e.Color(1,.75,.5)},glowColB:{value:new e.Color(1,.6,.3)},hot:{value:new e.Vector3(...c.hot)},reach:{value:c.reach},keyDir:{value:new e.Vector3(...c.keyDir).normalize()},keyGain:{value:c.keyGain},limb:{value:c.limb},partGain:{value:Array.from({length:32},(m,k)=>c.parts[k]??1)},occ:{value:null},occOn:{value:0},occFall:{value:c.occFall},occNF:{value:new e.Vector2(.5,900)}}]),b=c.structure||"float structure(vec3 p, vec3 n, float part, vec3 alb, float r) { return 0.0; }",t=new e.ShaderMaterial({uniforms:u,vertexShader:L.replace("/*STRUCTURE*/",b),fragmentShader:W,fog:!0,transparent:!0,depthWrite:!1,blending:e.AdditiveBlending}),w=new e.ShaderMaterial({uniforms:{bmin:u.bmin,bsize:u.bsize,spacing:u.spacing,fill:{value:1},scale:{value:250},grow:{value:1.15}},vertexShader:$,fragmentShader:X});w.colorWrite=!1;let x=new e.Vector2,g=new e.Vector3,r=new e.Vector3,n=new e.Scene,f=null,i=null,d=-1;return{mat:t,uniforms:u,box:s,before:function(m,k,y){let M=this.getWorldScale(g),D=Math.cbrt(Math.abs(M.x*M.y*M.z)),S=m.getDrawingBufferSize(x),P=D*.5/Math.tan(y.fov*Math.PI/360);if(u.scale.value=P*S.y,u.dpr.value=m.getPixelRatio(),r.copy(l.center).applyMatrix4(this.matrixWorld).applyMatrix4(y.matrixWorldInverse),u.dmid.value=Math.max(.001,-r.z),u.rad.value=l.radius*D,!f||m.info.render.frame===d)return;d=m.info.render.frame;let z=Math.max(1,Math.round(S.x/2)),C=Math.max(1,Math.round(S.y/2));i||(i=new e.WebGLRenderTarget(z,C,{depthBuffer:!0}),i.depthTexture=new e.DepthTexture(z,C),i.depthTexture.type=e.UnsignedIntType,u.occ.value=i.depthTexture),(i.width!==z||i.height!==C)&&i.setSize(z,C),f.matrix.copy(this.matrixWorld),w.uniforms.scale.value=P*C;let G=m.getRenderTarget(),V=m.autoClear,N=m.xr.enabled;m.xr.enabled=!1,m.autoClear=!0,m.setRenderTarget(i),m.clear(),m.render(n,y),m.setRenderTarget(G),m.autoClear=V,m.xr.enabled=N,d=m.info.render.frame,u.occNF.value.set(y.near,y.far),u.occOn.value=1},occluder:(m,k,y)=>{v.occlude!==!1&&(f=new e.Points(m,w),f.frustumCulled=!1,f.matrixAutoUpdate=!1,n.add(f),w.uniforms.fill.value=1/Math.sqrt(Math.max(.001,Math.min(1,k/y))))},dispose:()=>{i?.dispose(),w.dispose()}}}function Y(e,o,{light:v,look:a,lit:h}={}){let s=a==="light",{mat:l,uniforms:c,box:u,before:b,occluder:t,dispose:w}=s?Q(e,o,h):K(e,o,v),x=new e.Group,g=[],r=o.total??o.count,n=()=>{let i=g.reduce((d,p)=>d+p.count,0);return c.fill.value=1/Math.sqrt(Math.max(.001,Math.min(1,i/r))),i},f={group:x,uniforms:c,material:l,total:r,parts:g,look:s?"light":"solid",get loaded(){return g.reduce((i,d)=>i+d.count,0)},add(i){let d=B(i),p=new e.Points(J(e,new Uint8Array(i,I,d.count*_),d.count,u),l);return p.onBeforeRender=b,p.frustumCulled=!1,p.count=d.count,s&&!g.length&&t(p.geometry,d.count,r),g.push(p),x.add(p),n(),p},drop(i){for(;g.length>i;){let d=g.pop();x.remove(d),d.geometry.dispose()}n()},dispose(){f.drop(0),l.dispose(),w?.()}};return f}var R=.9;function T(e,o,v=1/0,a,h,{renderer:s,scene:l}={}){if(!o?.length)return null;let c=()=>Math.min(typeof v=="function"?v():v,o.length),u=async r=>{let n=await fetch(r);if(!n.ok)throw new Error(`${r}: ${n.status}`);return n.arrayBuffer()},b=[],t={c:null,first:null,chain:null,failed:!1},w=new e.PerspectiveCamera;t.start=()=>t.first??(t.first=u(o[0]).then(async r=>{let n=Y(e,B(r),a);return n.add(r),s?.compileAsync&&l&&await s.compileAsync(n.group,w,l).catch(()=>{}),t.c=n,h.add(n.group),n},r=>(t.failed=!0,console.warn(`point cloud: ${r.message}`),null))),t.fade=(r,n=0)=>{t.c&&(t.c.uniforms.fade.value=r,t.c.uniforms.motion&&(t.c.uniforms.motion.value=n),a.widen&&t.c.uniforms.widen&&(t.c.uniforms.widen.value=a.widen()))},t.more=()=>t.chain??(t.chain=t.start().then(async r=>{if(r){await a.ready?.();for(let n=1;n<c();n++)try{b.push(await u(o[n]))}catch(f){console.warn(`point cloud: ${f.message}`);break}}}));let x=a.boost??(()=>0),g=()=>{let r=x(),n=c();if(!r||n>=o.length||!t.c)return;let f=t.c,i=f.parts[0].count,d=f.parts[1]?.count??i,p=i+(n-1)*d;t.base??(t.base=f.uniforms.gain.value);let F=Math.min(1,(f.loaded-i)/Math.max(1,p-i)),U=(f.total/p)**r;f.uniforms.gain.value=t.base*(1+(U-1)*F)};return t.tick=()=>{t.c&&b.length&&(t.c.add(b.shift()),g())},t.all=async()=>{for(await t.more();b.length;)t.c.add(b.shift());g()},t}export{R as a,T as b};
