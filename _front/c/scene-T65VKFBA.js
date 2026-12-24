import{A,B as bt,C as yt,D as qt,E as W,F as Kt,G as Ae,H as Ee,I as xe,J as To,K as le,L as Mo,O as bo,Q as Ve,R as tt,S as yo,aa as Ro,b as lo,d as fo,e as Tt,ea as He,f as X,fa as $,g as co,ga as So,h as uo,ha as Yt,i as ho,j as Mt,ja as Co,k as po,ka as _o,l as mo,la as Ao,m as go,ma as Ho,n as ve,na as Rt,o as _e,oa as St,p as vo,pa as Po,qa as Fo,r as wo,ra as ot,s as q,u as M,v as Eo,w as we,y as xo,z as et}from"./chunk-2G3EOXD2.js";import"./chunk-PZIIQEWS.js";var Ct=class extends yt{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new yo;e.deleteAttribute("uv");let o=new Yt({side:lo}),n=new Yt,p=new Ao(16777215,900,28,2);p.position.set(.418,16.199,.3),this.add(p);let l=new le(e,o);l.position.set(-.757,13.219,.717),l.scale.set(31.713,28.305,28.591),this.add(l);let f=new Mo(e,n,6),d=new xo;d.position.set(-10.906,2.009,1.846),d.rotation.set(0,-.195,0),d.scale.set(2.328,7.905,4.651),d.updateMatrix(),f.setMatrixAt(0,d.matrix),d.position.set(-5.607,-.754,-.758),d.rotation.set(0,.994,0),d.scale.set(1.97,1.534,3.955),d.updateMatrix(),f.setMatrixAt(1,d.matrix),d.position.set(6.167,.857,7.803),d.rotation.set(0,.561,0),d.scale.set(3.927,6.285,3.687),d.updateMatrix(),f.setMatrixAt(2,d.matrix),d.position.set(-2.017,.018,6.124),d.rotation.set(0,.333,0),d.scale.set(2.002,4.566,2.064),d.updateMatrix(),f.setMatrixAt(3,d.matrix),d.position.set(2.291,-.756,-2.621),d.rotation.set(0,-.286,0),d.scale.set(1.546,1.552,1.496),d.updateMatrix(),f.setMatrixAt(4,d.matrix),d.position.set(-2.193,-.369,-5.547),d.rotation.set(0,.516,0),d.scale.set(3.875,3.487,2.986),d.updateMatrix(),f.setMatrixAt(5,d.matrix),this.add(f);let E=new le(e,Ge(50));E.position.set(-16.116,14.37,8.208),E.scale.set(.1,2.428,2.739),this.add(E);let H=new le(e,Ge(50));H.position.set(-16.109,18.021,-8.207),H.scale.set(.1,2.425,2.751),this.add(H);let z=new le(e,Ge(17));z.position.set(14.904,12.198,-1.832),z.scale.set(.15,4.265,6.331),this.add(z);let L=new le(e,Ge(43));L.position.set(-.462,8.89,14.52),L.scale.set(4.38,5.441,.088),this.add(L);let N=new le(e,Ge(20));N.position.set(3.235,11.486,-12.541),N.scale.set(2.5,2,.1),this.add(N);let V=new le(e,Ge(100));V.position.set(0,20,0),V.scale.set(1,.1,1),this.add(V)}dispose(){let e=new Set;this.traverse(o=>{o.isMesh&&(e.add(o.geometry),e.add(o.material))});for(let o of e)o.dispose()}};function Ge(a){return new Co({color:0,emissive:16777215,emissiveIntensity:a})}var Qe={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};var J=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},nr=new Ho(-1,1,1,-1,0,1),Xt=class extends Ae{constructor(){super(),this.setAttribute("position",new Kt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Kt([0,2,0,0,2,0],2))}},lr=new Xt,Te=class{constructor(e){this._mesh=new le(lr,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,nr)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var We=class extends J{constructor(e,o="tDiffuse"){super(),this.textureID=o,this.uniforms=null,this.material=null,e instanceof $?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=He.clone(e.uniforms),this.material=new $({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Te(this.material)}render(e,o,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(o),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var rt=class extends J{constructor(e,o){super(),this.scene=e,this.camera=o,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,o,n){let p=e.getContext(),l=e.state;l.buffers.color.setMask(!1),l.buffers.depth.setMask(!1),l.buffers.color.setLocked(!0),l.buffers.depth.setLocked(!0);let f,d;this.inverse?(f=0,d=1):(f=1,d=0),l.buffers.stencil.setTest(!0),l.buffers.stencil.setOp(p.REPLACE,p.REPLACE,p.REPLACE),l.buffers.stencil.setFunc(p.ALWAYS,f,4294967295),l.buffers.stencil.setClear(d),l.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(o),this.clear&&e.clear(),e.render(this.scene,this.camera),l.buffers.color.setLocked(!1),l.buffers.depth.setLocked(!1),l.buffers.color.setMask(!0),l.buffers.depth.setMask(!0),l.buffers.stencil.setLocked(!1),l.buffers.stencil.setFunc(p.EQUAL,1,4294967295),l.buffers.stencil.setOp(p.KEEP,p.KEEP,p.KEEP),l.buffers.stencil.setLocked(!0)}},_t=class extends J{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var At=class{constructor(e,o){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),o===void 0){let n=e.getSize(new q);this._width=n.width,this._height=n.height,o=new we(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:ve}),o.texture.name="EffectComposer.rt1"}else this._width=o.width,this._height=o.height;this.renderTarget1=o,this.renderTarget2=o.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new We(Qe),this.copyPass.material.blending=fo,this.timer=new St}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,o){this.passes.splice(o,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let o=this.passes.indexOf(e);o!==-1&&this.passes.splice(o,1)}isLastEnabledPass(e){for(let o=e+1;o<this.passes.length;o++)if(this.passes[o].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let o=this.renderer.getRenderTarget(),n=!1;for(let p=0,l=this.passes.length;p<l;p++){let f=this.passes[p];if(f.enabled!==!1){if(f.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(p),f.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),f.needsSwap){if(n){let d=this.renderer.getContext(),E=this.renderer.state.buffers.stencil;E.setFunc(d.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),E.setFunc(d.EQUAL,1,4294967295)}this.swapBuffers()}rt!==void 0&&(f instanceof rt?n=!0:f instanceof _t&&(n=!1))}}this.renderer.setRenderTarget(o)}reset(e){if(e===void 0){let o=this.renderer.getSize(new q);this._pixelRatio=this.renderer.getPixelRatio(),this._width=o.width,this._height=o.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,o){this._width=e,this._height=o;let n=this._width*this._pixelRatio,p=this._height*this._pixelRatio;this.renderTarget1.setSize(n,p),this.renderTarget2.setSize(n,p);for(let l=0;l<this.passes.length;l++)this.passes[l].setSize(n,p)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Ht=class extends J{constructor(e,o,n=null,p=null,l=null){super(),this.scene=e,this.camera=o,this.overrideMaterial=n,this.clearColor=p,this.clearAlpha=l,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new A}render(e,o,n){let p=e.autoClear;e.autoClear=!1;let l,f;this.overrideMaterial!==null&&(f=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(l=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(l),this.overrideMaterial!==null&&(this.scene.overrideMaterial=f),e.autoClear=p}};var zo={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new A(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};var je=class a extends J{constructor(e,o=1,n,p){super(),this.strength=o,this.radius=n,this.threshold=p,this.resolution=e!==void 0?new q(e.x,e.y):new q(256,256),this.clearColor=new A(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let l=Math.round(this.resolution.x/2),f=Math.round(this.resolution.y/2);this.renderTargetBright=new we(l,f,{type:ve}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let z=0;z<this.nMips;z++){let L=new we(l,f,{type:ve});L.texture.name="UnrealBloomPass.h"+z,L.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(L);let N=new we(l,f,{type:ve});N.texture.name="UnrealBloomPass.v"+z,N.texture.generateMipmaps=!1,this.renderTargetsVertical.push(N),l=Math.round(l/2),f=Math.round(f/2)}let d=zo;this.highPassUniforms=He.clone(d.uniforms),this.highPassUniforms.luminosityThreshold.value=p,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new $({uniforms:this.highPassUniforms,vertexShader:d.vertexShader,fragmentShader:d.fragmentShader}),this.separableBlurMaterials=[];let E=[6,10,14,18,22];l=Math.round(this.resolution.x/2),f=Math.round(this.resolution.y/2);for(let z=0;z<this.nMips;z++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(E[z])),this.separableBlurMaterials[z].uniforms.invSize.value=new q(1/l,1/f),l=Math.round(l/2),f=Math.round(f/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=o,this.compositeMaterial.uniforms.bloomRadius.value=.1;let H=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=H,this.bloomTintColors=[new M(1,1,1),new M(1,1,1),new M(1,1,1),new M(1,1,1),new M(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=He.clone(Qe.uniforms),this.blendMaterial=new $({uniforms:this.copyUniforms,vertexShader:Qe.vertexShader,fragmentShader:Qe.fragmentShader,premultipliedAlpha:!0,blending:X,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new A,this._oldClearAlpha=1,this._basic=new To,this._fsQuad=new Te(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,o){let n=Math.round(e/2),p=Math.round(o/2);this.renderTargetBright.setSize(n,p);for(let l=0;l<this.nMips;l++)this.renderTargetsHorizontal[l].setSize(n,p),this.renderTargetsVertical[l].setSize(n,p),this.separableBlurMaterials[l].uniforms.invSize.value=new q(1/n,1/p),n=Math.round(n/2),p=Math.round(p/2)}render(e,o,n,p,l){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let f=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),l&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let d=this.renderTargetBright;for(let E=0;E<this.nMips;E++)this._fsQuad.material=this.separableBlurMaterials[E],this.separableBlurMaterials[E].uniforms.colorTexture.value=d.texture,this.separableBlurMaterials[E].uniforms.direction.value=a.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[E]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[E].uniforms.colorTexture.value=this.renderTargetsHorizontal[E].texture,this.separableBlurMaterials[E].uniforms.direction.value=a.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[E]),e.clear(),this._fsQuad.render(e),d=this.renderTargetsVertical[E];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,l&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(n),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=f}_getSeparableBlurMaterial(e){let o=[],n=e/3;for(let p=0;p<e;p++)o.push(.39894*Math.exp(-.5*p*p/(n*n))/n);return new $({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new q(.5,.5)},direction:{value:new q(.5,.5)},gaussianCoefficients:{value:o}},vertexShader:`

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

				}`})}_getCompositeMaterial(e){return new $({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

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

				}`})}};je.BlurDirectionX=new q(1,0);je.BlurDirectionY=new q(0,1);var it={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};var Pt=class extends J{constructor(){super(),this.isOutputPass=!0,this.uniforms=He.clone(it.uniforms),this.material=new So({name:it.name,uniforms:this.uniforms,vertexShader:it.vertexShader,fragmentShader:it.fragmentShader}),this._fsQuad=new Te(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,o,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Eo.getTransfer(this._outputColorSpace)===vo&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===co?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===uo?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===ho?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Mt?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===mo?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===go?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===po&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(o),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var fr="#02040a",Ft=198156,Pe={warm:"#ffd590",end:"#ffc98a",gold:"#d9a55a",goldLine:"#e2b36b",steel:"#98a2ae",cold:"#bcd4ff",coldLine:"#5a7aa6",draft:"#ffc870",outline:"#9fb6d6",thread:"#4e6d99"};function Do(a){let e=Math.min(globalThis.devicePixelRatio||1,2);return a==="low"?Math.min(e,1.5):e}function Bo(a){let e=new Fo({canvas:a,antialias:!1,alpha:!1,powerPreference:"high-performance"});return e.setClearColor(new A(fr),1),e.toneMapping=Mt,e.toneMappingExposure=1.05,e.outputColorSpace=_e,e.localClippingEnabled=!0,e}function Oo(a,e,{endDir:o=new M(0,.35,-1)}={}){let n=new Po(a);e.environment=n.fromScene(new Ct,.04).texture,e.environmentIntensity=.55,n.dispose(),e.fog=new bt(Ft,.0035);let p=new Rt(16773597,2);p.position.set(-6,10,6);let l=new Rt(10405119,1.2);l.position.set(8,3,-10);let f=new Rt(new A(Pe.end),1.3);return f.position.copy(o).normalize().multiplyScalar(20),e.add(p,p.target,l,l.target,f,f.target),{key:p,rim:l,end:f}}function Lo(a,e,o,{samples:n=0,bloom:p=!0}={}){let l=new we(1,1,{type:ve,samples:a.capabilities.isWebGL2?n:0}),f=new At(a,l);f.addPass(new Ht(e,o)),f.addPass(new We({uniforms:{tDiffuse:{value:null}},vertexShader:"varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:"uniform sampler2D tDiffuse; varying vec2 vUv; void main() { vec4 c = texture2D(tDiffuse, vUv); bool bad = any(isnan(c)) || any(isinf(c)); gl_FragColor = bad ? vec4(0.0) : min(c, vec4(64.0)); }"}));let d=p?new je(new q(256,256),.32,.35,.9):null;return d&&f.addPass(d),f.addPass(new Pt),{composer:f,bloom:d}}var cr={M:0,C:-.32,Q:-.55,P:.04,T:-.7,F:-.3,H:-.16,A:.3,D:.72,X:.58,R:.88,S:.45,G:-.9,L:.12},ur=a=>cr[a]??0,Uo=31;function $t(a){let o=((p,l,f)=>{let d=Math.min(1,Math.max(0,(f-p)/(l-p)));return d*d*(3-2*d)})(8,16,a),n=o*Math.max(4,10-.2*a)*Math.cos(.5*(a-Uo));return[14*Math.sin(.24*a)+1.5*a+1.5*o*(a-8)+n,.1*a+.6*Math.sin(.35*a),-a*12]}var at=a=>15-6*Math.min(1,Math.max(0,a/28));function zt(a){let e=$t(a-.01),o=$t(a+.01),n=[o[0]-e[0],o[1]-e[1],o[2]-e[2]],p=Math.hypot(n[0],n[2]);return{along:n.map(l=>l/Math.hypot(...n)),across:[-n[2]/p,0,n[0]/p]}}function ee(a,e=0,o=0){let n=$t(a),{across:p}=zt(a),l=at(a)*e;return[n[0]+p[0]*l,n[1]+o,n[2]+p[2]*l]}var No=a=>{let e=2166136261;for(let o of a)e=Math.imul(e^o.charCodeAt(0),16777619);return(e>>>0)%1e5/1e5};function Io(a,e=[]){let o=new Map(a.topics.map(c=>[c.id,c.depth])),n=Math.max(...a.topics.map(c=>c.depth)),p=new Map;for(let c of e)if(!c.end){let R=o.get(c.topic);if(R==null)throw new Error(`stop ${c.topic}: no such topic`);p.set(R,[...p.get(R)??[],c])}let l=[],f=0;for(let c=0;c<=n;c++){let R=p.get(c)?.length??0,g=Math.max(R,1.5);l.push({depth:c,from:f,to:f+g,n:R}),f+=g}let d=f+1.6;Uo=d;let E=new Map;for(let[c,R]of p)R.forEach((g,S)=>E.set(g,l[c].from+(l[c].to-l[c].from-R.length)/2+S+.55));let H=e.map(c=>({...c,u:c.end?d:E.get(c)})),z=new Map,L=new Map,N=new Map,V=new Map(H.filter(c=>!c.end).map(c=>[c.topic,c]));for(let c of a.topics){let R=l[c.depth],g=V.get(c.id),S=g?g.u-.3:R.from+(R.to-R.from)*(.08+.84*No(c.id)),j=Math.max(-.92,Math.min(.92,ur(c.track)+(No(`${c.id}v`)-.5)*.16));z.set(c.id,S),N.set(c.id,j),L.set(c.id,ee(S,j,.35))}let U=[];for(let c of["BSc","MSc","PhD"]){let R=l.find(g=>{let S=a.topics.filter(j=>j.depth===g.depth);return S.filter(j=>j.level===c).length*2>S.length});R&&!U.some(g=>g.u>=R.from)&&U.push({name:c,u:c==="BSc"?.4:R.from-.1})}let D=(c,R)=>a.topics.every(g=>Math.abs(z.get(g.id)-c)>R||Math.abs(N.get(g.id))>.7);for(let c of U){c.length=hr(c.u+.5);let R=c.length/12/2+.06;c.mark=c.u+.5;for(let g=0;g<1.6;g+=.05){if(D(c.u+.5+g,R)){c.mark=c.u+.5+g;break}if(D(c.u+.5-g,R)&&g<.3){c.mark=c.u+.5-g;break}}for(let g of a.topics){let S=N.get(g.id);if(Math.abs(z.get(g.id)-c.mark)>R||Math.abs(S)>.7)continue;let j=(S<0?-1:1)*.82;N.set(g.id,j),L.set(g.id,ee(z.get(g.id),j,.35))}}return{pos:L,at:z,stops:H,end:d,levels:U,bins:l}}var hr=a=>12*(.62+2.4*Math.min(1,Math.max(0,a/20))**1.5);function ko(a){return{eye:ee(a-1.2,-.1,8.5),look:ee(a+1.5,.12,1.6)}}var pr=[{topic:"M1",file:"vectors",side:-1,gap:3,h:4.5,size:1.6,turn:-.5,load:()=>import("./vectors-7Q5OVQ6T.js")},{topic:"M3",file:"field",side:-1,gap:9,h:1.5,size:1.5,turn:.5,load:()=>import("./field-AVDQ6YI7.js")},{topic:"M4",file:"fourier",side:1,gap:4,h:4,size:1.6,turn:-.45,load:()=>import("./fourier-RVQ3G4MJ.js")},{topic:"M7",file:"galton",side:-1,gap:10,h:2,size:1.7,turn:.45,load:()=>import("./galton-QRB5P3AN.js")},{topic:"C1",file:"pendulum",side:1,gap:3,h:2.5,size:1.6,turn:-.45,load:()=>import("./pendulum-3W5753XZ.js")},{topic:"Q1",file:"sterngerlach",side:-1,gap:7,h:2.5,size:1.6,turn:.5,load:()=>import("./sterngerlach-N4GF4TLN.js")},{topic:"C2",file:"lightcone",side:1,gap:4,h:3,size:1.6,turn:-.4,load:()=>import("./lightcone-3MP2ZBSQ.js")},{topic:"C3",file:"emwave",side:-1,gap:3,h:3.5,size:1.6,turn:.6,load:()=>import("./emwave-TUQSEXQO.js")},{topic:"Q2",file:"orbital",side:1,gap:4,h:4.5,size:1.5,turn:0,load:()=>import("./orbital-2C5Z6NN7.js")},{topic:"Q4",file:"bloch",side:-1,gap:7,h:4,size:1.4,turn:.4,load:()=>import("./bloch-LPV2FY3H.js")},{topic:"X1",file:"dipole",side:1,gap:4,h:3.5,size:1.4,narrowSize:1.15,turn:-.3,load:()=>import("./dipole-2EWIQ46R.js")},{topic:"P2",file:"decay",side:-1,gap:4,h:4,size:1.7,turn:.4,load:()=>import("./decay-7OEC73LU.js")},{topic:"P4",file:"multiplet",side:1,gap:4,h:4,size:1.5,turn:-.4,load:()=>import("./multiplet-MBHFQR2F.js")},{topic:"P3",file:"feynman",side:-1,gap:4,h:4,size:1.5,turn:.45,load:()=>import("./feynman-NIS4T7NE.js")},{topic:"X2",file:"ring",side:1,gap:6,h:2,size:2,turn:-.3,load:()=>import("./ring-BO5AO35P.js")},{topic:"S6",file:"massfit",side:-1,gap:4,h:4,size:1.6,turn:.45,load:()=>import("./massfit-AP62CWLK.js")},{topic:"A1",file:"dalitz",side:1,gap:4,h:4.5,size:1.6,turn:-.5,load:()=>import("./dalitz-H3X7WQSC.js")},{topic:"H2",file:"argand",side:-1,gap:4,h:4,size:1.5,turn:.45,load:()=>import("./argand-TPPX2BJG.js")},{topic:"P8",file:"higgs",side:-1,gap:4,h:3,size:1.6,turn:.4,load:()=>import("./higgs-JXPOHUIK.js")},{topic:"F1",file:"triangle",side:1,gap:4,h:4.5,size:1.3,turn:-.4,load:()=>import("./triangle-5H67RM7M.js")},{topic:"F2",file:"mixing",side:1,gap:4,h:4,size:1.6,turn:-.4,load:()=>import("./mixing-G7K6ELDL.js")},{topic:"H3",file:"pentaquark",side:-1,gap:4,h:4.5,size:1.4,turn:.4,load:()=>import("./pentaquark-YP3YNHXU.js")},{topic:"D7",file:"detector",end:!0,load:()=>import("./detector-24I5WU65.js"),words:"The LHCb detector with a drawn collision: B\u207A \u2192 J/\u03C8 K\u207A, the J/\u03C8 decaying to two muons."}],Vo={vectors:{size:2.7,turn:-.5},pendulum:{size:2,turn:-.45},orbital:{size:2.2,turn:0},dalitz:{size:1.5,turn:.15,face:!0},dipole:{size:2.3,turn:-.3},triangle:{size:1.5,turn:-.4}},Go=pr.filter(a=>a.end||Vo[a.file]).map(a=>a.end?a:{...a,...Vo[a.file],side:1});function dr(a){let e=a/100,o=f=>Math.min(255,Math.max(0,f))/255,n=e<=66?1:o(329.698727446*(e-60)**-.1332047592),p=e<=66?o(99.4708025861*Math.log(e)-161.1195681661):o(288.1221695283*(e-60)**-.0755148492),l=e>=66?1:e<=19?0:o(138.5177312231*Math.log(e-10)-305.0447927307);return[n,p,l]}function mr(a,e){return a<.58?3300+2200*e:a<.88?5500+1700*e:a<.97?7200+3500*e:10700+14e3*e*e}var gr=a=>{let e=Math.max(0,Math.min(1,a));return e*e*(3-2*e)};function vr(a){return Math.min(400,(1-a*.9975)**-1.33)}var Qo=[.736,.829,1],wr=[1,.886,.727],Wo=[.8,.5],Er=.17,xr=30,Tr=`#define FLY_FLOOR ${Er.toFixed(3)}
#define FLY_NEAR ${xr.toFixed(1)}
attribute float lum; attribute float far;
uniform float dpr; uniform float motion; uniform float gain; uniform float sigma; uniform float fly; uniform float faintFrom; uniform float faintKeep;
varying vec3 vColor; varying float vCore; varying float vHalf; varying float vSigma; varying float vNorm;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0); float d = -mv.z;
  // the spread of a star on the screen: a gaussian core 0.7 pixels wide (sigma) for every star, wider than a pixel so a
  // star keeps its brightness wherever it falls between pixels and does not twinkle as it moves; the brightest get a glare
  // up to about 7 pixels across. The core carries the light the star had as a 2.2-pixel spot, so brightness is unchanged
  float b = log2(1.0 + lum) / log2(401.0), was = (2.0 + 5.0 * b * b * b) * dpr;
  // a weaker GPU draws a share (faintKeep) of the faint crowd, each of them with the light of 1 / faintKeep of them, so the glow
  // they make together is as it was, and a spread wider by faintKeep^-1/4: wider still would make them a mottled haze, narrower
  // single bright grains (see thin)
  float keep = gl_VertexID >= int(faintFrom) ? faintKeep : 1.0;
  vSigma = max(0.7, sigma * dpr) * pow(keep, -0.25); float size = max(was, 6.0 * vSigma); gl_PointSize = size; vHalf = 0.5 * size;
  vNorm = (3.14159 * 0.25 * was * was / 5.5) / (6.28318 * vSigma * vSigma);
  // light falls with distance down to a floor, so the far band still adds up; none right at the camera. In flight (fly 1,
  // where the band's glow is faint) the floor is higher, so the core ahead stays a dense band of stars to the end, and the
  // stars fade out further from the eye (FLY_NEAR): close by they slide many pixels a frame and twinkle
  float dim = far > 0.5 ? 1.0 : mix(mix(0.05, FLY_FLOOR, fly * (1.0 - 0.5 * motion)), 0.8, 1.0 / (1.0 + (d / 45.0) * (d / 45.0)));
  float flux = lum * dim * smoothstep(3.0, mix(14.0, FLY_NEAR * (1.0 + 2.0 * motion), fly), d) / keep;
  // while the camera moves fast the faint stars dim, the near ones most: they slide many pixels a frame and would flash
  float nearby = 1.0 - smoothstep(14.0, 60.0, d);
  vColor = color * gain * flux / (1.0 + 5.0 * b * b * b) * (1.0 - motion * (1.0 - b) * mix(0.5, 0.92, nearby));
  vCore = b;
  gl_Position = projectionMatrix * mv;
}`,Mr=`
varying vec3 vColor; varying float vCore; varying float vHalf; varying float vSigma; varying float vNorm;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0; float r2 = dot(c, c); if (r2 > 1.0) discard;
  // the gaussian core in pixels, with a faint wider glare for the bright ones
  float rp = sqrt(r2) * vHalf, a = vNorm * exp(-rp * rp / (2.0 * vSigma * vSigma)) + vCore * 0.12 * exp(-r2 * 1.6);
  gl_FragColor = vec4(vColor * a, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function jo({onRoad:a,halfWidth:e,U0:o,end:n,quality:p,uniforms:l}){let f=p==="low",d=f?4e4:64e3,E=f?9e3:24e3,H=f?7e3:16e3,z=f?3e5:56e4,L=d+E+H+z,N=new Float32Array(L*3),V=new Float32Array(L*3),U=new Float32Array(L),D=new Float32Array(L),c=new Float32Array(L),R=17,g=()=>(R=R*16807%2147483647)/2147483647,S=()=>Math.sqrt(-2*Math.log(1-g()))*Math.cos(2*Math.PI*g()),j=n+2-(o-3),he=new M(...a((o+n)/2,0,0)),oe=new M(...a(n,0,0)).distanceTo(new M(...a(o,0,0))),Fe=(v,T,C,x=0,y=0)=>{let B=dr(T),_=y**1.6;for(let P=0;P<3;P++)V[v*3+P]=C*(B[P]*(1-x)+x*(Qo[P]+(wr[P]-Qo[P])*_))},st=v=>gr((v-(n-8))/7),Bt=()=>{for(;;){let v=o-3+Math.pow(g(),.9)*j;if(g()>.93*st(v))return v}};for(let v=0;v<L;v++){let T=mr(g(),g()),C=vr(g());if(v>=d+E+H){let x=Bt(),y=S()*(g()<.75?.3:1),B=S()*1.6-1.5;c[v]=x,N.set(a(x+(g()-.5)*.08,y,B*(1+.6*Math.max(0,x/n))),v*3);let _=Math.max(0,Math.min(1,x/n));Fe(v,T*(1-.2*_),1,Wo[0],_),U[v]=(2+2.8*g())*(f?1.25:1)}else if(v<d){let x=Bt(),y=g()<.68;c[v]=x;let B=y?S()*.24:S()*1.1+Math.sign(g()-.5)*Math.abs(S())*1.6*g(),_=(y?S()*1.4:S()*4.5+S()*3*g())-1.5;N.set(a(x+(g()-.5)*.08,B,_*(1+.6*Math.max(0,x/n))),v*3);let P=Math.max(0,Math.min(1,x/n));Fe(v,T*(1-.18*P),y?1:.8,y?Wo[1]:0,P),U[v]=C*(y?.75:.65)}else if(v<d+E){let x=new M(S(),S()*.45,S()).multiplyScalar(oe*.55).add(he);x.distanceTo(he)<30&&x.multiplyScalar(1.5),N.set([x.x,x.y,x.z],v*3),Fe(v,T,.75),U[v]=C}else{let x=g()*2-1,y=g()*2*Math.PI,B=Math.sqrt(1-x*x),_=700+g()*120;N.set([he.x+_*B*Math.cos(y),he.y+_*x,he.z+_*B*Math.sin(y)],v*3),Fe(v,T,.7),U[v]=C,D[v]=1}}let nt=v=>{let T=v.length,C=new Float32Array(T*3),x=new Float32Array(T*3),y=new Float32Array(T),B=new Float32Array(T);for(let P=0;P<T;P++){let Z=v[P];C.set(N.subarray(Z*3,Z*3+3),P*3),x.set(V.subarray(Z*3,Z*3+3),P*3),y[P]=U[Z],B[P]=D[Z]}let _=new Ae;return _.setAttribute("position",new W(C,3)),_.setAttribute("color",new W(x,3)),_.setAttribute("lum",new W(y,1)),_.setAttribute("far",new W(B,1)),_.computeBoundingSphere(),_},Me=(v,T)=>{let C=[];for(let x=v;x<T;x++){let y=Math.max(0,Math.floor(c[x]-(o-3)));(C[y]??(C[y]=[])).push(x)}return C.filter(Boolean).map(nt)},Ke=(v,T)=>Array.from({length:T-v},(C,x)=>v+x),te={dpr:l.dpr,motion:l.motion,gain:{value:.035},sigma:{value:f?.55:.7},fly:l.fly??{value:0},faintFrom:{value:d+E+H},faintKeep:{value:1}},pe=v=>new $({uniforms:{...te,faintFrom:{value:v}},vertexShader:Tr,fragmentShader:Mr,vertexColors:!0,transparent:!0,depthWrite:!1,blending:X}),fe=new Ve(nt(Ke(d,d+E+H)),pe(1e9));fe.frustumCulled=!1,fe.renderOrder=0;let re=new et;re.add(fe);let lt=pe(1e9),ft=pe(0),ct=[];for(let v of Me(0,d)){let T=new Ve(v,lt);T.renderOrder=0,re.add(T)}for(let v of Me(d+E+H,L)){let T=new Ve(v,ft);T.renderOrder=0,re.add(T),ct.push(v)}let ut=[],ie=v=>{let C=document.createElement("canvas");C.width=C.height=128;let x=C.getContext("2d"),y=x.createImageData(128,128),B=v,_=()=>(B=B*16807%2147483647)/2147483647,P=Q=>Array.from({length:(Q+1)*(Q+1)},_),Z=[4,8,16,32].map(Q=>({m:Q,v:P(Q)}));for(let Q=0;Q<128;Q++)for(let de=0;de<128;de++){let Oe=0,be=.55;for(let{m:Y,v:Lt}of Z){let Nt=de/128*Y,ht=Q/128*Y,ye=Math.floor(Nt),se=Math.floor(ht),Ue=Nt-ye,Ye=ht-se,Re=Ue*Ue*(3-2*Ue),Ie=Ye*Ye*(3-2*Ye),ue=(pt,r)=>Lt[r*(Y+1)+pt];Oe+=be*(ue(ye,se)*(1-Re)*(1-Ie)+ue(ye+1,se)*Re*(1-Ie)+ue(ye,se+1)*(1-Re)*Ie+ue(ye+1,se+1)*Re*Ie),be*=.5}let ce=de/128-.5,me=Q/128-.5,ge=Math.max(0,1-(ce*ce+me*me)*4),Le=Math.max(0,Oe-.42)*2.2*ge*ge,Ne=(Q*128+de)*4;y.data[Ne]=y.data[Ne+1]=y.data[Ne+2]=255,y.data[Ne+3]=Math.min(255,Le*255)}x.putImageData(y,0,0);let k=new tt(C);return k.colorSpace=_e,k},G=[3,7,11,19,23,29].map(ie),ze=(v,T,C,x,y,B,_,P)=>{let Z=new Ee({map:G[Math.floor(g()*G.length)],color:y,transparent:!0,depthWrite:!1,fog:!1,blending:_,opacity:B,rotation:g()*Math.PI*2}),k=new xe(Z);k.position.fromArray(a(v,T,C)),k.scale.set(x*(1+g()*.6),x,1),k.renderOrder=P,k.userData.o=B,k.userData.near=_===Tt?[30,95]:[12,55],_!==Tt&&(k.userData.fly=ae),re.add(k),ut.push(k)},De=f?80:98,Ot=f?48:64,ae=[.35,18,70];for(let v=0;v<De;v++){let T=o-1+v/De*(n+1-o)+(g()-.5)*.4,C=Math.max(0,Math.min(1,T/n));ze(T,S()*.3,S()*1.2-1,(26+30*g()+20*C)*(1-.5*st(T)),new A("#9fb3d8").lerp(new A("#dcc3a0"),C**1.6),(.075+.025*C)*(1-.6*st(T)),X,1)}for(let v=0;v<Ot;v++){let T=o+g()*(n-o-6),C=Math.max(0,Math.min(1,T/n));ze(T,(g()<.5?-1:1)*(.15+.45*g()),S()*.8-1,12+22*g()+10*C,new A("#140d08"),.16+.12*g(),Tt,2)}let Be=v=>{te.faintKeep.value=v;for(let T of ct)T.setDrawRange(0,Math.round(T.attributes.position.count*v))};return{group:re,stars:fe,veils:ut,gain:te.gain,thin:Be}}var K=wo.smoothstep,qo=.0036,br="uniform vec3 fogCol; uniform float fogDensity; vec3 fogged(vec3 c, float d) { float f = 1.0 - exp(-fogDensity * fogDensity * d * d); return mix(c, fogCol, f); }",yr=.62,xi=`#define MOTION_DIM ${yr.toFixed(3)}
attribute float size;
uniform float dpr; uniform float scale; uniform float motion;
varying vec3 vColor; varying float vA; varying float vSoft;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0); float d = -mv.z;
  float want = 0.16 * size * scale / d, least = 1.6 * dpr, px = clamp(want, least, 14.0 * dpr * max(1.0, size * 0.4));
  gl_PointSize = px; vSoft = smoothstep(2.5 * dpr, 10.0 * dpr, px); vColor = color;
  float energy = min(1.0, (want / least) * (want / least));
  vA = smoothstep(0.8, 4.0, d) * max(energy, 0.3) * clamp(3.0 * dpr * max(1.0, size) / px, 0.12, 1.0) * exp(-max(d - 160.0, 0.0) * 0.0025);
  // while the camera moves fast the fine grains dim, the near ones most: sliding across many pixels a frame, they are what
  // twinkles; the large soft grains of the glow stay. At rest (motion 0) the picture is as it stands
  float fine = 1.0 - smoothstep(3.6, 4.6, size), nearby = 1.0 - smoothstep(30.0, 140.0, d);
  vA *= 1.0 - MOTION_DIM * motion * fine * mix(0.45, 1.0, nearby);
  gl_Position = projectionMatrix * mv;
}`;var Rr=`
attribute float size; attribute float lit; attribute float glow;
uniform float scale; uniform float routeOn; uniform float time; uniform float level; uniform float dpr;
varying vec3 vColor; varying float vAlpha; varying float vGlow; varying float vDepth;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float d = -mv.z; vDepth = d;
  float on = mix(1.0, mix(0.3, 1.3, lit), routeOn);
  float breathe = 1.0 + (0.05 * sin(time * 1.3 + position.x * 0.7 + position.z * 0.05) + 0.25 * level) * glow;
  // the core has a size in the world, within a few pixels; the sprite is four times the core, for the halo
  float core = clamp(size * scale / d, (1.5 + 1.5 * glow) * dpr, (6.0 + 6.0 * glow) * dpr) * on * breathe;
  gl_PointSize = core * 4.0;
  vColor = mix(color, vec3(1.0, 0.84, 0.55), lit * routeOn * 0.8);
  vAlpha = min(1.0, on) * smoothstep(1.5, 6.0, d);
  vGlow = glow;
  gl_Position = projectionMatrix * mv;
}`,Sr=`
varying vec3 vColor; varying float vAlpha; varying float vGlow; varying float vDepth;
${br}
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  if (r > 1.0) discard;
  float core = 1.0 - smoothstep(0.15, 0.25, r);
  float halo = exp(-r * r * 14.0) * (0.25 + 0.55 * vGlow) + exp(-r * r * 4.0) * 0.08 * vGlow;
  vec3 c = mix(vColor, vec3(1.0), core * 0.3 * vGlow);
  float a = (core + halo) * vAlpha * exp(-fogDensity * fogDensity * vDepth * vDepth * 0.6);
  gl_FragColor = vec4(c * a, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,Cr=`
attribute float alpha; attribute float lit;
uniform float routeOn;
varying vec3 vColor; varying float vAlpha;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float d = -mv.z;
  vColor = mix(color, vec3(1.0, 0.8, 0.5), lit * routeOn);
  vAlpha = alpha * mix(1.0, mix(0.16, 2.6, lit), routeOn) * smoothstep(14.0, 30.0, d) * (1.0 - smoothstep(70.0, 130.0, d));
  gl_Position = projectionMatrix * mv;
}`,_r=`
varying vec3 vColor; varying float vAlpha;
void main() { gl_FragColor = vec4(vColor * vAlpha, vAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,Dt=(a,e=128)=>{let o=document.createElement("canvas");o.width=o.height=e;let n=o.getContext("2d"),p=n.createRadialGradient(e/2,e/2,0,e/2,e/2,e/2);for(let[f,d]of a)p.addColorStop(f,d);n.fillStyle=p,n.fillRect(0,0,e,e);let l=new tt(o);return l.colorSpace=_e,l},Jt=(a,e,o)=>{let n=a.s-e;return n>-1.9&&(o||a.end||n<5.2||e<-.5&&a.s<4.7)};function Ti(a,e,o={}){let n=Io(e,Go),{pos:p,at:l,end:f,levels:d}=n,E=Bo(a),H=E.getContext(),z=H.getExtension("WEBGL_debug_renderer_info"),L=z?H.getParameter(z.UNMASKED_RENDERER_WEBGL):"",N=/swiftshader|llvmpipe|software|basic render/i.test(L),V=o.quality==="low"||N?"low":"high",U=o.pixelRatio??(N?1:Do(V)),D=new yt;D.background=(()=>{let t=document.createElement("canvas");t.width=64,t.height=256;let i=t.getContext("2d"),s=i.createLinearGradient(0,0,0,256);s.addColorStop(0,"#02040a"),s.addColorStop(.5,"#060b16"),s.addColorStop(.62,"#0b1120"),s.addColorStop(1,"#03050b"),i.fillStyle=s,i.fillRect(0,0,64,256);let h=new tt(t);return h.colorSpace=_e,h})();let c=new _o(52,1,.5,900),R=3,g=zt(f),S=new M(...ee(f,0,5.5*R));Oo(E,D,{endDir:new M(...g.along).setY(.25).normalize()}),D.fog=new bt(Ft,qo);let j=V==="high",he=!N&&!o.noBloom?Lo(E,D,c,{samples:o.samples??0,bloom:j}):null,oe=he?.composer??null,Fe=he?.bloom??null,st=new A(Pe.warm),Bt=new A(Pe.cold),nt={fogCol:{value:new A(Ft)},fogDensity:{value:qo}},Me=e.topics.map(t=>t.id),Ke=new Map(Me.map((t,i)=>[t,i])),te=Me.length,pe=new Float32Array(te*3),fe=new Float32Array(te*3),re=new Float32Array(te),lt=new Float32Array(te),ft=new Float32Array(te),ct=new A(Pe.draft),ut=new A(Pe.outline);e.topics.forEach((t,i)=>{pe.set(p.get(t.id),i*3);let s=t.state==="draft"||t.state==="written",h=s?ct.clone():ut.clone().multiplyScalar(.85);fe.set([h.r,h.g,h.b],i*3),re[i]=s?.42:t.kind==="link"?.18:.26,ft[i]=s?1:0});let ie=new Ae;ie.setAttribute("position",new W(pe,3)),ie.setAttribute("color",new W(fe,3)),ie.setAttribute("size",new W(re,1)),ie.setAttribute("lit",new W(lt,1)),ie.setAttribute("glow",new W(ft,1));let G={...nt,dpr:{value:1},scale:{value:300},motion:{value:0},fly:{value:0},routeOn:{value:0},time:{value:0},level:{value:0}},ze=new Ve(ie,new $({uniforms:G,vertexShader:Rr,fragmentShader:Sr,vertexColors:!0,transparent:!0,depthWrite:!1,blending:X}));ze.frustumCulled=!1,ze.renderOrder=3,D.add(ze);let De=jo({onRoad:ee,halfWidth:at,U0:-3.2,end:f,quality:V,uniforms:G});D.add(De.group);let Ot=Dt([[0,"rgba(255,255,255,1)"],[.25,"rgba(255,255,255,.35)"],[.6,"rgba(255,255,255,.06)"],[1,"rgba(255,255,255,0)"]]),ae=14,Be=e.topics.flatMap(t=>t.needs.filter(i=>Math.abs(l.get(i)-l.get(t.id))<3.2).map(i=>[i,t.id])),v=new Float32Array(Be.length*ae*2*3),T=new Float32Array(v.length),C=new Float32Array(Be.length*ae*2),x=new Float32Array(C.length),y=new M,B=new M,_=new M,P=new M,Z=new A(Pe.thread);Be.forEach(([t,i],s)=>{y.fromArray(p.get(t)),B.fromArray(p.get(i));let h=y.distanceTo(B);_.addVectors(y,B).multiplyScalar(.5),_.y+=Math.min(3.5,h*.12);let u=new A().fromArray(fe,Ke.get(t)*3),m=new A().fromArray(fe,Ke.get(i)*3),w=new A;for(let b=0;b<ae;b++)for(let[O,I]of[[0,b/ae],[1,(b+1)/ae]]){let ne=1-I;P.set(ne*ne*y.x+2*ne*I*_.x+I*I*B.x,ne*ne*y.y+2*ne*I*_.y+I*I*B.y,ne*ne*y.z+2*ne*I*_.z+I*I*B.z);let jt=(s*ae+b)*2+O;P.toArray(v,jt*3),w.copy(Z).lerp(u,.25*ne).lerp(m,.35*I),w.toArray(T,jt*3),C[jt]=.22+.18*Math.sin(Math.PI*I)}});let k=new Ae;k.setAttribute("position",new W(v,3)),k.setAttribute("color",new W(T,3)),k.setAttribute("alpha",new W(C,1)),k.setAttribute("lit",new W(x,1));let Q=new bo(k,new $({uniforms:G,vertexShader:Cr,fragmentShader:_r,vertexColors:!0,transparent:!0,depthWrite:!1,blending:X}));Q.frustumCulled=!1,Q.renderOrder=2,D.add(Q);let de=Dt([[0,"rgba(255,252,245,1)"],[.025,"rgba(255,240,210,.95)"],[.07,"rgba(255,214,150,.35)"],[.22,"rgba(255,196,125,.09)"],[.55,"rgba(255,186,115,.025)"],[1,"rgba(255,180,110,0)"]],256),Oe=Dt([...Array(9)].map((t,i)=>[i/8,`rgba(255,255,255,${(Math.exp(-((i/8)**2)*4)*(1-i/8)).toFixed(3)})`]),64),be=new et;for(let t=0;t<0;t++){let i=-1+t/25*(f+1),s=new Ee({map:Oe,transparent:!0,depthWrite:!1,blending:X,fog:!1,opacity:.035+.02*Math.max(0,i/f),color:new A("#5d7bb0").lerp(new A("#c79a6c"),Math.min(1,Math.max(0,i/f))**1.5)}),h=new xe(s);h.position.fromArray(ee(i,(t%3-1)*.5,7)),h.scale.setScalar(44+t%4*8+10*Math.max(0,i/f)),h.userData.o=s.opacity,be.add(h)}for(let t=0;t<0;t++){let i=f*(.45+.11*t),s=new xe(new Ee({map:Oe,transparent:!0,depthWrite:!1,blending:X,fog:!1,opacity:.035,color:new A("#3f5b8f")}));s.position.fromArray(ee(i,(t%2?1:-1)*1.5,26)),s.scale.setScalar(170+30*(t%3)),s.userData.o=.035,be.add(s)}D.add(be);let ce=new xe(new Ee({map:de,transparent:!0,depthWrite:!1,blending:X,fog:!1}));ce.position.copy(S),ce.scale.setScalar(70),D.add(ce);let me=new xe(new Ee({map:de,transparent:!0,depthWrite:!1,blending:X,fog:!1,color:new A(1.1,1,.85)}));me.position.copy(S),me.scale.setScalar(10),D.add(me);let ge=new xe(new Ee({map:Oe,transparent:!0,depthWrite:!1,blending:X,fog:!1,color:new A("#c79a6c"),opacity:.06}));ge.position.copy(S).add(new M(0,12,-30)),ge.scale.setScalar(260),D.add(ge);let Le,Ne=new Promise(t=>{Le=t}),Y=[],Lt={THREE:ot,renderer:E,scene:D,quality:V,tier:()=>r.tier,tierKnown:()=>Ne,base:e.base??"",models:e.models??{},clouds:e.clouds??{}},Nt=Dt([[0,"rgba(255,244,225,1)"],[.12,"rgba(255,220,170,.55)"],[.4,"rgba(255,200,140,.08)"],[1,"rgba(255,190,120,0)"]],64),ht=new Ro(1,1).rotateX(-Math.PI/2);ht.userData.keep=Ot.userData.keep=!0;let ye=0;for(let t of n.stops){let i=t.u,s=zt(i),h=t.end?0:ye++%2?1:-1,u=t.end?S.clone():new M(...ee(i,h*(1+6/at(i)),5)),m=null;m&&(m.position.copy(u),m.scale.setScalar(2.6),D.add(m)),Y.push({...t,side:h,s:i,where:u,yaw:Math.atan2(-s.along[0],-s.along[2]),lamp:m,group:null,loading:!1,update:null,shown:0})}let se=!1;function Ue(t){return t.loading=!0,t.ready=Ye(t)}async function Ye(t){try{let i=await t.load(),s=await i.make(Lt);t.words=t.words??i.WORDS??"";let h=s.group;t.end?(h.position.copy(t.where),h.rotation.y+=t.yaw+(t.turn??0),h.scale.multiplyScalar(R)):h=Ie(t,h),t.mats=[],h.traverse(m=>{for(let w of[m.material].flat())w&&!t.mats.includes(w)&&(w.userData.base=w.opacity,w.userData.wasT=w.transparent,t.mats.push(w))});let u=!(o.reduced||se);h.traverse(m=>{for(let w of[m.material].flat())if(w)for(let b of Object.values(w))b?.isTexture&&E.initTexture(b)}),E.compileAsync&&(await Re(h),u&&(ue(t,0),await Re(h))),t.group=h,t.update=s.update??null,t.approach=s.approach??null,t.complete=s.complete??null,t.dispose=s.dispose,t.born=r.time,t.shown=u?0:1,t.shown<1&&ue(t,0),D.add(h),ke()}catch(i){t.failed=!0,console.warn(`${t.topic}: ${i.message}`)}t.loading=!1}function Re(t){let i=E.getRenderTarget();oe&&E.setRenderTarget(oe.readBuffer);try{return E.compileAsync(t,c,D).catch(()=>{})}finally{E.setRenderTarget(i)}}function Ie(t,i){let s=new et;s.add(i),s.rotation.y=t.yaw+(t.turn??0),s.scale.setScalar((r.w/r.h<.8?t.narrowSize:null)??t.size??1),s.updateMatrixWorld(!0);let h=new qt().setFromObject(s),u=h.getSize(new M),m=Math.max(u.x,u.z)/2,w=new M(...ee(t.s,t.side*(.55+(3+m)/at(t.s)),5));if(t.face){let b=new M(...ee(t.s-.7,0,5));s.rotation.y=Math.atan2(b.x-w.x,b.z-w.z)+(t.turn??0),s.updateMatrixWorld(!0),h.setFromObject(s)}return s.position.set(w.x-(h.min.x+h.max.x)/2,w.y-(h.min.y+h.max.y)/2,w.z-(h.min.z+h.max.z)/2),t.center=w,s}function ue(t,i){for(let s of t.mats){let h=i<1||s.userData.wasT;s.transparent!==h&&(s.transparent=h,s.needsUpdate=!0),s.opacity=(s.userData.base??1)*i}}function pt(t){D.remove(t.group),t.dispose?.(),t.group.traverse(i=>{i.geometry?.userData.keep||i.geometry?.dispose?.();for(let s of[i.material].flat())if(s){for(let h of Object.values(s))h?.isTexture&&!h.userData.keep&&h.dispose();s.dispose?.()}}),t.group=null,t.update=null,t.approach=null,t.complete=null,t.mats=null}let r={s:o.start??-3.2,target:o.start??-3.2,v:0,routeOn:0,routeTarget:0,level:0,hover:-1,running:!1,w:0,h:0,pr:U,time:0,intro:o.reduced?99:0,quality:V,gpu:L,end:f,tier:o.tier??0,gpuMs:null},Zt=new M,Ut=new M,eo=[.12,.5],dt=new M,mt=new M,Xe=new M,Ko=new M(0,1,0),$e=new M,Je=o.first,to=8,Yo=(t,i,s)=>new M(...g.across).multiplyScalar(t).add(new M(0,i,0)).add(new M(...g.along).setY(0).normalize().multiplyScalar(-s)).add(S),gt=(t,i,s)=>Yo(t*R,i*R,s*R),Xo=gt(-30,11,-2),$o=gt(-5,3,-9),Jo=gt(-55,16,-30),Zo=gt(11,5,-9),er=t=>(t=Math.min(1,Math.max(0,t)),1-Math.pow(1-t,4)),vt=new M,oo=new M;function tr(t){let i=t&&Je.narrow?Je.narrow:Je,s=er(r.intro/to),h=Math.max(0,r.intro-to*.6);return vt.fromArray(i.close.eye).lerp($e.fromArray(i.wide.eye),s),oo.fromArray(i.close.look).lerp($e.fromArray(i.wide.look),s),vt.x+=Math.sin(h*.045)*2.2,vt.y+=Math.sin(h*.06)*.6,i.close.fov+(i.wide.fov-i.close.fov)*s}function It(){let t=r.w/r.h<.8,i=r.s,s=ko(i);mt.fromArray(s.eye),Xe.fromArray(s.look);let h=t?68:52;if(Je){let w=1-K(i,-3.2,-.1);if(w>0){let b=tr(t);mt.lerp(vt,w),Xe.lerp(oo,w),h+=(b-h)*w}}let u=0;$e.set(0,0,0);for(let w of Y)if(!w.end&&w.center){let b=w.s-i,O=K(b,-.5,.2)*(1-K(b,1.3,2.2));O>0&&($e.addScaledVector(w.center,O),u+=O)}u>0&&Xe.lerp($e.multiplyScalar(1/u),(t?.9:.45)*Math.min(1,u));let m=K(i,f-(t?7.5:4.2),f+.6);m>0&&(mt.lerp(t?Jo:Xo,m),Xe.lerp(t?Zo:$o,t?Math.min(1,m*2.5):m)),c.position.copy(mt),c.up.copy(Ko),c.lookAt(Xe),(c.fov!==h||c.aspect!==r.w/r.h)&&(c.fov=h,c.aspect=r.w/r.h,c.updateProjectionMatrix())}function kt(){let t=a.clientWidth||innerWidth,i=a.clientHeight||innerHeight;t===r.w&&i===r.h||(r.w=t,r.h=i,r.pr=U,E.setPixelRatio(U),E.setSize(t,i,!1),oe&&(oe.setPixelRatio(U),oe.setSize(t,i)),G.scale.value=i*.9*U,G.dpr.value=U)}let Vt=new St,Se=0,ro=!1,wt=!1,io=[4.5,9],Gt=[1,.45,.3],Et=1,Qt=1/0,ao=0,Ze=!o.reduced&&!o.fixedQuality&&o.tier==null?H.getExtension("EXT_disjoint_timer_query_webgl2"):null,F={gpu:[],dt:[],q:null,done:o.reduced||o.fixedQuality||o.tier!=null};F.done&&Le();function or(t){if(F.done)return;if(F.q&&H.getQueryParameter(F.q,H.QUERY_RESULT_AVAILABLE)&&(H.getParameter(Ze.GPU_DISJOINT_EXT)||F.gpu.push(H.getQueryParameter(F.q,H.QUERY_RESULT)/1e6),H.deleteQuery(F.q),F.q=null),r.time>.6&&F.dt.push(t),(F.gpu.length>=8||!Ze&&F.dt.length>=8)&&(r.time>1.9||ro)||r.time>4){let s=m=>m.slice().sort((w,b)=>w-b)[m.length>>1],h=F.gpu.length>=8?s(F.gpu):null,u=F.dt.length>=8?s(F.dt)*1e3:16.7;r.gpuMs=h,r.tier=h!=null?h>io[1]?2:h>io[0]?1:0:u>30?2:u>19?1:0,F.done=!0,Le(),F.q&&(H.deleteQuery(F.q),F.q=null),r.tier>=2&&(Qt=1)}}function Wt(){Se=0,Vt.update();let t=Math.min(Vt.getDelta(),.1);r.time+=t,wt&&(wt=!1,kt());let i=no(t);or(t),Et>Gt[r.tier]&&(Et=Math.max(Gt[r.tier],Et-t*(1-Gt[r.tier])),De.thin(Et)),U>Qt&&r.time-ao>.2&&(U=Math.max(Qt,U-.25),ao=r.time,r.w=0,wt=!0);let s=Ze&&!F.done&&!F.q&&r.time>.6;s&&(F.q=H.createQuery(),H.beginQuery(Ze.TIME_ELAPSED_EXT,F.q)),so(t),s&&H.endQuery(Ze.TIME_ELAPSED_EXT),r.running&&(!o.reduced||i||Y.some(h=>h.loading))&&(Se=requestAnimationFrame(Wt))}function so(t){oe?oe.render(t):E.render(D,c),o.onFrame?.(r,xt)}function no(t){let i=Math.abs(r.target-r.s)>1e-4||Math.abs(r.v)>1e-4||Math.abs(r.routeTarget-r.routeOn)>.001||!o.reduced;if(o.reduced)r.s=r.target,r.v=0;else{for(let m=t;m>1e-6;m-=1/120){let w=Math.min(m,.008333333333333333),b=3.6*3.6*(r.target-r.s)-2*3.6*r.v;r.v+=b*w,r.s+=r.v*w}r.intro+=t}if(r.routeOn+=(r.routeTarget-r.routeOn)*(o.reduced?1:1-Math.exp(-t*5)),G.routeOn.value=r.routeOn,G.time.value=o.reduced?0:r.time,G.level.value+=(r.level-G.level.value)*.15,It(),c.getWorldDirection(Ut),t>0&&dt.userData){let u=dt.distanceTo(c.position)/t,m=Ut.angleTo(Zt)/t/(c.fov*Math.PI/180),w=o.reduced||se,b=w?0:K(u,8,30),O=w?0:Math.max(b,K(m,eo[0],eo[1])),I=1-Math.exp(-t/.35);G.motion.value+=(O-G.motion.value)*I,r.travel=(r.travel??0)+(b-(r.travel??0))*I}dt.copy(c.position),Zt.copy(Ut),dt.userData=!0;let s=G.fly.value=Je?K(r.s,-3.2,-.1):1;for(let u of[...be.children,...De.veils]){let[m,w]=u.userData.near??[12,55],b=1,O=u.userData.fly;O&&s>0&&(b=1+(O[0]-1)*s,m+=(O[1]-m)*s,w+=(O[2]-w)*s),u.material.opacity=u.userData.o*b*K(u.position.distanceTo(c.position),m,w),u.visible=u.material.opacity>1e-4}ce.material.opacity=(1-.6*s)*(1-K(r.s,f-9,f-4)),me.material.opacity=.25*(1-.7*s)*(1-K(r.s,f-9,f-4)),ge.material.opacity=.06*(1-K(r.s,f-8,f-2)),ce.scale.setScalar(70-40*K(r.s,f-10,f-2));for(let u of[ce,me,ge])u.visible=u.material.opacity>1e-4;let h=o.reduced?0:r.time;for(let u of Y){let m=Jt(u,r.s,V==="high");if(m&&!u.group&&!u.loading&&!u.failed&&Ue(u),!m&&u.group&&!u.end&&pt(u),u.group){u.shown<1&&(u.shown=Math.min(1,(r.time-u.born)/.8));let w=u.s-r.s,b=u.end?1:K(w,-.7,-.15)*(1-K(w,1.15,1.65)),O=u.shown*b;if(Math.abs(O-(u.fade??-1))>.004&&(ue(u,O),u.fade=O),u.approach?.(u.s-r.s,O,r.travel??0),u.group.visible=O>.02,u.s-r.s<5.2||!u.ran){let I=u.end?se||o.reduced?Math.max(h,3):u.clock=u.ran?u.clock+t:Math.max(h,3):h;u.update?.(I,t,r),u.ran=!0}}if(u.lamp){let w=.6*(1-(u.group?u.shown:0));u.lamp.material.opacity=w,u.lamp.visible=w>.01}}return i}function rr(t){let i=new qt().setFromObject(t),s=new M,h=1/0,u=-1/0,m=1/0,w=-1/0;for(let b=0;b<8;b++){if(s.set(b&1?i.max.x:i.min.x,b&2?i.max.y:i.min.y,b&4?i.max.z:i.min.z).project(c),s.z>1)return null;let O=(s.x+1)/2*r.w,I=(1-s.y)/2*r.h;h=Math.min(h,O),u=Math.max(u,O),m=Math.min(m,I),w=Math.max(w,I)}return{x0:h,x1:u,y0:m,y1:w}}function ke(){!Se&&(r.running||o.reduced)&&(Se=requestAnimationFrame(Wt))}let Ce=new M;function xt(t){return Ce.fromArray(pe,t*3).project(c),Ce.z<1&&Ce.z>-1?[(Ce.x+1)/2*r.w,(1-Ce.y)/2*r.h,Ce.z]:null}function ir(t,i,s=22){let h=-1,u=s*s;for(let m=0;m<te;m++){let w=xt(m);if(!w)continue;let b=(w[0]-t)**2+(w[1]-i)**2,O=c.position.distanceTo(Ce.fromArray(pe,m*3));O<2.5||O>260||b<u&&(u=b,h=m)}return h<0?null:{id:Me[h],at:xt(h)}}function ar(t){let i=t?Ke.get(t):-1;i!==r.hover&&(r.hover>=0&&(re[r.hover]/=1.8),i>=0&&(re[i]*=1.8),r.hover=i,ie.attributes.size.needsUpdate=!0,ke())}function sr(t){let i=new Set(t?.topics??[]);for(let s=0;s<te;s++)lt[s]=i.has(Me[s])?1:0;Be.forEach(([s,h],u)=>{let m=i.has(s)&&i.has(h)?1:0;for(let w=0;w<ae*2;w++)x[u*ae*2+w]=m}),ie.attributes.lit.needsUpdate=!0,k.attributes.lit.needsUpdate=!0,r.routeTarget=t?1:0,ke()}return kt(),It(),{plan:n,objects:Y,camera:c,state:r,endAt:S,renderer:E,world:D,pick:ir,project:xt,setHover:ar,setRoute:sr,screenBox:rr,end:f,resize:()=>{wt=!0,ke()},setProgress(t,i=!1){r.target=t,i&&(r.s=t,r.v=0),t>-3.2+.01&&(ro=!0),ke()},setLevel(t){r.level=t},async capture(t,i,s=1/30,h=null,u=99){se=!0,F.done||(F.done=!0,Le()),kt(),r.s=r.target=t,r.v=0,r.time=i,r.intro=u;for(let m of Y)!Jt(m,t,V==="high")&&m.group&&!m.end&&pt(m);await Promise.all(Y.filter(m=>Jt(m,t,V==="high")).map(m=>m.group?null:m.loading?m.ready:Ue(m))),await Promise.all(Y.map(m=>m.group&&m.complete?.(m.s-t)));for(let m of Y)m.group&&m.shown<1&&(m.shown=1,ue(m,1));no(s),r.s=t,r.v=0,r.intro=u,It(),h&&(h(c,ot),c.updateMatrixWorld()),so(s)},start(){r.running||(r.running=!0,Vt.update(),ke())},stop(){r.running=!1,Se&&cancelAnimationFrame(Se),Se=0},renderOnce(){r.running=!1,Wt()},get bloom(){return!!oe&&j&&!!Fe?.enabled},dispose(){this.stop(),E.dispose()}}}export{Ti as createScene};
