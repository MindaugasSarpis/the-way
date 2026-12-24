import{A as R,E as d,F as h,G as E,K as y,Q as H,c as b,f as w,fa as x,s as m,u as g}from"./chunk-2G3EOXD2.js";var C=`
attribute vec3 tang; attribute float side;
uniform float dpr; uniform vec2 res; uniform float scale; uniform float core; uniform float halo; uniform float width;
varying float vX; varying float vCore; varying float vHalo; varying float vGain; varying float vD;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0), mt = modelViewMatrix * vec4(position + tang * 0.05, 1.0);
  vec4 a = projectionMatrix * mv, b = projectionMatrix * mt;
  vec2 dir = (b.xy / b.w - a.xy / a.w) * res; dir = length(dir) > 1e-6 ? normalize(dir) : vec2(1.0, 0.0);
  float d = max(-mv.z, 1e-3), px = width * scale / d; // the line's own width in pixels (sigma of its core)
  float sc = max(core * dpr, px), sh = max(halo * dpr, 3.0 * px);
  // a line is dimmer for its first metres from the vertex, where all of them meet and, the shallow ones lying almost on
  // top of each other, would add up to one bright bar
  float start = mix(0.12, 1.0, smoothstep(0.0, 5.0, position.z));
  vCore = sc; vHalo = sh; vGain = start * (width > 0.0 ? min(1.0, px / (core * dpr)) * 0.6 + 0.4 : 1.0); vD = d;
  float hw = 3.0 * sh; vX = side * hw;
  a.xy += vec2(-dir.y, dir.x) * side * hw / res * 2.0 * a.w;
  gl_Position = a;
}`,S=`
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
}`,G=6;function M(e,i){let a=e.length,r=new Float32Array(a*6),s=new Float32Array(a*6),c=new Float32Array(a*2),t=[];for(let l=0;l<a;l++){let u=e[Math.max(0,l-1)],v=e[Math.min(a-1,l+1)],A=v.clone().sub(u).normalize();for(let f=0;f<2;f++)r.set(e[l].toArray(),l*6+f*3),s.set(A.toArray(),l*6+f*3),c[l*2+f]=f?1:-1;if(l<a-1){let f=l*2;t.push(f,f+1,f+2,f+1,f+3,f+2)}}let n=new E;n.setAttribute("position",new d(r,3)),n.setAttribute("tang",new d(s,3)),n.setAttribute("side",new d(c,1)),n.setIndex(t);let o=new y(n,i);return o.frustumCulled=!1,o.onBeforeRender=i.userData.before,o}function V(e,{core:i=.7,halo:a=2.6,haloGain:r=.18,width:s=0,opacity:c=1}={}){let t={color:{value:new R(e)},opacity:{value:c},haloGain:{value:r},core:{value:i},halo:{value:a},width:{value:s},dpr:{value:1},res:{value:new m(1,1)},scale:{value:500}},n=new x({uniforms:t,vertexShader:C,fragmentShader:S,transparent:!0,depthWrite:!1,blending:w,side:b});return n.userData.before=T(t),Object.defineProperty(n,"opacity",{get:()=>t.opacity.value,set:o=>{t.opacity.value=o}}),n}var P=`
attribute vec4 grain; // radius in the world (0: a point), flux, the plane z the light comes on at, and a flash
uniform float dpr; uniform float scale; uniform float reach; uniform float opacity;
varying vec3 vColor; varying float vHalf; varying float vSigma;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0); float d = max(-mv.z, 1e-3);
  vSigma = max(0.7 * dpr, 0.5 * grain.x * scale / d); gl_PointSize = 5.0 * vSigma; vHalf = 2.5 * vSigma;
  float since = reach - grain.z, on = step(0.0, since);
  vColor = color * grain.y * on * (1.0 + grain.w * exp(-since * 0.6)) * opacity;
  gl_Position = projectionMatrix * mv;
}`,_=`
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
}`;function N(e,i,a){let r=new E;r.setAttribute("position",new h(e,3)),r.setAttribute("color",new h(i,3)),r.setAttribute("grain",new h(a,4));let s={dpr:{value:1},scale:{value:500},reach:{value:1e9},opacity:{value:1},res:{value:new m}},c=new x({uniforms:s,vertexShader:P,fragmentShader:_,vertexColors:!0,transparent:!0,depthWrite:!1,blending:w}),t=new H(r,c);return t.frustumCulled=!1,t.onBeforeRender=T(s),Object.defineProperty(c,"opacity",{get:()=>s.opacity.value,set:n=>{s.opacity.value=n}}),t}function T(e){let i=new m,a=new g;return function(r,s,c){let t=this.getWorldScale(a),n=Math.cbrt(Math.abs(t.x*t.y*t.z)),o=r.getDrawingBufferSize(i);e.scale.value=n*.5*o.y/Math.tan(c.fov*Math.PI/360),e.dpr.value=r.getPixelRatio(),e.res.value?.set(o.x,o.y)}}var p=6;function I(e,i){let a=M(e.map(r=>r.clone().setZ(r.z+p)),i);return a.position.z=-p,a.userData.lift=p,a}function D(e,i){let a=e.geometry,r=a.attributes.position,s=a.attributes.tang,c=i.length,t=new g,n=e.userData.lift??0;for(let o=0;o<c;o++){t.subVectors(i[Math.min(c-1,o+1)],i[Math.max(0,o-1)]).normalize();for(let l=0;l<2;l++)r.setXYZ(o*2+l,i[o].x,i[o].y,i[o].z+n),s.setXYZ(o*2+l,t.x,t.y,t.z)}r.needsUpdate=!0,s.needsUpdate=!0}function X(e,i){let a=new Float32Array(e*12),r=new Float32Array(e*12),s=new Float32Array(e*4),c=[];for(let o=0;o<e;o++){s.set([-1,1,-1,1],o*4);let l=o*4;c.push(l,l+1,l+2,l+1,l+3,l+2),r.set([0,1,0,0,1,0,0,1,0,0,1,0],o*12)}let t=new E;t.setAttribute("position",new d(a,3)),t.setAttribute("tang",new d(r,3)),t.setAttribute("side",new d(s,1)),t.setIndex(c);let n=new y(t,i);return n.frustumCulled=!1,n.onBeforeRender=i.userData.before,n.position.z=-p,n.userData.lift=p,n}function L(e,i){let a=e.geometry,r=a.attributes.position,s=a.attributes.tang,c=new g,t=e.userData.lift??0;i.forEach(([n,o],l)=>{c.subVectors(o,n).normalize();for(let u=0;u<4;u++){let v=u<2?n:o;r.setXYZ(l*4+u,v.x,v.y,v.z+t),s.setXYZ(l*4+u,c.x,c.y,c.z)}}),r.needsUpdate=!0,s.needsUpdate=!0}function z(e,i,a=()=>1){let r=e.onBeforeRender,s=new g,c=new g;return e.onBeforeRender=function(t,n,o,...l){r.call(this,t,n,o,...l);let u=this.material.uniforms;u.dpr.value*=a(),u.opacity.value=i(o.getWorldPosition(s).distanceTo(this.getWorldPosition(c)),t.getPixelRatio())},e}function W(){let e={f:1,m:0};return e.approach=(i,a=1,r=0)=>{e.f=a,e.m=r},e.add=(i,a=()=>1,r=1/0)=>{let s=i.isPoints,c=()=>s?1-.3*e.m:1-B*e.m;return z(i,(t,n)=>e.f*a()*Math.min(1,(r/t)**2)*c()*(s?(n/2)**2:1),s?()=>1+1.3*e.m:void 0)},e}var B=.75;export{G as a,M as b,V as c,N as d,I as e,D as f,X as g,L as h,W as i};
