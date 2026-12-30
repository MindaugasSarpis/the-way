import{A as H,E as u,F as p,G as w,K as y,P as T,c as R,ea as x,f as E,s as m,ta as b,u as g}from"./chunk-XTKQ423W.js";var S=`
attribute vec3 tang; attribute float side;
uniform float dpr; uniform vec2 res; uniform float scale; uniform float core; uniform float halo; uniform float width;
varying float vX; varying float vCore; varying float vHalo; varying float vGain; varying float vD;
${b}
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
}`,_=`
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
}`,V=6;function M(e,i){let a=e.length,r=new Float32Array(a*6),s=new Float32Array(a*6),f=new Float32Array(a*2),t=[];for(let l=0;l<a;l++){let d=e[Math.max(0,l-1)],v=e[Math.min(a-1,l+1)],C=v.clone().sub(d).normalize();for(let c=0;c<2;c++)r.set(e[l].toArray(),l*6+c*3),s.set(C.toArray(),l*6+c*3),f[l*2+c]=c?1:-1;if(l<a-1){let c=l*2;t.push(c,c+1,c+2,c+1,c+3,c+2)}}let n=new w;n.setAttribute("position",new u(r,3)),n.setAttribute("tang",new u(s,3)),n.setAttribute("side",new u(f,1)),n.setIndex(t);let o=new y(n,i);return o.frustumCulled=!1,o.onBeforeRender=i.userData.before,o}function I(e,{core:i=.7,halo:a=2.6,haloGain:r=.18,width:s=0,opacity:f=1}={}){let t={color:{value:new H(e)},opacity:{value:f},haloGain:{value:r},core:{value:i},halo:{value:a},width:{value:s},dpr:{value:1},res:{value:new m(1,1)},scale:{value:500}},n=new x({uniforms:t,vertexShader:S,fragmentShader:_,transparent:!0,depthWrite:!1,blending:E,side:R});return n.userData.before=A(t),Object.defineProperty(n,"opacity",{get:()=>t.opacity.value,set:o=>{t.opacity.value=o}}),n}var P=`
attribute vec4 grain; // radius in the world (0: a point), flux, the plane z the light comes on at, and a flash
uniform float dpr; uniform float scale; uniform float reach; uniform float opacity; uniform float wide;
varying vec3 vColor; varying float vHalf; varying float vSigma;
${b}
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0); float d = max(-mv.z, 1e-3);
  vSigma = max(0.7 * fine(dpr) * wide, 0.5 * grain.x * scale / d); gl_PointSize = 5.0 * vSigma; vHalf = 2.5 * vSigma;
  float since = reach - grain.z, on = step(0.0, since);
  vColor = color * grain.y * on * (1.0 + grain.w * exp(-since * 0.6)) * opacity;
  gl_Position = projectionMatrix * mv;
}`,z=`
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
}`;function D(e,i,a){let r=new w;r.setAttribute("position",new p(e,3)),r.setAttribute("color",new p(i,3)),r.setAttribute("grain",new p(a,4));let s={dpr:{value:1},scale:{value:500},reach:{value:1e9},opacity:{value:1},wide:{value:1},res:{value:new m}},f=new x({uniforms:s,vertexShader:P,fragmentShader:z,vertexColors:!0,transparent:!0,depthWrite:!1,blending:E}),t=new T(r,f);return t.frustumCulled=!1,t.onBeforeRender=A(s),Object.defineProperty(f,"opacity",{get:()=>s.opacity.value,set:n=>{s.opacity.value=n}}),t}function A(e){let i=new m,a=new g;return function(r,s,f){let t=this.getWorldScale(a),n=Math.cbrt(Math.abs(t.x*t.y*t.z)),o=r.getDrawingBufferSize(i);e.scale.value=n*.5*o.y/Math.tan(f.fov*Math.PI/360),e.dpr.value=r.getPixelRatio(),e.res.value?.set(o.x,o.y)}}var h=6;function X(e,i){let a=M(e.map(r=>r.clone().setZ(r.z+h)),i);return a.position.z=-h,a.userData.lift=h,a}function L(e,i){let a=e.geometry,r=a.attributes.position,s=a.attributes.tang,f=i.length,t=new g,n=e.userData.lift??0;for(let o=0;o<f;o++){t.subVectors(i[Math.min(f-1,o+1)],i[Math.max(0,o-1)]).normalize();for(let l=0;l<2;l++)r.setXYZ(o*2+l,i[o].x,i[o].y,i[o].z+n),s.setXYZ(o*2+l,t.x,t.y,t.z)}r.needsUpdate=!0,s.needsUpdate=!0}function W(e,i){let a=new Float32Array(e*12),r=new Float32Array(e*12),s=new Float32Array(e*4),f=[];for(let o=0;o<e;o++){s.set([-1,1,-1,1],o*4);let l=o*4;f.push(l,l+1,l+2,l+1,l+3,l+2),r.set([0,1,0,0,1,0,0,1,0,0,1,0],o*12)}let t=new w;t.setAttribute("position",new u(a,3)),t.setAttribute("tang",new u(r,3)),t.setAttribute("side",new u(s,1)),t.setIndex(f);let n=new y(t,i);return n.frustumCulled=!1,n.onBeforeRender=i.userData.before,n.position.z=-h,n.userData.lift=h,n}function Z(e,i){let a=e.geometry,r=a.attributes.position,s=a.attributes.tang,f=new g,t=e.userData.lift??0;i.forEach(([n,o],l)=>{f.subVectors(o,n).normalize();for(let d=0;d<4;d++){let v=d<2?n:o;r.setXYZ(l*4+d,v.x,v.y,v.z+t),s.setXYZ(l*4+d,f.x,f.y,f.z)}}),r.needsUpdate=!0,s.needsUpdate=!0}function F(e,i,a=()=>1){let r=e.onBeforeRender,s=new g,f=new g;return e.onBeforeRender=function(t,n,o,...l){r.call(this,t,n,o,...l);let d=this.material.uniforms;d.wide&&(d.wide.value=a()),d.opacity.value=i(o.getWorldPosition(s).distanceTo(this.getWorldPosition(f)),t.getPixelRatio())},e}function O(){let e={f:1,m:0};return e.approach=(i,a=1,r=0)=>{e.f=a,e.m=r},e.add=(i,a=()=>1,r=1/0)=>{let s=i.isPoints,f=()=>s?1-.3*e.m:1-B*e.m;return F(i,(t,n)=>e.f*a()*Math.min(1,(r/t)**2)*f()*(s?(n/2)**2:1),s?()=>1+1.3*e.m:void 0)},e}var B=.75;export{V as a,M as b,I as c,D as d,X as e,L as f,W as g,Z as h,O as i};
