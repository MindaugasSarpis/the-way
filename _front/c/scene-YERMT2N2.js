import{$ as je,A,B as ke,C as ee,D as Ie,E as Qe,F as Rt,G as U,H as yt,K as _t,M as We,N as we,O as At,Y as j,Z as H,_ as Ht,a as ht,b as ct,ba as Pt,c as L,ca as Bt,d as dt,da as Ft,e as pt,ea as Dt,f as mt,fa as qe,g as xe,ga as Ee,h as gt,ha as zt,i as vt,ia as Ut,j as xt,ja as Ke,k as V,l as ne,m as Tt,n as G,o as S,q as g,r as wt,s as Et,t as k,u as bt,v as Mt,w as T,x as Ct,y as Te,z as St}from"./chunk-EMUDGKDZ.js";import"./chunk-PZIIQEWS.js";var be=class extends Te{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new At;e.deleteAttribute("uv");let r=new je({side:ht}),d=new je,u=new Ft(16777215,900,28,2);u.position.set(.418,16.199,.3),this.add(u);let s=new U(e,r);s.position.set(-.757,13.219,.717),s.scale.set(31.713,28.305,28.591),this.add(s);let f=new yt(e,d,6),n=new bt;n.position.set(-10.906,2.009,1.846),n.rotation.set(0,-.195,0),n.scale.set(2.328,7.905,4.651),n.updateMatrix(),f.setMatrixAt(0,n.matrix),n.position.set(-5.607,-.754,-.758),n.rotation.set(0,.994,0),n.scale.set(1.97,1.534,3.955),n.updateMatrix(),f.setMatrixAt(1,n.matrix),n.position.set(6.167,.857,7.803),n.rotation.set(0,.561,0),n.scale.set(3.927,6.285,3.687),n.updateMatrix(),f.setMatrixAt(2,n.matrix),n.position.set(-2.017,.018,6.124),n.rotation.set(0,.333,0),n.scale.set(2.002,4.566,2.064),n.updateMatrix(),f.setMatrixAt(3,n.matrix),n.position.set(2.291,-.756,-2.621),n.rotation.set(0,-.286,0),n.scale.set(1.546,1.552,1.496),n.updateMatrix(),f.setMatrixAt(4,n.matrix),n.position.set(-2.193,-.369,-5.547),n.rotation.set(0,.516,0),n.scale.set(3.875,3.487,2.986),n.updateMatrix(),f.setMatrixAt(5,n.matrix),this.add(f);let v=new U(e,te(50));v.position.set(-16.116,14.37,8.208),v.scale.set(.1,2.428,2.739),this.add(v);let x=new U(e,te(50));x.position.set(-16.109,18.021,-8.207),x.scale.set(.1,2.425,2.751),this.add(x);let m=new U(e,te(17));m.position.set(14.904,12.198,-1.832),m.scale.set(.15,4.265,6.331),this.add(m);let b=new U(e,te(43));b.position.set(-.462,8.89,14.52),b.scale.set(4.38,5.441,.088),this.add(b);let C=new U(e,te(20));C.position.set(3.235,11.486,-12.541),C.scale.set(2.5,2,.1),this.add(C);let F=new U(e,te(100));F.position.set(0,20,0),F.scale.set(1,.1,1),this.add(F)}dispose(){let e=new Set;this.traverse(r=>{r.isMesh&&(e.add(r.geometry),e.add(r.material))});for(let r of e)r.dispose()}};function te(p){return new Pt({color:0,emissive:16777215,emissiveIntensity:p})}var re={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var R=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},er=new Dt(-1,1,1,-1,0,1),$e=class extends ee{constructor(){super(),this.setAttribute("position",new ke([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ke([0,2,0,0,2,0],2))}},tr=new $e,I=class{constructor(e){this._mesh=new U(tr,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,er)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var ie=class extends R{constructor(e,r="tDiffuse"){super(),this.textureID=r,this.uniforms=null,this.material=null,e instanceof H?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=j.clone(e.uniforms),this.material=new H({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new I(this.material)}render(e,r,d){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=d.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(r),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var le=class extends R{constructor(e,r){super(),this.scene=e,this.camera=r,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,r,d){let u=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let f,n;this.inverse?(f=0,n=1):(f=1,n=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(u.REPLACE,u.REPLACE,u.REPLACE),s.buffers.stencil.setFunc(u.ALWAYS,f,4294967295),s.buffers.stencil.setClear(n),s.buffers.stencil.setLocked(!0),e.setRenderTarget(d),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(r),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(u.EQUAL,1,4294967295),s.buffers.stencil.setOp(u.KEEP,u.KEEP,u.KEEP),s.buffers.stencil.setLocked(!0)}},Me=class extends R{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var Ce=class{constructor(e,r){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),r===void 0){let d=e.getSize(new S);this._width=d.width,this._height=d.height,r=new k(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:V}),r.texture.name="EffectComposer.rt1"}else this._width=r.width,this._height=r.height;this.renderTarget1=r,this.renderTarget2=r.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new ie(re),this.copyPass.material.blending=ct,this.timer=new Ee}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,r){this.passes.splice(r,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let r=this.passes.indexOf(e);r!==-1&&this.passes.splice(r,1)}isLastEnabledPass(e){for(let r=e+1;r<this.passes.length;r++)if(this.passes[r].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let r=this.renderer.getRenderTarget(),d=!1;for(let u=0,s=this.passes.length;u<s;u++){let f=this.passes[u];if(f.enabled!==!1){if(f.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(u),f.render(this.renderer,this.writeBuffer,this.readBuffer,e,d),f.needsSwap){if(d){let n=this.renderer.getContext(),v=this.renderer.state.buffers.stencil;v.setFunc(n.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),v.setFunc(n.EQUAL,1,4294967295)}this.swapBuffers()}le!==void 0&&(f instanceof le?d=!0:f instanceof Me&&(d=!1))}}this.renderer.setRenderTarget(r)}reset(e){if(e===void 0){let r=this.renderer.getSize(new S);this._pixelRatio=this.renderer.getPixelRatio(),this._width=r.width,this._height=r.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,r){this._width=e,this._height=r;let d=this._width*this._pixelRatio,u=this._height*this._pixelRatio;this.renderTarget1.setSize(d,u),this.renderTarget2.setSize(d,u);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(d,u)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Se=class extends R{constructor(e,r,d=null,u=null,s=null){super(),this.scene=e,this.camera=r,this.overrideMaterial=d,this.clearColor=u,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new T}render(e,r,d){let u=e.autoClear;e.autoClear=!1;let s,f;this.overrideMaterial!==null&&(f=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(s=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:d),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=f),e.autoClear=u}};var Nt={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new T(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var oe=class p extends R{constructor(e,r=1,d,u){super(),this.strength=r,this.radius=d,this.threshold=u,this.resolution=e!==void 0?new S(e.x,e.y):new S(256,256),this.clearColor=new T(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let s=Math.round(this.resolution.x/2),f=Math.round(this.resolution.y/2);this.renderTargetBright=new k(s,f,{type:V}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let m=0;m<this.nMips;m++){let b=new k(s,f,{type:V});b.texture.name="UnrealBloomPass.h"+m,b.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(b);let C=new k(s,f,{type:V});C.texture.name="UnrealBloomPass.v"+m,C.texture.generateMipmaps=!1,this.renderTargetsVertical.push(C),s=Math.round(s/2),f=Math.round(f/2)}let n=Nt;this.highPassUniforms=j.clone(n.uniforms),this.highPassUniforms.luminosityThreshold.value=u,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new H({uniforms:this.highPassUniforms,vertexShader:n.vertexShader,fragmentShader:n.fragmentShader}),this.separableBlurMaterials=[];let v=[6,10,14,18,22];s=Math.round(this.resolution.x/2),f=Math.round(this.resolution.y/2);for(let m=0;m<this.nMips;m++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(v[m])),this.separableBlurMaterials[m].uniforms.invSize.value=new S(1/s,1/f),s=Math.round(s/2),f=Math.round(f/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=r,this.compositeMaterial.uniforms.bloomRadius.value=.1;let x=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=x,this.bloomTintColors=[new g(1,1,1),new g(1,1,1),new g(1,1,1),new g(1,1,1),new g(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=j.clone(re.uniforms),this.blendMaterial=new H({uniforms:this.copyUniforms,vertexShader:re.vertexShader,fragmentShader:re.fragmentShader,premultipliedAlpha:!0,blending:L,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new T,this._oldClearAlpha=1,this._basic=new Rt,this._fsQuad=new I(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,r){let d=Math.round(e/2),u=Math.round(r/2);this.renderTargetBright.setSize(d,u);for(let s=0;s<this.nMips;s++)this.renderTargetsHorizontal[s].setSize(d,u),this.renderTargetsVertical[s].setSize(d,u),this.separableBlurMaterials[s].uniforms.invSize.value=new S(1/d,1/u),d=Math.round(d/2),u=Math.round(u/2)}render(e,r,d,u,s){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let f=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),s&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=d.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=d.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let n=this.renderTargetBright;for(let v=0;v<this.nMips;v++)this._fsQuad.material=this.separableBlurMaterials[v],this.separableBlurMaterials[v].uniforms.colorTexture.value=n.texture,this.separableBlurMaterials[v].uniforms.direction.value=p.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[v]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[v].uniforms.colorTexture.value=this.renderTargetsHorizontal[v].texture,this.separableBlurMaterials[v].uniforms.direction.value=p.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[v]),e.clear(),this._fsQuad.render(e),n=this.renderTargetsVertical[v];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,s&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(d),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=f}_getSeparableBlurMaterial(e){let r=[],d=e/3;for(let u=0;u<e;u++)r.push(.39894*Math.exp(-.5*u*u/(d*d))/d);return new H({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new S(.5,.5)},direction:{value:new S(.5,.5)},gaussianCoefficients:{value:r}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {

					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;

					for ( int i = 1; i < KERNEL_RADIUS; i ++ ) {

						float x = float( i );
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * w;

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new H({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};oe.BlurDirectionX=new S(1,0);oe.BlurDirectionY=new S(0,1);var ue={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var Re=class extends R{constructor(){super(),this.isOutputPass=!0,this.uniforms=j.clone(ue.uniforms),this.material=new Ht({name:ue.name,uniforms:this.uniforms,vertexShader:ue.vertexShader,fragmentShader:ue.fragmentShader}),this._fsQuad=new I(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,r,d){this.uniforms.tDiffuse.value=d.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},wt.getTransfer(this._outputColorSpace)===Tt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===dt?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===pt?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===mt?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===xe?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===vt?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===xt?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===gt&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(r),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var rr={M:[0,0],C:[-4.5,1.2],Q:[-8,2.6],P:[.5,.4],T:[-10,3.6],F:[-4.5,2],H:[-2.5,-1.4],A:[4.5,-.6],D:[11,-2.4],X:[9,-1.2],R:[14.5,-.4],S:[6.5,1.8],G:[-16,4.6],L:[1,1.4]},ir=p=>{let[e,r]=rr[p]??[0,0];return[e*1.1,r*.9]};function P(p){return[-10*Math.sin(.27*p+.2)+2,.18*p+.8*Math.sin(.5*p),-p*10]}var ye=p=>{let e=2166136261;for(let r of p)e=Math.imul(e^r.charCodeAt(0),16777619);return(e>>>0)%1e5/1e5};function Ot(p){let e=new Map,r=new Map;for(let u of p.topics){let s=`${u.track}:${u.depth}`;r.set(s,[...r.get(s)??[],u.id])}for(let u of p.topics){let s=r.get(`${u.track}:${u.depth}`),f=s.indexOf(u.id),n=s.length,v=u.depth+(ye(u.id)-.5)*.5+(n>1?(f/(n-1)-.5)*.35:0),[x,m,b]=P(v),[C,F]=ir(u.track),q=n>1?f/n*Math.PI*2+ye(u.track)*6:0,D=n>1?1.1+.25*n:0;e.set(u.id,[x+C+D*Math.cos(q),m+F+D*Math.sin(q)*.8+(ye(`${u.id}y`)-.5)*.8,b+(ye(`${u.id}z`)-.5)*2])}let d=p.tracks.map(({k:u,name:s})=>{let f=p.topics.filter(m=>m.track===u),n=f.map(m=>e.get(m.id)),v=[0,1,2].map(m=>n.reduce((b,C)=>b+C[m],0)/n.length),x=f.reduce((m,b)=>m+b.depth,0)/f.length;return{k:u,name:s,s:x,at:v,from:Math.min(...f.map(m=>m.depth)),to:Math.max(...f.map(m=>m.depth))}});return{pos:e,stations:d}}function Lt(p){let e=P(p-1.4),r=P(p+2.2);return{eye:[e[0]-9,e[1]+10,e[2]],look:[r[0]+2.5,r[1]-1.5,r[2]]}}var Vt=[{track:"M",s:1.3,size:2.7,offset:[5.5,4.6,0],turn:-.5,at:{wide:[-26.3,31.4,-4.7],narrow:[-15.6,27,9.8],until:.6},words:"A linear map acting on vectors. The two gold ones, its eigenvectors, only stretch.",load:()=>import("./vectors-WV7G5FGW.js")},{track:"C",s:3.9,size:2,offset:[6.5,1.5,0],turn:-.45,words:"A pendulum, swinging by the full equation of motion.",load:()=>import("./pendulum-M7PUCM4U.js")},{track:"Q",s:6.4,size:2.2,offset:[6,5,0],words:"Where the electron of a hydrogen atom is likely to be, in the state n\xA0=\xA03, l\xA0=\xA02, m\xA0=\xA00.",load:()=>import("./orbital-AIOUXSSS.js")},{track:"P",s:8.8,size:2.6,offset:[5.5,4.4,0],turn:-.4,words:"B\u2070\xA0\u2192\xA0K\u207A\u03C0\u207B in the laboratory: the B flies a few millimetres and decays, and both daughters go forward.",load:()=>import("./decay-AFNXGTRE.js")},{track:"A",s:11,size:1.5,offset:[6,4.8,0],turn:-.5,words:"The Dalitz plot of D\u207A\xA0\u2192\xA0K\u207B\u03C0\u207A\u03C0\u207A, with the bands of the K*(892).",load:()=>import("./dalitz-2YHS2PZU.js")},{track:"X",s:13.2,size:2.3,offset:[5.2,4.6,0],turn:-.3,words:"An LHC main dipole cut across: coils, collars, iron yoke, vacuum vessel.",load:()=>import("./dipole-SXCABU4D.js")},{track:"F",s:15.3,size:1.5,offset:[5.5,5,0],turn:-.4,words:"The unitarity triangle of the quark mixing matrix.",load:()=>import("./triangle-CKJP4FOY.js")},{track:"D",s:19.2,offset:[0,0,0],ahead:7,end:!0,words:"The LHCb detector with a drawn collision: B\u207A\xA0\u2192\xA0J/\u03C8\xA0K\u207A, the J/\u03C8 decaying to two muons.",load:()=>import("./detector-FKXQJKUA.js")}];var ri=new T("#bcd4ff"),sr=new T("#ffd590"),ar=new T("#ffc870"),ii=new T("#ffd28a"),nr=new T("#9aa3b0"),lr=new T("#9fb6d6"),ur=new T("#4e6d99"),fr=`
attribute float size; attribute float lit; attribute float glow;
uniform float scale; uniform float routeOn; uniform float time; uniform float level; uniform float dpr;
varying vec3 vColor; varying float vAlpha; varying float vGlow;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float d = -mv.z;
  float on = mix(1.0, mix(0.3, 1.3, lit), routeOn);
  float breathe = 1.0 + (0.05 * sin(time * 1.3 + position.x * 0.7 + position.z * 0.05) + 0.25 * level) * glow;
  // the core has a size in the world, within a few pixels; the sprite is four times the core, for the halo
  float core = clamp(size * scale / d, (1.6 + 1.6 * glow) * dpr, (5.0 + 5.0 * glow) * dpr) * on * breathe;
  gl_PointSize = core * 4.0;
  vColor = mix(color, vec3(1.0, 0.84, 0.55), lit * routeOn * 0.8);
  vAlpha = min(1.0, on) * exp(-max(d - 70.0, 0.0) * 0.003) * smoothstep(2.0, 7.0, d);
  vGlow = glow;
  gl_Position = projectionMatrix * mv;
}`,hr=`
varying vec3 vColor; varying float vAlpha; varying float vGlow;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  if (r > 1.0) discard;
  float core = 1.0 - smoothstep(0.17, 0.25, r);
  float halo = exp(-r * r * 14.0) * (0.25 + 0.55 * vGlow) + exp(-r * r * 4.0) * 0.08 * vGlow;
  vec3 c = mix(vColor, vec3(1.0), core * 0.3 * vGlow);
  float a = (core + halo) * vAlpha;
  gl_FragColor = vec4(c * a, a);
}`,cr=`
attribute float alpha; attribute float lit;
uniform float routeOn;
varying vec3 vColor; varying float vAlpha;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float d = -mv.z;
  vColor = mix(color, vec3(1.0, 0.8, 0.5), lit * routeOn);
  vAlpha = alpha * mix(1.0, mix(0.16, 2.6, lit), routeOn) * exp(-max(d - 60.0, 0.0) * 0.004) * smoothstep(6.0, 22.0, d);
  gl_Position = projectionMatrix * mv;
}`,dr=`
uniform vec4 hole; uniform float holeOn;
varying vec3 vColor; varying float vAlpha;
void main() {
  vec2 q = (gl_FragCoord.xy - hole.xy) / max(hole.zw, vec2(1.0));
  float a = vAlpha * mix(1.0, 0.12 + 0.88 * smoothstep(0.9, 1.2, max(abs(q.x), abs(q.y))), holeOn);
  gl_FragColor = vec4(vColor * a, a);
}`;function oi(p,e,r={}){let{pos:d,stations:u}=Ot(e),s=new Ut({canvas:p,antialias:!0,alpha:!1,powerPreference:"high-performance"});s.setClearColor(new T("#02040a"),1),s.toneMapping=xe,s.toneMappingExposure=1.05,s.outputColorSpace=ne,s.localClippingEnabled=!0;let f=new Te;f.background=(()=>{let t=document.createElement("canvas");t.width=64,t.height=256;let i=t.getContext("2d"),l=i.createLinearGradient(0,0,0,256);l.addColorStop(0,"#03050b"),l.addColorStop(.55,"#070d19"),l.addColorStop(1,"#02040a"),i.fillStyle=l,i.fillRect(0,0,64,256);let h=new we(t);return h.colorSpace=ne,h})(),f.fog=new Ct(198156,.0045);let n=new Bt(52,1,.1,600),v=new zt(s);f.environment=v.fromScene(new be,.04).texture,f.environmentIntensity=.55;let x=null,m=null;r.quality!=="low"&&!r.noBloom&&(x=new Ce(s,new k(1,1,{type:V})),x.addPass(new Se(f,n)),x.addPass(new ie({uniforms:{tDiffuse:{value:null}},vertexShader:"varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:"uniform sampler2D tDiffuse; varying vec2 vUv; void main() { vec4 c = texture2D(tDiffuse, vUv); bool bad = any(isnan(c)) || any(isinf(c)); gl_FragColor = bad ? vec4(0.0) : min(c, vec4(64.0)); }"})),m=new oe(new S(256,256),.32,.35,.9),x.addPass(m),x.addPass(new Re));let b=new qe(16773597,2.2);b.position.set(-6,10,6),f.add(b,b.target);let C=new qe(10405119,1.4);C.position.set(8,3,-10),f.add(C,C.target);let F=e.topics.map(t=>t.id),q=new Map(F.map((t,i)=>[t,i])),D=F.length,pr=Math.max(...e.topics.map(t=>t.depth)),fe=new Float32Array(D*3),he=new Float32Array(D*3),ce=new Float32Array(D),Xe=new Float32Array(D),Ye=new Float32Array(D);e.topics.forEach((t,i)=>{fe.set(d.get(t.id),i*3);let l=t.state==="draft"||t.state==="written",h=l?ar.clone():lr.clone().multiplyScalar(.85);he.set([h.r,h.g,h.b],i*3),ce[i]=l?.42:t.kind==="link"?.18:.24,Ye[i]=l?1:0});let N=new ee;N.setAttribute("position",new A(fe,3)),N.setAttribute("color",new A(he,3)),N.setAttribute("size",new A(ce,1)),N.setAttribute("lit",new A(Xe,1)),N.setAttribute("glow",new A(Ye,1));let y={dpr:{value:1},scale:{value:300},routeOn:{value:0},time:{value:0},level:{value:0},hole:{value:new Et},holeOn:{value:0}},Gt=new H({uniforms:y,vertexShader:fr,fragmentShader:hr,vertexColors:!0,transparent:!0,depthWrite:!1,blending:L}),_e=new We(N,Gt);_e.frustumCulled=!1,_e.renderOrder=2,f.add(_e);let O=18,de=e.topics.flatMap(t=>t.needs.map(i=>[i,t.id])),Ae=new Float32Array(de.length*O*2*3),Je=new Float32Array(Ae.length),He=new Float32Array(de.length*O*2),Ze=new Float32Array(He.length),K=new g,$=new g,se=new g,et=new g;de.forEach(([t,i],l)=>{K.fromArray(d.get(t)),$.fromArray(d.get(i));let h=K.distanceTo($);se.addVectors(K,$).multiplyScalar(.5),se.y+=Math.min(6,h*.16);let c=new T().fromArray(he,q.get(t)*3),a=new T().fromArray(he,q.get(i)*3),w=new T;for(let E=0;E<O;E++)for(let[_,M]of[[0,E/O],[1,(E+1)/O]]){let z=1-M;et.set(z*z*K.x+2*z*M*se.x+M*M*$.x,z*z*K.y+2*z*M*se.y+M*M*$.y,z*z*K.z+2*z*M*se.z+M*M*$.z);let Ge=(l*O+E)*2+_;et.toArray(Ae,Ge*3),w.copy(ur).lerp(c,.25*z).lerp(a,.35*M),w.toArray(Je,Ge*3),He[Ge]=.3+.25*Math.sin(Math.PI*M)+.25*M}});let X=new ee;X.setAttribute("position",new A(Ae,3)),X.setAttribute("color",new A(Je,3)),X.setAttribute("alpha",new A(He,1)),X.setAttribute("lit",new A(Ze,1));let Pe=new _t(X,new H({uniforms:y,vertexShader:cr,fragmentShader:dr,vertexColors:!0,transparent:!0,depthWrite:!1,blending:L}));Pe.frustumCulled=!1,Pe.renderOrder=1,f.add(Pe);let Be=r.quality==="low"?1e4:22e3,tt=new Float32Array(Be*3),rt=new Float32Array(Be*3),it=new T;for(let t=0;t<Be;t++){let i=-4+Math.pow(Math.random(),.85)*(19.2+4.5),l=P(i),h=4.2+1.6*Math.sin(i*.55+1)**2,c=Math.random()<.22,a=c?Math.sign(Math.random()-.5)*(.97+Math.random()*.06):(Math.random()*2-1)*Math.sqrt(Math.random());tt.set([l[0]+a*h,l[1]-1.8+(Math.random()-.5)*(c?.25:.7),l[2]+(Math.random()-.5)*10],t*3);let w=Math.min(1,Math.max(0,i/19.2));it.copy(nr).lerp(sr,w**1.6).multiplyScalar((c?.75:.42)*(.55+Math.random()*.45)*(1-.35*Math.abs(a))),it.toArray(rt,t*3)}let Fe=new ee;Fe.setAttribute("position",new A(tt,3)),Fe.setAttribute("color",new A(rt,3));let ot=new We(Fe,new H({uniforms:y,vertexColors:!0,transparent:!0,depthWrite:!1,blending:L,vertexShader:`uniform float dpr; uniform float scale; varying vec3 vColor; varying float vA; varying float vSoft;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); float d = -mv.z; float px = clamp(0.14 * scale / d, 0.9 * dpr, 14.0 * dpr);
        gl_PointSize = px; vSoft = smoothstep(2.5 * dpr, 10.0 * dpr, px); vColor = color;
        vA = smoothstep(0.5, 3.0, d) * exp(-max(d - 90.0, 0.0) * 0.004) * clamp(3.0 * dpr / px, 0.12, 1.0); gl_Position = projectionMatrix * mv; }`,fragmentShader:"varying vec3 vColor; varying float vA; varying float vSoft; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard; float a = mix(1.0 - r * r, exp(-r * r * 3.0) * (1.0 - r), vSoft) * vA; gl_FragColor = vec4(vColor * a, a); }"}));ot.frustumCulled=!1,f.add(ot);let kt=(()=>{let t=document.createElement("canvas");t.width=t.height=128;let i=t.getContext("2d"),l=i.createRadialGradient(64,64,0,64,64,64);l.addColorStop(0,"rgba(255,250,240,1)"),l.addColorStop(.05,"rgba(255,232,190,.9)"),l.addColorStop(.18,"rgba(255,205,140,.28)"),l.addColorStop(.5,"rgba(255,190,120,.06)"),l.addColorStop(1,"rgba(255,180,110,0)"),i.fillStyle=l,i.fillRect(0,0,128,128);let h=new we(t);return h.colorSpace=ne,h})(),It=(()=>{let t=document.createElement("canvas");t.width=t.height=64;let i=t.getContext("2d"),l=i.createRadialGradient(32,32,0,32,32,32);for(let c=0;c<=8;c++)l.addColorStop(c/8,`rgba(255,255,255,${Math.exp(-((c/8)**2)*4)*(1-c/8)})`);i.fillStyle=l,i.fillRect(0,0,64,64);let h=new we(t);return h.colorSpace=ne,h})(),st=new Mt;for(let t=0;t<22;t++){let i=-2+t/21*(19.2+1),l=P(i),h=new Ie({map:It,transparent:!0,depthWrite:!1,blending:L,fog:!1,opacity:.05+.02*(i/19.2),color:new T("#6d8fc4").lerp(new T("#b99a7a"),Math.min(1,i/19.2)**2)}),c=new Qe(h);c.position.set(l[0]+(Math.random()-.5)*6,l[1]-1,l[2]),c.scale.setScalar(34+Math.random()*16),st.add(c)}f.add(st);let at=new g(...P(19.2)),ae=new Qe(new Ie({map:kt,transparent:!0,depthWrite:!1,blending:L,fog:!1}));ae.position.copy(at),ae.scale.setScalar(16),f.add(ae);let Y=[],Qt={THREE:Ke,renderer:s,scene:f,quality:r.quality??"high",base:e.base??"",models:e.models??{}};for(let t of Vt){let i=u.find(a=>a.k===t.track),l=t.s??i?.s??0,h=P(l),c=new g(h[0]+t.offset[0],h[1]+t.offset[1],h[2]+t.offset[2]);Y.push({...t,s:l,where:c,group:null,loading:!1,update:null,f:0})}function nt(t){return t.loading=!0,t.ready=Wt(t)}async function Wt(t){try{let i=await t.load().then(l=>l.make(Qt));i.group.position.copy(t.where),t.turn&&(i.group.rotation.y=t.turn),t.size&&i.group.scale.multiplyScalar(t.size),t.mats=[],i.group.traverse(l=>{for(let h of[l.material].flat())h&&!t.mats.includes(h)&&(h.userData.base=h.opacity,h.userData.wasT=h.transparent,t.mats.push(h))}),f.add(i.group),t.group=i.group,t.update=i.update??null,t.dispose=i.dispose,Z()}catch(i){t.failed=!0,console.warn(`${t.track}: ${i.message}`)}t.loading=!1}let o={s:r.start??-2.4,target:r.start??-2.4,routeOn:0,routeTarget:0,level:0,hover:-1,running:!1,dirty:!0,w:1,h:1,pr:1,time:0},pe=new g,me=new g,jt=new g(0,1,0),qt=new g(...P(19.2)).add(new g(-15,17,-4)),Kt=new g(...P(19.2)).add(new g(0,-.6,-12)),$t=new g(...P(19.2)).add(new g(-30,15,6)),Xt=new g(...P(19.2)).add(new g(0,-.5,-12)),J=r.pose;function De(){let t=Lt(o.s);if(pe.fromArray(t.eye),me.fromArray(t.look),J){let h=o.w/o.h<.8&&J.narrow?J.narrow:J,c=1-G.smoothstep(o.s,J.from??-2.4,J.until??1.5);pe.lerp(new g(...h.eye),c),me.lerp(new g(...h.look),c)}let i=G.smoothstep(o.s,16.2,20.2);if(i>0){let h=o.w/o.h<.8;pe.lerp(h?$t:qt,i),me.lerp(h?Xt:Kt,i)}n.position.copy(pe),n.up.copy(jt),n.lookAt(me);let l=o.w/o.h<.8;n.fov=l?68:52,n.updateProjectionMatrix()}function ze(){let t=p.clientWidth||innerWidth,i=p.clientHeight||innerHeight;o.w=t,o.h=i,s.setPixelRatio(o.pr*Math.min(devicePixelRatio,2)),s.setSize(t,i,!1),x&&(x.setPixelRatio(o.pr*Math.min(devicePixelRatio,2)),x.setSize(t,i)),n.aspect=t/i,y.scale.value=i*.9*Math.min(devicePixelRatio,2)*o.pr,y.dpr.value=Math.min(devicePixelRatio,2)*o.pr,o.dirty=!0}let Ue=new Ee,Q=0,Ne=0,ge=0,Oe=0,Le=!1;function Ve(){Q=0,Ue.update();let t=Math.min(Ue.getDelta(),.1);o.time+=t,Le&&(Le=!1,ze());let i=ut(t);if(!r.reduced&&!r.fixedQuality&&(ge++,Oe+=t,ge===40)){let l=Oe/ge;l>1/45&&x&&o.pr<=.85?(x=null,Ne++):l>1/45&&o.pr>.6&&(o.pr=Math.max(.6,o.pr-.15),ze(),Ne++),ge=0,Oe=0}lt(t),o.running&&(!r.reduced||i||Y.some(l=>l.loading))&&(Q=requestAnimationFrame(Ve))}function lt(t){x?x.render(t):s.render(f,n),r.onFrame?.(o,ve),o.dirty=!1}function ut(t){let i=Math.abs(o.target-o.s)>1e-4||Math.abs(o.routeTarget-o.routeOn)>.001;o.s+=(o.target-o.s)*(r.reduced?1:1-Math.exp(-t*3.2)),o.routeOn+=(o.routeTarget-o.routeOn)*(r.reduced?1:1-Math.exp(-t*5)),y.routeOn.value=o.routeOn,y.time.value=r.reduced?0:o.time,y.level.value+=(o.level-y.level.value)*.15,De(),ae.material.opacity=1-G.smoothstep(o.s,14,18),ae.scale.setScalar(16-8*G.smoothstep(o.s,12,17));for(let a of Y){if(o.s>a.s-(a.ahead??7)&&o.s<a.s+4&&!a.group&&!a.loading&&!a.failed&&nt(a),a.group&&a.at){a.group.position.fromArray(o.w/o.h<.8?a.at.narrow:a.at.wide),a.group.visible=o.s<a.at.until,a.group.visible&&a.update&&a.update(r.reduced?0:o.time,t,o);continue}if(a.group&&a.end){a.group.visible=o.s>a.s-(a.ahead??7)-1,a.group.visible&&a.update&&a.update(r.reduced?0:o.time,t,o);continue}if(a.group){let E=G.smoothstep(o.s,a.s-2.4,a.s-1.85)*(1-G.smoothstep(o.s,a.s-.55,a.s-.05));if(a.group.visible=E>.002,a.group.visible&&a.update&&a.update(r.reduced?0:o.time,t,o),a.group.visible&&(E<.999||a.f<.999)){for(let _ of a.mats)_.transparent=E<.999||_.userData.wasT,_.opacity=(_.userData.base??1)*Math.min(1,E);a.f=E}}}let l=null,h=.05;for(let a of Y)if(a.group?.visible){let w=a.at?1:a.end?.8*G.smoothstep(o.s,a.s-5,a.s-2):a.f;w>h&&(h=w,l=a)}let c=l&&ft(l.group);if(c){let a=s.getPixelRatio();y.hole.value.set((c.x0+c.x1)/2*a,(o.h-(c.y0+c.y1)/2)*a,(c.x1-c.x0)/2*a,(c.y1-c.y0)/2*a),y.holeOn.value=h}else y.holeOn.value=0;return i}function ft(t){let i=new St().setFromObject(t),l=new g,h=1/0,c=-1/0,a=1/0,w=-1/0;for(let E=0;E<8;E++){if(l.set(E&1?i.max.x:i.min.x,E&2?i.max.y:i.min.y,E&4?i.max.z:i.min.z).project(n),l.z>1)return null;let _=(l.x+1)/2*o.w,M=(1-l.y)/2*o.h;h=Math.min(h,_),c=Math.max(c,_),a=Math.min(a,M),w=Math.max(w,M)}return{x0:h,x1:c,y0:a,y1:w}}function Z(){!Q&&(o.running||r.reduced)&&(Q=requestAnimationFrame(Ve))}let W=new g;function ve(t){return W.fromArray(fe,t*3).project(n),W.z<1&&W.z>-1?[(W.x+1)/2*o.w,(1-W.y)/2*o.h,W.z]:null}function Yt(t,i,l=22){let h=-1,c=l*l;for(let a=0;a<D;a++){let w=ve(a);if(!w)continue;let E=(w[0]-t)**2+(w[1]-i)**2,_=n.position.distanceTo(W.fromArray(fe,a*3));_<2.5||_>260||E<c&&(c=E,h=a)}return h<0?null:{id:F[h],at:ve(h)}}function Jt(t){let i=t?q.get(t):-1;i!==o.hover&&(o.hover>=0&&(ce[o.hover]/=1.8),i>=0&&(ce[i]*=1.8),o.hover=i,N.attributes.size.needsUpdate=!0,Z())}function Zt(t){let i=new Set(t?.topics??[]);for(let l=0;l<D;l++)Xe[l]=i.has(F[l])?1:0;de.forEach(([l,h],c)=>{let a=i.has(l)&&i.has(h)?1:0;for(let w=0;w<O*2;w++)Ze[c*O*2+w]=a}),N.attributes.lit.needsUpdate=!0,X.attributes.lit.needsUpdate=!0,o.routeTarget=t?1:0,Z()}return ze(),De(),{stations:u,objects:Y,camera:n,state:o,endAt:at,renderer:s,pick:Yt,project:ve,setHover:Jt,setRoute:Zt,resize:()=>{Le=!0,Z()},setProgress(t,i=!1){o.target=t,i&&(o.s=t),Z()},setLevel(t){o.level=t},screenBox:ft,async capture(t,i,l=1/30,h=null){o.s=o.target=t,o.time=i,await Promise.all(Y.filter(c=>t>c.s-(c.ahead??7)&&t<c.s+4).map(c=>c.group?null:c.loading?c.ready:nt(c))),ut(l),De(),h&&(h(n,Ke),n.updateMatrixWorld()),lt(l)},start(){o.running||(o.running=!0,Ue.update(),Z())},stop(){o.running=!1,Q&&cancelAnimationFrame(Q),Q=0},renderOnce(){o.running=!1,Ve()},get slowSteps(){return Ne},dispose(){this.stop(),s.dispose()}}}export{oi as createScene};
