import{$ as Li,A as H,B as Ct,C as _t,D as ei,E as Q,F as ti,G as ze,H as Ee,I as we,J as zi,K as ne,L as Fi,O as Di,P as Ge,Q as ot,R as Bi,b as xi,d as Ti,da as Fe,e as Rt,ea as J,f as $,fa as Oi,g as bi,ga as ii,h as Mi,i as yi,ia as Ni,j as St,ja as Ui,k as Ri,ka as ki,l as Si,la as Ii,m as Ci,ma as At,n as ge,na as Ht,o as Pe,oa as Vi,p as _i,pa as Gi,qa as at,r as Ai,s as q,ta as Qi,u as M,v as Hi,w as ve,y as Pi,z as rt}from"./chunk-XTKQ423W.js";import"./chunk-PZIIQEWS.js";var Pt=class extends _t{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new Bi;e.deleteAttribute("uv");let i=new ii({side:xi}),l=new ii,p=new ki(16777215,900,28,2);p.position.set(.418,16.199,.3),this.add(p);let f=new ne(e,i);f.position.set(-.757,13.219,.717),f.scale.set(31.713,28.305,28.591),this.add(f);let c=new Fi(e,l,6),d=new Pi;d.position.set(-10.906,2.009,1.846),d.rotation.set(0,-.195,0),d.scale.set(2.328,7.905,4.651),d.updateMatrix(),c.setMatrixAt(0,d.matrix),d.position.set(-5.607,-.754,-.758),d.rotation.set(0,.994,0),d.scale.set(1.97,1.534,3.955),d.updateMatrix(),c.setMatrixAt(1,d.matrix),d.position.set(6.167,.857,7.803),d.rotation.set(0,.561,0),d.scale.set(3.927,6.285,3.687),d.updateMatrix(),c.setMatrixAt(2,d.matrix),d.position.set(-2.017,.018,6.124),d.rotation.set(0,.333,0),d.scale.set(2.002,4.566,2.064),d.updateMatrix(),c.setMatrixAt(3,d.matrix),d.position.set(2.291,-.756,-2.621),d.rotation.set(0,-.286,0),d.scale.set(1.546,1.552,1.496),d.updateMatrix(),c.setMatrixAt(4,d.matrix),d.position.set(-2.193,-.369,-5.547),d.rotation.set(0,.516,0),d.scale.set(3.875,3.487,2.986),d.updateMatrix(),c.setMatrixAt(5,d.matrix),this.add(c);let w=new ne(e,Qe(50));w.position.set(-16.116,14.37,8.208),w.scale.set(.1,2.428,2.739),this.add(w);let z=new ne(e,Qe(50));z.position.set(-16.109,18.021,-8.207),z.scale.set(.1,2.425,2.751),this.add(z);let D=new ne(e,Qe(17));D.position.set(14.904,12.198,-1.832),D.scale.set(.15,4.265,6.331),this.add(D);let k=new ne(e,Qe(43));k.position.set(-.462,8.89,14.52),k.scale.set(4.38,5.441,.088),this.add(k);let B=new ne(e,Qe(20));B.position.set(3.235,11.486,-12.541),B.scale.set(2.5,2,.1),this.add(B);let I=new ne(e,Qe(100));I.position.set(0,20,0),I.scale.set(1,.1,1),this.add(I)}dispose(){let e=new Set;this.traverse(i=>{i.isMesh&&(e.add(i.geometry),e.add(i.material))});for(let i of e)i.dispose()}};function Qe(s){return new Ni({color:0,emissive:16777215,emissiveIntensity:s})}var We={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};var Z=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},yr=new Ii(-1,1,1,-1,0,1),ri=class extends ze{constructor(){super(),this.setAttribute("position",new ti([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ti([0,2,0,0,2,0],2))}},Rr=new ri,xe=class{constructor(e){this._mesh=new ne(Rr,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,yr)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var je=class extends Z{constructor(e,i="tDiffuse"){super(),this.textureID=i,this.uniforms=null,this.material=null,e instanceof J?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=Fe.clone(e.uniforms),this.material=new J({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new xe(this.material)}render(e,i,l){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=l.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var st=class extends Z{constructor(e,i){super(),this.scene=e,this.camera=i,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,i,l){let p=e.getContext(),f=e.state;f.buffers.color.setMask(!1),f.buffers.depth.setMask(!1),f.buffers.color.setLocked(!0),f.buffers.depth.setLocked(!0);let c,d;this.inverse?(c=0,d=1):(c=1,d=0),f.buffers.stencil.setTest(!0),f.buffers.stencil.setOp(p.REPLACE,p.REPLACE,p.REPLACE),f.buffers.stencil.setFunc(p.ALWAYS,c,4294967295),f.buffers.stencil.setClear(d),f.buffers.stencil.setLocked(!0),e.setRenderTarget(l),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),f.buffers.color.setLocked(!1),f.buffers.depth.setLocked(!1),f.buffers.color.setMask(!0),f.buffers.depth.setMask(!0),f.buffers.stencil.setLocked(!1),f.buffers.stencil.setFunc(p.EQUAL,1,4294967295),f.buffers.stencil.setOp(p.KEEP,p.KEEP,p.KEEP),f.buffers.stencil.setLocked(!0)}},zt=class extends Z{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var Ft=class{constructor(e,i){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),i===void 0){let l=e.getSize(new q);this._width=l.width,this._height=l.height,i=new ve(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:ge}),i.texture.name="EffectComposer.rt1"}else this._width=i.width,this._height=i.height;this.renderTarget1=i,this.renderTarget2=i.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new je(We),this.copyPass.material.blending=Ti,this.timer=new Ht}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,i){this.passes.splice(i,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let i=this.passes.indexOf(e);i!==-1&&this.passes.splice(i,1)}isLastEnabledPass(e){for(let i=e+1;i<this.passes.length;i++)if(this.passes[i].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let i=this.renderer.getRenderTarget(),l=!1;for(let p=0,f=this.passes.length;p<f;p++){let c=this.passes[p];if(c.enabled!==!1){if(c.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(p),c.render(this.renderer,this.writeBuffer,this.readBuffer,e,l),c.needsSwap){if(l){let d=this.renderer.getContext(),w=this.renderer.state.buffers.stencil;w.setFunc(d.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),w.setFunc(d.EQUAL,1,4294967295)}this.swapBuffers()}st!==void 0&&(c instanceof st?l=!0:c instanceof zt&&(l=!1))}}this.renderer.setRenderTarget(i)}reset(e){if(e===void 0){let i=this.renderer.getSize(new q);this._pixelRatio=this.renderer.getPixelRatio(),this._width=i.width,this._height=i.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,i){this._width=e,this._height=i;let l=this._width*this._pixelRatio,p=this._height*this._pixelRatio;this.renderTarget1.setSize(l,p),this.renderTarget2.setSize(l,p);for(let f=0;f<this.passes.length;f++)this.passes[f].setSize(l,p)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Dt=class extends Z{constructor(e,i,l=null,p=null,f=null){super(),this.scene=e,this.camera=i,this.overrideMaterial=l,this.clearColor=p,this.clearAlpha=f,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new H}render(e,i,l){let p=e.autoClear;e.autoClear=!1;let f,c;this.overrideMaterial!==null&&(c=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(f=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:l),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(f),this.overrideMaterial!==null&&(this.scene.overrideMaterial=c),e.autoClear=p}};var Wi={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new H(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};var qe=class s extends Z{constructor(e,i=1,l,p){super(),this.strength=i,this.radius=l,this.threshold=p,this.resolution=e!==void 0?new q(e.x,e.y):new q(256,256),this.clearColor=new H(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let f=Math.round(this.resolution.x/2),c=Math.round(this.resolution.y/2);this.renderTargetBright=new ve(f,c,{type:ge}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let D=0;D<this.nMips;D++){let k=new ve(f,c,{type:ge});k.texture.name="UnrealBloomPass.h"+D,k.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(k);let B=new ve(f,c,{type:ge});B.texture.name="UnrealBloomPass.v"+D,B.texture.generateMipmaps=!1,this.renderTargetsVertical.push(B),f=Math.round(f/2),c=Math.round(c/2)}let d=Wi;this.highPassUniforms=Fe.clone(d.uniforms),this.highPassUniforms.luminosityThreshold.value=p,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new J({uniforms:this.highPassUniforms,vertexShader:d.vertexShader,fragmentShader:d.fragmentShader}),this.separableBlurMaterials=[];let w=[6,10,14,18,22];f=Math.round(this.resolution.x/2),c=Math.round(this.resolution.y/2);for(let D=0;D<this.nMips;D++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(w[D])),this.separableBlurMaterials[D].uniforms.invSize.value=new q(1/f,1/c),f=Math.round(f/2),c=Math.round(c/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=i,this.compositeMaterial.uniforms.bloomRadius.value=.1;let z=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=z,this.bloomTintColors=[new M(1,1,1),new M(1,1,1),new M(1,1,1),new M(1,1,1),new M(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Fe.clone(We.uniforms),this.blendMaterial=new J({uniforms:this.copyUniforms,vertexShader:We.vertexShader,fragmentShader:We.fragmentShader,premultipliedAlpha:!0,blending:$,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new H,this._oldClearAlpha=1,this._basic=new zi,this._fsQuad=new xe(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,i){let l=Math.round(e/2),p=Math.round(i/2);this.renderTargetBright.setSize(l,p);for(let f=0;f<this.nMips;f++)this.renderTargetsHorizontal[f].setSize(l,p),this.renderTargetsVertical[f].setSize(l,p),this.separableBlurMaterials[f].uniforms.invSize.value=new q(1/l,1/p),l=Math.round(l/2),p=Math.round(p/2)}render(e,i,l,p,f){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let c=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),f&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=l.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=l.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let d=this.renderTargetBright;for(let w=0;w<this.nMips;w++)this._fsQuad.material=this.separableBlurMaterials[w],this.separableBlurMaterials[w].uniforms.colorTexture.value=d.texture,this.separableBlurMaterials[w].uniforms.direction.value=s.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[w]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[w].uniforms.colorTexture.value=this.renderTargetsHorizontal[w].texture,this.separableBlurMaterials[w].uniforms.direction.value=s.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[w]),e.clear(),this._fsQuad.render(e),d=this.renderTargetsVertical[w];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,f&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(l),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=c}_getSeparableBlurMaterial(e){let i=[],l=e/3;for(let p=0;p<e;p++)i.push(.39894*Math.exp(-.5*p*p/(l*l))/l);return new J({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new q(.5,.5)},direction:{value:new q(.5,.5)},gaussianCoefficients:{value:i}},vertexShader:`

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

				}`})}_getCompositeMaterial(e){return new J({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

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

				}`})}};qe.BlurDirectionX=new q(1,0);qe.BlurDirectionY=new q(0,1);var nt={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};var Bt=class extends Z{constructor(){super(),this.isOutputPass=!0,this.uniforms=Fe.clone(nt.uniforms),this.material=new Oi({name:nt.name,uniforms:this.uniforms,vertexShader:nt.vertexShader,fragmentShader:nt.fragmentShader}),this._fsQuad=new xe(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,i,l){this.uniforms.tDiffuse.value=l.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Hi.getTransfer(this._outputColorSpace)===_i&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===bi?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Mi?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===yi?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===St?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Si?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Ci?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Ri&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Sr="#02040a",Lt=198156,Te={warm:"#ffd590",end:"#ffc98a",gold:"#d9a55a",goldLine:"#e2b36b",steel:"#98a2ae",cold:"#bcd4ff",coldLine:"#5a7aa6",draft:"#ffc870",guide:"#a6e3b0",outline:"#9fb6d6",thread:"#4e6d99"};function oi(s){let e=Math.min(globalThis.devicePixelRatio||1,2);return s==="low"?Math.min(e,1.5):e}function ji(s){let e=new Gi({canvas:s,antialias:!1,alpha:!1,powerPreference:"high-performance"});return e.setClearColor(new H(Sr),1),e.toneMapping=St,e.toneMappingExposure=1.05,e.outputColorSpace=Pe,e.localClippingEnabled=!0,e}function qi(s,e,{endDir:i=new M(0,.35,-1)}={}){let l=new Vi(s);e.environment=l.fromScene(new Pt,.04).texture,e.environmentIntensity=.55,l.dispose(),e.fog=new Ct(Lt,.0035);let p=new At(16773597,2);p.position.set(-6,10,6);let f=new At(10405119,1.2);f.position.set(8,3,-10);let c=new At(new H(Te.end),1.3);return c.position.copy(i).normalize().multiplyScalar(20),e.add(p,p.target,f,f.target,c,c.target),{key:p,rim:f,end:c}}function Ki(s,e,i,{samples:l=0,bloom:p=!0}={}){let f=new ve(1,1,{type:ge,samples:s.capabilities.isWebGL2?l:0}),c=new Ft(s,f);c.addPass(new Dt(e,i)),c.addPass(new je({uniforms:{tDiffuse:{value:null}},vertexShader:"varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:"uniform sampler2D tDiffuse; varying vec2 vUv; void main() { vec4 c = texture2D(tDiffuse, vUv); bool bad = any(isnan(c)) || any(isinf(c)); gl_FragColor = bad ? vec4(0.0) : min(c, vec4(64.0)); }"}));let d=p?new qe(new q(256,256),.32,.35,.9):null;return d&&c.addPass(d),c.addPass(new Bt),{composer:c,bloom:d}}var Cr={M:0,C:-.32,Q:-.55,P:.04,T:-.7,F:-.3,H:-.16,A:.3,D:.72,X:.58,R:.88,S:.45,G:-.9,L:.12},_r=s=>Cr[s]??0,Xi=31;function ai(s){let i=((p,f,c)=>{let d=Math.min(1,Math.max(0,(c-p)/(f-p)));return d*d*(3-2*d)})(8,16,s),l=i*Math.max(4,10-.2*s)*Math.cos(.5*(s-Xi));return[14*Math.sin(.24*s)+1.5*s+1.5*i*(s-8)+l,.1*s+.6*Math.sin(.35*s),-s*12]}var lt=s=>15-6*Math.min(1,Math.max(0,s/28));function Ot(s){let e=ai(s-.01),i=ai(s+.01),l=[i[0]-e[0],i[1]-e[1],i[2]-e[2]],p=Math.hypot(l[0],l[2]);return{along:l.map(f=>f/Math.hypot(...l)),across:[-l[2]/p,0,l[0]/p]}}function ee(s,e=0,i=0){let l=ai(s),{across:p}=Ot(s),f=lt(s)*e;return[l[0]+p[0]*f,l[1]+i,l[2]+p[2]*f]}var Yi=s=>{let e=2166136261;for(let i of s)e=Math.imul(e^i.charCodeAt(0),16777619);return(e>>>0)%1e5/1e5};function $i(s,e=[]){let i=new Map(s.topics.map(u=>[u.id,u.depth])),l=Math.max(...s.topics.map(u=>u.depth)),p=new Map;for(let u of e)if(!u.end){let R=i.get(u.topic);if(R==null)throw new Error(`stop ${u.topic}: no such topic`);p.set(R,[...p.get(R)??[],u])}let f=[],c=0;for(let u=0;u<=l;u++){let R=p.get(u)?.length??0,g=Math.max(R,1.5);f.push({depth:u,from:c,to:c+g,n:R}),c+=g}let d=c+1.6;Xi=d;let w=new Map;for(let[u,R]of p)R.forEach((g,S)=>w.set(g,f[u].from+(f[u].to-f[u].from-R.length)/2+S+.55));let z=e.map(u=>({...u,u:u.end?d:w.get(u)})),D=new Map,k=new Map,B=new Map,I=new Map(z.filter(u=>!u.end).map(u=>[u.topic,u]));for(let u of s.topics){let R=f[u.depth],g=I.get(u.id),S=g?g.u-.3:R.from+(R.to-R.from)*(.08+.84*Yi(u.id)),j=Math.max(-.92,Math.min(.92,_r(u.track)+(Yi(`${u.id}v`)-.5)*.16));D.set(u.id,S),B.set(u.id,j),k.set(u.id,ee(S,j,.35))}let L=[];for(let u of["BSc","MSc","PhD"]){let R=f.find(g=>{let S=s.topics.filter(j=>j.depth===g.depth);return S.filter(j=>j.level===u).length*2>S.length});R&&!L.some(g=>g.u>=R.from)&&L.push({name:u,u:u==="BSc"?.4:R.from-.1})}let O=(u,R)=>s.topics.every(g=>Math.abs(D.get(g.id)-u)>R||Math.abs(B.get(g.id))>.7);for(let u of L){u.length=Ar(u.u+.5);let R=u.length/12/2+.06;u.mark=u.u+.5;for(let g=0;g<1.6;g+=.05){if(O(u.u+.5+g,R)){u.mark=u.u+.5+g;break}if(O(u.u+.5-g,R)&&g<.3){u.mark=u.u+.5-g;break}}for(let g of s.topics){let S=B.get(g.id);if(Math.abs(D.get(g.id)-u.mark)>R||Math.abs(S)>.7)continue;let j=(S<0?-1:1)*.82;B.set(g.id,j),k.set(g.id,ee(D.get(g.id),j,.35))}}return{pos:k,at:D,stops:z,end:d,levels:L,bins:f}}var Ar=s=>12*(.62+2.4*Math.min(1,Math.max(0,s/20))**1.5);function Ji(s){return{eye:ee(s-1.2,-.1,8.5),look:ee(s+1.5,.12,1.6)}}function si(s,e,i,l){let p=e&&Math.abs(e-s*i)<1.5?e:Math.round(s*i);return Math.max(1,Math.round(p*l/i))}var Hr=[{topic:"M1",file:"vectors",side:-1,gap:3,h:4.5,size:1.6,turn:-.5,load:()=>import("./vectors-EVVHV4BM.js")},{topic:"M2",file:"projection",side:1,gap:4,h:4,size:1.6,turn:-.4,load:()=>import("./projection-2A4ID7RD.js")},{topic:"M3",file:"field",side:-1,gap:9,h:1.5,size:1.5,turn:.5,load:()=>import("./field-UUZ7FG3Q.js")},{topic:"M4",file:"fourier",side:1,gap:4,h:4,size:1.6,turn:-.45,load:()=>import("./fourier-NOXA4N4F.js")},{topic:"M7",file:"galton",side:-1,gap:10,h:2,size:1.7,turn:.45,load:()=>import("./galton-V5K2FU2B.js")},{topic:"C1",file:"pendulum",side:1,gap:3,h:2.5,size:1.6,turn:-.45,load:()=>import("./pendulum-OTLP2QSJ.js")},{topic:"S2",file:"likelihood",side:1,gap:4,h:4,size:1.6,turn:-.4,load:()=>import("./likelihood-DKRCQUVG.js")},{topic:"S8",file:"sampling",side:1,gap:4,h:4,size:1.6,turn:-.4,load:()=>import("./sampling-H3YWFYYO.js")},{topic:"Q1",file:"sterngerlach",side:-1,gap:7,h:2.5,size:1.6,turn:.5,load:()=>import("./sterngerlach-CQDXNDPI.js")},{topic:"C2",file:"lightcone",side:1,gap:4,h:3,size:1.6,turn:-.4,load:()=>import("./lightcone-EXEWFDHV.js")},{topic:"C3",file:"emwave",side:-1,gap:3,h:3.5,size:1.6,turn:.6,load:()=>import("./emwave-CY4U6K6R.js")},{topic:"Q2",file:"orbital",side:1,gap:4,h:4.5,size:1.5,turn:0,load:()=>import("./orbital-MJIDSMJL.js")},{topic:"S3",file:"testing",side:1,gap:4,h:4,size:1.6,turn:-.4,load:()=>import("./testing-OW73ATG2.js")},{topic:"Q4",file:"bloch",side:-1,gap:7,h:4,size:1.4,turn:.4,load:()=>import("./bloch-PAPW3NHG.js")},{topic:"X1",file:"dipole",side:1,gap:4,h:3.5,size:1.4,narrowSize:1.15,turn:-.3,load:()=>import("./dipole-SO4RLC4N.js")},{topic:"S5",file:"nuisance",side:1,gap:4,h:4,size:1.6,turn:-.4,load:()=>import("./nuisance-VBHXE6AV.js")},{topic:"P2",file:"decay",side:-1,gap:4,h:4,size:1.7,turn:.4,load:()=>import("./decay-W5ZWDTUQ.js")},{topic:"P4",file:"multiplet",side:1,gap:4,h:4,size:1.5,turn:-.4,load:()=>import("./multiplet-WCGJ6UUA.js")},{topic:"P3",file:"feynman",side:-1,gap:4,h:4,size:1.5,turn:.45,load:()=>import("./feynman-ZBILEP3E.js")},{topic:"X2",file:"ring",side:1,gap:6,h:2,size:2,turn:-.3,load:()=>import("./ring-NDCH37RA.js")},{topic:"S6",file:"massfit",side:-1,gap:4,h:4,size:1.6,turn:.45,load:()=>import("./massfit-PVYKKQ7S.js")},{topic:"A1",file:"dalitz",side:1,gap:4,h:4.5,size:1.6,turn:-.5,load:()=>import("./dalitz-EBOOGGE7.js")},{topic:"H2",file:"argand",side:-1,gap:4,h:4,size:1.5,turn:.45,load:()=>import("./argand-N6E3RPCD.js")},{topic:"R2",file:"kalman",side:1,gap:4,h:4,size:1.6,turn:-.4,load:()=>import("./kalman-FHJUHSNR.js")},{topic:"R4",file:"pid",side:1,gap:4,h:4,size:1.6,turn:-.4,load:()=>import("./pid-GMUV2WXV.js")},{topic:"P8",file:"higgs",side:-1,gap:4,h:3,size:1.6,turn:.4,load:()=>import("./higgs-LB7WL5DO.js")},{topic:"F1",file:"triangle",side:1,gap:4,h:4.5,size:1.3,turn:-.4,load:()=>import("./triangle-X7ORMXK6.js")},{topic:"R3",file:"vertices",side:1,gap:4,h:4,size:1.6,turn:-.4,load:()=>import("./vertices-BA2DTSOX.js")},{topic:"F2",file:"mixing",side:1,gap:4,h:4,size:1.6,turn:-.4,load:()=>import("./mixing-3XHE2CWZ.js")},{topic:"H3",file:"pentaquark",side:-1,gap:4,h:4.5,size:1.4,turn:.4,load:()=>import("./pentaquark-XD2ZKFZP.js")},{topic:"D7",file:"detector",end:!0,load:()=>import("./detector-TJQASH2P.js"),words:"The LHCb detector with a drawn collision: B\u207A \u2192 J/\u03C8 K\u207A, the J/\u03C8 decaying to two muons."}],Zi={vectors:{size:2.7,turn:-.5,tuned:-1},projection:{size:2.2,turn:-.35},pendulum:{size:2,turn:-.45},likelihood:{size:2.4,turn:-.35},sampling:{size:1.8,turn:.4,face:!0},orbital:{size:2.2,turn:0},testing:{size:1.8,turn:0,face:!0},dipole:{size:2.3,turn:-.3},nuisance:{size:1.7,turn:0,face:!0},dalitz:{size:1.5,turn:[.15,.55],face:!0},kalman:{size:1.7,turn:-.5},pid:{size:1.9,turn:0,face:!0},triangle:{size:1.5,turn:-.4},vertices:{size:2,turn:0,face:!0}},er=Hr.filter(s=>s.end||Zi[s.file]).map(s=>s.end?s:{...s,...Zi[s.file],side:1});function Pr(s){let e=s/100,i=c=>Math.min(255,Math.max(0,c))/255,l=e<=66?1:i(329.698727446*(e-60)**-.1332047592),p=e<=66?i(99.4708025861*Math.log(e)-161.1195681661):i(288.1221695283*(e-60)**-.0755148492),f=e>=66?1:e<=19?0:i(138.5177312231*Math.log(e-10)-305.0447927307);return[l,p,f]}function zr(s,e){return s<.58?3300+2200*e:s<.88?5500+1700*e:s<.97?7200+3500*e:10700+14e3*e*e}var Fr=s=>{let e=Math.max(0,Math.min(1,s));return e*e*(3-2*e)};function Dr(s){return Math.min(400,(1-s*.9975)**-1.33)}var tr=[.736,.829,1],Br=[1,.886,.727],ir=[.8,.5],Lr=.17,Or=30,Nr=`#define FLY_FLOOR ${Lr.toFixed(3)}
#define FLY_NEAR ${Or.toFixed(1)}
attribute float lum; attribute float far;
uniform float dpr; uniform float motion; uniform float gain; uniform float sigma; uniform float fly; uniform float faintFrom; uniform float faintKeep;
varying vec3 vColor; varying float vCore; varying float vHalf; varying float vSigma; varying float vNorm;
${Qi}
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0); float d = -mv.z;
  // the spread of a star on the screen: a gaussian core at least 0.7 buffer pixels wide (sigma) for every star, so a star
  // keeps its brightness wherever it falls between pixels and does not twinkle as it moves; on a screen of higher pixel
  // ratio 0.45 CSS pixels (fine(), common.js). The brightest get a glare up to about 7 CSS pixels across. The core carries
  // the light the star had as a 2.2-pixel spot, so its light is unchanged whatever its spread
  float b = log2(1.0 + lum) / log2(401.0), was = (2.0 + 5.0 * b * b * b) * dpr;
  // a weaker GPU draws a share (faintKeep) of the faint crowd, each of them with the light of 1 / faintKeep of them, so the glow
  // they make together is as it was, and a spread wider by faintKeep^-1/4: wider still would make them a mottled haze, narrower
  // single bright grains (see thin)
  float keep = gl_VertexID >= int(faintFrom) ? faintKeep : 1.0;
  vSigma = max(0.7, sigma * fine(dpr)) * pow(keep, -0.25); float size = max(was, 6.0 * vSigma); gl_PointSize = size; vHalf = 0.5 * size;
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
}`,Ur=`
varying vec3 vColor; varying float vCore; varying float vHalf; varying float vSigma; varying float vNorm;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0; float r2 = dot(c, c); if (r2 > 1.0) discard;
  // the gaussian core in pixels, with a faint wider glare for the bright ones
  float rp = sqrt(r2) * vHalf, a = vNorm * exp(-rp * rp / (2.0 * vSigma * vSigma)) + vCore * 0.12 * exp(-r2 * 1.6);
  gl_FragColor = vec4(vColor * a, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;function rr({onRoad:s,halfWidth:e,U0:i,end:l,quality:p,uniforms:f}){let c=p==="low",d=c?4e4:64e3,w=c?9e3:24e3,z=c?7e3:16e3,D=c?3e5:56e4,k=d+w+z+D,B=new Float32Array(k*3),I=new Float32Array(k*3),L=new Float32Array(k),O=new Float32Array(k),u=new Float32Array(k),R=17,g=()=>(R=R*16807%2147483647)/2147483647,S=()=>Math.sqrt(-2*Math.log(1-g()))*Math.cos(2*Math.PI*g()),j=l+2-(i-3),he=new M(...s((i+l)/2,0,0)),oe=new M(...s(l,0,0)).distanceTo(new M(...s(i,0,0))),De=(v,b,C,T=0,_=0)=>{let N=Pr(b),A=_**1.6;for(let F=0;F<3;F++)I[v*3+F]=C*(N[F]*(1-T)+T*(tr[F]+(Br[F]-tr[F])*A))},ft=v=>Fr((v-(l-8))/7),Ut=()=>{for(;;){let v=i-3+Math.pow(g(),.9)*j;if(g()>.93*ft(v))return v}};for(let v=0;v<k;v++){let b=zr(g(),g()),C=Dr(g());if(v>=d+w+z){let T=Ut(),_=S()*(g()<.75?.3:1),N=S()*1.6-1.5;u[v]=T,B.set(s(T+(g()-.5)*.08,_,N*(1+.6*Math.max(0,T/l))),v*3);let A=Math.max(0,Math.min(1,T/l));De(v,b*(1-.2*A),1,ir[0],A),L[v]=(2+2.8*g())*(c?1.25:1)}else if(v<d){let T=Ut(),_=g()<.68;u[v]=T;let N=_?S()*.24:S()*1.1+Math.sign(g()-.5)*Math.abs(S())*1.6*g(),A=(_?S()*1.4:S()*4.5+S()*3*g())-1.5;B.set(s(T+(g()-.5)*.08,N,A*(1+.6*Math.max(0,T/l))),v*3);let F=Math.max(0,Math.min(1,T/l));De(v,b*(1-.18*F),_?1:.8,_?ir[1]:0,F),L[v]=C*(_?.75:.65)}else if(v<d+w){let T=new M(S(),S()*.45,S()).multiplyScalar(oe*.55).add(he);T.distanceTo(he)<30&&T.multiplyScalar(1.5),B.set([T.x,T.y,T.z],v*3),De(v,b,.75),L[v]=C}else{let T=g()*2-1,_=g()*2*Math.PI,N=Math.sqrt(1-T*T),A=700+g()*120;B.set([he.x+A*N*Math.cos(_),he.y+A*T,he.z+A*N*Math.sin(_)],v*3),De(v,b,.7),L[v]=C,O[v]=1}}let ct=v=>{let b=v.length,C=new Float32Array(b*3),T=new Float32Array(b*3),_=new Float32Array(b),N=new Float32Array(b);for(let F=0;F<b;F++){let K=v[F];C.set(B.subarray(K*3,K*3+3),F*3),T.set(I.subarray(K*3,K*3+3),F*3),_[F]=L[K],N[F]=O[K]}let A=new ze;return A.setAttribute("position",new Q(C,3)),A.setAttribute("color",new Q(T,3)),A.setAttribute("lum",new Q(_,1)),A.setAttribute("far",new Q(N,1)),A.computeBoundingSphere(),A},be=(v,b)=>{let C=[];for(let T=v;T<b;T++){let _=Math.max(0,Math.floor(u[T]-(i-3)));(C[_]??(C[_]=[])).push(T)}return C.filter(Boolean).map(ct)},Ye=(v,b)=>Array.from({length:b-v},(C,T)=>v+T),te={dpr:f.dpr,motion:f.motion,gain:{value:.035},sigma:{value:c?.55:.7},fly:f.fly??{value:0},faintFrom:{value:d+w+z},faintKeep:{value:1}},pe=v=>new J({uniforms:{...te,faintFrom:{value:v}},vertexShader:Nr,fragmentShader:Ur,vertexColors:!0,transparent:!0,depthWrite:!1,blending:$}),le=new Ge(ct(Ye(d,d+w+z)),pe(1e9));le.frustumCulled=!1,le.renderOrder=0;let ae=new rt;ae.add(le);let ut=pe(1e9),ht=pe(0),pt=[];for(let v of be(0,d)){let b=new Ge(v,ut);b.renderOrder=0,ae.add(b)}for(let v of be(d+w+z,k)){let b=new Ge(v,ht);b.renderOrder=0,ae.add(b),pt.push(v)}let dt=[],kt=v=>{let C=document.createElement("canvas");C.width=C.height=128;let T=C.getContext("2d"),_=T.createImageData(128,128),N=v,A=()=>(N=N*16807%2147483647)/2147483647,F=V=>Array.from({length:(V+1)*(V+1)},A),K=[4,8,16,32].map(V=>({m:V,v:F(V)}));for(let V=0;V<128;V++)for(let fe=0;fe<128;fe++){let $e=0,Le=.55;for(let{m:Je,v:re}of K){let mt=fe/128*Je,Vt=V/128*Je,Re=Math.floor(mt),Se=Math.floor(Vt),me=mt-Re,Oe=Vt-Se,Ne=me*me*(3-2*me),Ce=Oe*Oe*(3-2*Oe),Ue=(ke,gt)=>re[gt*(Je+1)+ke];$e+=Le*(Ue(Re,Se)*(1-Ne)*(1-Ce)+Ue(Re+1,Se)*Ne*(1-Ce)+Ue(Re,Se+1)*(1-Ne)*Ce+Ue(Re+1,Se+1)*Ne*Ce),Le*=.5}let Me=fe/128-.5,ce=V/128-.5,de=Math.max(0,1-(Me*Me+ce*ce)*4),ye=Math.max(0,$e-.42)*2.2*de*de,ue=(V*128+fe)*4;_.data[ue]=_.data[ue+1]=_.data[ue+2]=255,_.data[ue+3]=Math.min(255,ye*255)}T.putImageData(_,0,0);let Y=new ot(C);return Y.colorSpace=Pe,Y},ie=[3,7,11,19,23,29].map(kt),G=(v,b,C,T,_,N,A,F)=>{let K=new Ee({map:ie[Math.floor(g()*ie.length)],color:_,transparent:!0,depthWrite:!1,fog:!1,blending:A,opacity:N,rotation:g()*Math.PI*2}),Y=new we(K);Y.position.fromArray(s(v,b,C)),Y.scale.set(T*(1+g()*.6),T,1),Y.renderOrder=F,Y.userData.o=N,Y.userData.near=A===Rt?[30,95]:[12,55],A!==Rt&&(Y.userData.fly=It),ae.add(Y),dt.push(Y)},Be=c?80:98,Xe=c?48:64,It=[.35,18,70];for(let v=0;v<Be;v++){let b=i-1+v/Be*(l+1-i)+(g()-.5)*.4,C=Math.max(0,Math.min(1,b/l));G(b,S()*.3,S()*1.2-1,(26+30*g()+20*C)*(1-.5*ft(b)),new H("#9fb3d8").lerp(new H("#dcc3a0"),C**1.6),(.075+.025*C)*(1-.6*ft(b)),$,1)}for(let v=0;v<Xe;v++){let b=i+g()*(l-i-6),C=Math.max(0,Math.min(1,b/l));G(b,(g()<.5?-1:1)*(.15+.45*g()),S()*.8-1,12+22*g()+10*C,new H("#140d08"),.16+.12*g(),Rt,2)}let se=v=>{te.faintKeep.value=v;for(let b of pt)b.setDrawRange(0,Math.round(b.attributes.position.count*v))};return{group:ae,stars:le,veils:dt,gain:te.gain,thin:se}}var W=Ai.smoothstep,or=.0036,kr="uniform vec3 fogCol; uniform float fogDensity; vec3 fogged(vec3 c, float d) { float f = 1.0 - exp(-fogDensity * fogDensity * d * d); return mix(c, fogCol, f); }",Ir=`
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
}`,Vr=`
varying vec3 vColor; varying float vAlpha; varying float vGlow; varying float vDepth;
${kr}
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
}`,Gr=`
attribute float alpha; attribute float lit;
uniform float routeOn;
varying vec3 vColor; varying float vAlpha;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float d = -mv.z;
  vColor = mix(color, vec3(1.0, 0.8, 0.5), lit * routeOn);
  vAlpha = alpha * mix(1.0, mix(0.16, 2.6, lit), routeOn) * smoothstep(14.0, 30.0, d) * (1.0 - smoothstep(70.0, 130.0, d));
  gl_Position = projectionMatrix * mv;
}`,Qr=`
varying vec3 vColor; varying float vAlpha;
void main() { gl_FragColor = vec4(vColor * vAlpha, vAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,Nt=(s,e=128)=>{let i=document.createElement("canvas");i.width=i.height=e;let l=i.getContext("2d"),p=l.createRadialGradient(e/2,e/2,0,e/2,e/2,e/2);for(let[c,d]of s)p.addColorStop(c,d);l.fillStyle=p,l.fillRect(0,0,e,e);let f=new ot(i);return f.colorSpace=Pe,f},ni=(s,e,i)=>{let l=s.s-e;return l>-1.9&&(i||s.end||l<5.2||e<-.5&&s.s<4.7)};function No(s,e,i={}){let l=$i(e,er),{pos:p,at:f,end:c,levels:d}=l,w=ji(s),z=w.getContext(),D=z.getExtension("WEBGL_debug_renderer_info"),k=D?z.getParameter(D.UNMASKED_RENDERER_WEBGL):"",B=/swiftshader|llvmpipe|software|basic render/i.test(k),I=i.quality==="low"||B?"low":"high",L=i.pixelRatio??(B?1:oi(I)),O=new _t;O.background=(()=>{let t=document.createElement("canvas");t.width=64,t.height=256;let o=t.getContext("2d"),a=o.createLinearGradient(0,0,0,256);a.addColorStop(0,"#02040a"),a.addColorStop(.5,"#060b16"),a.addColorStop(.62,"#0b1120"),a.addColorStop(1,"#03050b"),o.fillStyle=a,o.fillRect(0,0,64,256);let h=new ot(t);return h.colorSpace=Pe,h})();let u=new Ui(52,1,.5,900),R=3,g=Ot(c),S=new M(...ee(c,0,5.5*R));qi(w,O,{endDir:new M(...g.along).setY(.25).normalize()}),O.fog=new Ct(Lt,or);let j=I==="high",he=!B&&!i.noBloom?Ki(w,O,u,{samples:i.samples??0,bloom:j}):null,oe=he?.composer??null,De=he?.bloom??null,ft=new H(Te.warm),Ut=new H(Te.cold),ct={fogCol:{value:new H(Lt)},fogDensity:{value:or}},be=e.topics.map(t=>t.id),Ye=new Map(be.map((t,o)=>[t,o])),te=be.length,pe=new Float32Array(te*3),le=new Float32Array(te*3),ae=new Float32Array(te),ut=new Float32Array(te),ht=new Float32Array(te),pt=new H(Te.draft),dt=new H(Te.guide),kt=new H(Te.outline);e.topics.forEach((t,o)=>{pe.set(p.get(t.id),o*3);let a=t.state==="draft"||t.state==="written",h=t.state==="guide",n=a?pt.clone():h?dt.clone():kt.clone().multiplyScalar(.85);le.set([n.r,n.g,n.b],o*3),ae[o]=a?.42:h?.36:t.kind==="link"?.18:.26,ht[o]=a?1:h?.7:0});let ie=new ze;ie.setAttribute("position",new Q(pe,3)),ie.setAttribute("color",new Q(le,3)),ie.setAttribute("size",new Q(ae,1)),ie.setAttribute("lit",new Q(ut,1)),ie.setAttribute("glow",new Q(ht,1));let G={...ct,dpr:{value:1},scale:{value:300},motion:{value:0},fly:{value:0},routeOn:{value:0},time:{value:0},level:{value:0}},Be=new Ge(ie,new J({uniforms:G,vertexShader:Ir,fragmentShader:Vr,vertexColors:!0,transparent:!0,depthWrite:!1,blending:$}));Be.frustumCulled=!1,Be.renderOrder=3,O.add(Be);let Xe=rr({onRoad:ee,halfWidth:lt,U0:-3.2,end:c,quality:I,uniforms:G});O.add(Xe.group);let It=Nt([[0,"rgba(255,255,255,1)"],[.25,"rgba(255,255,255,.35)"],[.6,"rgba(255,255,255,.06)"],[1,"rgba(255,255,255,0)"]]),se=14,v=e.topics.flatMap(t=>t.needs.filter(o=>Math.abs(f.get(o)-f.get(t.id))<3.2).map(o=>[o,t.id])),b=new Float32Array(v.length*se*2*3),C=new Float32Array(b.length),T=new Float32Array(v.length*se*2),_=new Float32Array(T.length),N=new M,A=new M,F=new M,K=new M,Y=new H(Te.thread);v.forEach(([t,o],a)=>{N.fromArray(p.get(t)),A.fromArray(p.get(o));let h=N.distanceTo(A);F.addVectors(N,A).multiplyScalar(.5),F.y+=Math.min(3.5,h*.12);let n=new H().fromArray(le,Ye.get(t)*3),m=new H().fromArray(le,Ye.get(o)*3),E=new H;for(let x=0;x<se;x++)for(let[P,U]of[[0,x/se],[1,(x+1)/se]]){let X=1-U;K.set(X*X*N.x+2*X*U*F.x+U*U*A.x,X*X*N.y+2*X*U*F.y+U*U*A.y,X*X*N.z+2*X*U*F.z+U*U*A.z);let Zt=(a*se+x)*2+P;K.toArray(b,Zt*3),E.copy(Y).lerp(n,.25*X).lerp(m,.35*U),E.toArray(C,Zt*3),T[Zt]=.22+.18*Math.sin(Math.PI*U)}});let V=new ze;V.setAttribute("position",new Q(b,3)),V.setAttribute("color",new Q(C,3)),V.setAttribute("alpha",new Q(T,1)),V.setAttribute("lit",new Q(_,1));let fe=new Di(V,new J({uniforms:G,vertexShader:Gr,fragmentShader:Qr,vertexColors:!0,transparent:!0,depthWrite:!1,blending:$}));fe.frustumCulled=!1,fe.renderOrder=2,O.add(fe);let $e=Nt([[0,"rgba(255,252,245,1)"],[.025,"rgba(255,240,210,.95)"],[.07,"rgba(255,214,150,.35)"],[.22,"rgba(255,196,125,.09)"],[.55,"rgba(255,186,115,.025)"],[1,"rgba(255,180,110,0)"]],256),Le=Nt([...Array(9)].map((t,o)=>[o/8,`rgba(255,255,255,${(Math.exp(-((o/8)**2)*4)*(1-o/8)).toFixed(3)})`]),64),Me=new rt;for(let t=0;t<0;t++){let o=-1+t/25*(c+1),a=new Ee({map:Le,transparent:!0,depthWrite:!1,blending:$,fog:!1,opacity:.035+.02*Math.max(0,o/c),color:new H("#5d7bb0").lerp(new H("#c79a6c"),Math.min(1,Math.max(0,o/c))**1.5)}),h=new we(a);h.position.fromArray(ee(o,(t%3-1)*.5,7)),h.scale.setScalar(44+t%4*8+10*Math.max(0,o/c)),h.userData.o=a.opacity,Me.add(h)}for(let t=0;t<0;t++){let o=c*(.45+.11*t),a=new we(new Ee({map:Le,transparent:!0,depthWrite:!1,blending:$,fog:!1,opacity:.035,color:new H("#3f5b8f")}));a.position.fromArray(ee(o,(t%2?1:-1)*1.5,26)),a.scale.setScalar(170+30*(t%3)),a.userData.o=.035,Me.add(a)}O.add(Me);let ce=new we(new Ee({map:$e,transparent:!0,depthWrite:!1,blending:$,fog:!1}));ce.position.copy(S),ce.scale.setScalar(70),O.add(ce);let de=new we(new Ee({map:$e,transparent:!0,depthWrite:!1,blending:$,fog:!1,color:new H(1.1,1,.85)}));de.position.copy(S),de.scale.setScalar(10),O.add(de);let ye=new we(new Ee({map:Le,transparent:!0,depthWrite:!1,blending:$,fog:!1,color:new H("#c79a6c"),opacity:.06}));ye.position.copy(S).add(new M(0,12,-30)),ye.scale.setScalar(260),O.add(ye);let ue,Je=new Promise(t=>{ue=t}),re=[],mt={THREE:at,renderer:w,scene:O,quality:I,tier:()=>r.tier,tierKnown:()=>Je,base:e.base??"",models:e.models??{},clouds:e.clouds??{}},Vt=Nt([[0,"rgba(255,244,225,1)"],[.12,"rgba(255,220,170,.55)"],[.4,"rgba(255,200,140,.08)"],[1,"rgba(255,190,120,0)"]],64),Re=new Li(1,1).rotateX(-Math.PI/2);Re.userData.keep=It.userData.keep=!0;let Se=0;for(let t of l.stops){let o=t.u,a=Ot(o),h=t.end?0:Se++%2?1:-1,n=t.end?S.clone():new M(...ee(o,h*(1+6/lt(o)),5)),m=null;m&&(m.position.copy(n),m.scale.setScalar(2.6),O.add(m)),re.push({...t,side:h,s:o,where:n,yaw:Math.atan2(-a.along[0],-a.along[2]),lamp:m,group:null,loading:!1,update:null,shown:0})}let me=!1;function Oe(t){return t.loading=!0,t.ready=Ne(t)}async function Ne(t){try{let o=await t.load(),a=await o.make(mt);t.words=t.words??o.WORDS??"";let h=a.group;t.end?(h.position.copy(t.where),h.rotation.y+=t.yaw+(t.turn??0),h.scale.multiplyScalar(R)):h=Ue(t,h),t.mats=[],h.traverse(m=>{for(let E of[m.material].flat())E&&!t.mats.includes(E)&&(E.userData.base=E.opacity,E.userData.wasT=E.transparent,t.mats.push(E))});let n=!(i.reduced||me);h.traverse(m=>{for(let E of[m.material].flat())if(E)for(let x of Object.values(E))x?.isTexture&&w.initTexture(x)}),w.compileAsync&&(await Ce(h),n&&(ke(t,0),await Ce(h))),t.group=h,t.update=a.update??null,t.approach=a.approach??null,t.complete=a.complete??null,t.dispose=a.dispose,t.born=r.time,t.shown=n?0:1,t.shown<1&&ke(t,0),O.add(h),Ae()}catch(o){t.failed=!0,console.warn(`${t.topic}: ${o.message}`)}t.loading=!1}function Ce(t){let o=w.getRenderTarget();oe&&w.setRenderTarget(oe.readBuffer);try{return w.compileAsync(t,u,O).catch(()=>{})}finally{w.setRenderTarget(o)}}function Ue(t,o){let a=new rt,h=Array.isArray(t.turn)?t.turn[t.side<0?0:1]:(t.turn??0)*(t.side===(t.tuned??1)?1:-1);a.add(o),a.rotation.y=t.yaw+h,a.scale.setScalar((r.w/r.h<.8?t.narrowSize:null)??t.size??1),a.updateMatrixWorld(!0);let n=new ei().setFromObject(a),m=n.getSize(new M),E=Math.max(m.x,m.z)/2,x=new M(...ee(t.s,t.side*(.55+(3+E)/lt(t.s)),5));if(t.face){let P=new M(...ee(t.s-.7,0,5));a.rotation.y=Math.atan2(P.x-x.x,P.z-x.z)+h,a.updateMatrixWorld(!0),n.setFromObject(a)}return a.position.set(x.x-(n.min.x+n.max.x)/2,x.y-(n.min.y+n.max.y)/2,x.z-(n.min.z+n.max.z)/2),t.center=x,a}function ke(t,o){for(let a of t.mats){let h=o<1||a.userData.wasT;a.transparent!==h&&(a.transparent=h,a.needsUpdate=!0),a.opacity=(a.userData.base??1)*o}}function gt(t){O.remove(t.group),t.dispose?.(),t.group.traverse(o=>{o.geometry?.userData.keep||o.geometry?.dispose?.();for(let a of[o.material].flat())if(a){for(let h of Object.values(a))h?.isTexture&&!h.userData.keep&&h.dispose();a.dispose?.()}}),t.group=null,t.update=null,t.approach=null,t.complete=null,t.mats=null}let r={s:i.start??-3.2,target:i.start??-3.2,v:0,routeOn:0,routeTarget:0,level:0,hover:-1,running:!1,w:0,h:0,bw:0,bh:0,pr:L,time:0,intro:i.reduced?99:0,quality:I,gpu:k,end:c,tier:i.tier??0,gpuMs:null,period:0,fine:null},li=new M,Gt=new M,fi=[.12,.5],vt=new M,Et=new M,Ze=new M,ar=new M(0,1,0),et=new M,tt=i.first,ci=8,sr=(t,o,a)=>new M(...g.across).multiplyScalar(t).add(new M(0,o,0)).add(new M(...g.along).setY(0).normalize().multiplyScalar(-a)).add(S),wt=(t,o,a)=>sr(t*R,o*R,a*R),nr=wt(-30,11,-2),lr=wt(-5,3,-9),fr=wt(-55,16,-30),cr=wt(11,5,-9),ur=t=>(t=Math.min(1,Math.max(0,t)),1-Math.pow(1-t,4)),xt=new M,ui=new M;function hr(t){let o=t&&tt.narrow?tt.narrow:tt,a=ur(r.intro/ci),h=Math.max(0,r.intro-ci*.6);return xt.fromArray(o.close.eye).lerp(et.fromArray(o.wide.eye),a),ui.fromArray(o.close.look).lerp(et.fromArray(o.wide.look),a),xt.x+=Math.sin(h*.045)*2.2,xt.y+=Math.sin(h*.06)*.6,o.close.fov+(o.wide.fov-o.close.fov)*a}function Qt(){let t=r.w/r.h<.8,o=r.s,a=Ji(o);Et.fromArray(a.eye),Ze.fromArray(a.look);let h=t?68:52;if(tt){let x=1-W(o,-3.2,-.1);if(x>0){let P=hr(t);Et.lerp(xt,x),Ze.lerp(ui,x),h+=(P-h)*x}}let n=0,m=0;et.set(0,0,0);for(let x of re)if(!x.end&&x.center){let P=x.s-o,U=W(P,-.5,.2)*(1-W(P,1.3,2.2));if(U>0){let X=U*(1.02-W(Math.abs(P-.75),.2,1));et.addScaledVector(x.center,X),n+=U,m+=X}}n>0&&Ze.lerp(et.multiplyScalar(1/m),(t?.9:.45)*Math.min(1,n));let E=W(o,c-(t?7.5:4.2),c+.6);E>0&&(Et.lerp(t?fr:nr,E),Ze.lerp(t?cr:lr,t?Math.min(1,E*2.5):E)),u.position.copy(Et),u.up.copy(ar),u.lookAt(Ze),(u.fov!==h||u.aspect!==r.w/r.h)&&(u.fov=h,u.aspect=r.w/r.h,u.updateProjectionMatrix())}let Wt=0,jt=0;try{new ResizeObserver(([t])=>{let o=t.devicePixelContentBoxSize?.[0];o&&(o.inlineSize!==Wt||o.blockSize!==jt)&&(Wt=o.inlineSize,jt=o.blockSize,it=!0,Ae())}).observe(s,{box:"device-pixel-content-box"})}catch{}function qt(){let t=s.clientWidth||innerWidth,o=s.clientHeight||innerHeight,a=globalThis.devicePixelRatio||1,h=si(t,Wt,a,L),n=si(o,jt,a,L);if(t===r.w&&o===r.h&&h===r.bw&&n===r.bh)return;r.w=t,r.h=o,r.bw=h,r.bh=n,r.pr=L;let m=(h+.01)/L,E=(n+.01)/L;w.setPixelRatio(L),w.setSize(m,E,!1),oe&&(oe.setPixelRatio(L),oe.setSize(m,E)),G.scale.value=n*.9,G.dpr.value=L}let Kt=new Ht,_e=0,hi=!1,it=!1,pi=[4.5,9],Yt=[1,.45,.3],Tt=1,di=0,pr=2,dr=1e7,mr=.55,gr=6,vr=1.5,mi=.25,gi=()=>B?1:oi(I),vi=()=>Math.min(pr,Math.sqrt(dr/Math.max(1,r.w*r.h))),Ie=!1,Xt=0;function Er(){if(i.pixelRatio!=null)return i.pixelRatio;let t=gi();return r.tier>=2?Math.min(t,1):Ie?Math.max(t,vi()):t}let $t=i.reduced||i.fixedQuality||i.tier!=null,Ve=$t?null:z.getExtension("EXT_disjoint_timer_query_webgl2"),y={gpu:[],dt:[],q:null,from:.6,phase:$t?"done":"tier"};$t&&ue();let bt=(t,o)=>t.slice().sort((a,h)=>a-h)[Math.floor((t.length-1)*o)],Mt=(t,o)=>{y.phase=t,y.gpu=[],y.dt=[],y.from=o,y.q&&(z.deleteQuery(y.q),y.q=null)};function wr(t){if(y.phase==="done"){Ie&&r.period&&(Xt+=((t>vr*r.period?1:0)-Xt)*.02,Xt>.3&&(Ie=!1,r.fine="given up in flight"));return}y.q&&z.getQueryParameter(y.q,z.QUERY_RESULT_AVAILABLE)&&(z.getParameter(Ve.GPU_DISJOINT_EXT)||y.gpu.push(z.getQueryParameter(y.q,z.QUERY_RESULT)/1e6),z.deleteQuery(y.q),y.q=null),r.time>y.from&&y.dt.push(t);let o=y.gpu.length>=8||!Ve&&y.dt.length>=8;if(y.phase==="tier"){if(!(o&&(r.time>1.9||hi)||r.time>4))return;let a=y.gpu.length>=8?bt(y.gpu,mi):null,h=y.dt.length>=8?bt(y.dt,.5)*1e3:16.7;r.gpuMs=a,r.period=h/1e3,r.tier=a!=null?a>pi[1]?2:a>pi[0]?1:0:h>30?2:h>19?1:0,ue(),r.tier===0&&I==="high"&&!B&&i.pixelRatio==null&&vi()>=gi()*1.15?(Ie=!0,Mt("fine",r.time+.3)):Mt("done",0)}else if(y.gpu.length>=10||!Ve&&y.dt.length>=20||r.time>y.from+3){let a=y.gpu.length>=5?bt(y.gpu,mi):null,h=y.dt.length>=5?bt(y.dt,.5):1/0;Ie=a!=null?a<=Math.min(gr,mr*r.period*1e3):h<=1.2*r.period,r.fine=Ie?"kept":"not kept",r.fineMs=a,Mt("done",0)}}function Jt(){_e=0,Kt.update();let t=Math.min(Kt.getDelta(),.1);r.time+=t;let o=Er();L!==o&&r.time-di>.2&&(L=o>L?o:Math.max(o,L-.25),di=r.time,r.w=0,it=!0),it&&(it=!1,qt());let a=wi(t);wr(t),Tt>Yt[r.tier]&&(Tt=Math.max(Yt[r.tier],Tt-t*(1-Yt[r.tier])),Xe.thin(Tt));let h=Ve&&y.phase!=="done"&&!y.q&&r.time>y.from;h&&(y.q=z.createQuery(),z.beginQuery(Ve.TIME_ELAPSED_EXT,y.q)),Ei(t),h&&z.endQuery(Ve.TIME_ELAPSED_EXT),r.running&&(!i.reduced||a||re.some(n=>n.loading))&&(_e=requestAnimationFrame(Jt))}function Ei(t){oe?oe.render(t):w.render(O,u),i.onFrame?.(r,yt)}function wi(t){let o=Math.abs(r.target-r.s)>1e-4||Math.abs(r.v)>1e-4||Math.abs(r.routeTarget-r.routeOn)>.001||!i.reduced;if(i.reduced)r.s=r.target,r.v=0;else{for(let m=t;m>1e-6;m-=1/120){let E=Math.min(m,.008333333333333333),x=3.6*3.6*(r.target-r.s)-2*3.6*r.v;r.v+=x*E,r.s+=r.v*E}r.intro+=t}if(r.routeOn+=(r.routeTarget-r.routeOn)*(i.reduced?1:1-Math.exp(-t*5)),G.routeOn.value=r.routeOn,G.time.value=i.reduced?0:r.time,G.level.value+=(r.level-G.level.value)*.15,Qt(),u.getWorldDirection(Gt),t>0&&vt.userData){let n=vt.distanceTo(u.position)/t,m=Gt.angleTo(li)/t/(u.fov*Math.PI/180),E=i.reduced||me,x=E?0:W(n,8,30),P=E?0:Math.max(x,W(m,fi[0],fi[1])),U=1-Math.exp(-t/.35);G.motion.value+=(P-G.motion.value)*U,r.travel=(r.travel??0)+(x-(r.travel??0))*U}vt.copy(u.position),li.copy(Gt),vt.userData=!0;let a=G.fly.value=tt?W(r.s,-3.2,-.1):1;for(let n of[...Me.children,...Xe.veils]){let[m,E]=n.userData.near??[12,55],x=1,P=n.userData.fly;P&&a>0&&(x=1+(P[0]-1)*a,m+=(P[1]-m)*a,E+=(P[2]-E)*a),n.material.opacity=n.userData.o*x*W(n.position.distanceTo(u.position),m,E),n.visible=n.material.opacity>1e-4}ce.material.opacity=(1-.6*a)*(1-W(r.s,c-9,c-4)),de.material.opacity=.25*(1-.7*a)*(1-W(r.s,c-9,c-4)),ye.material.opacity=.06*(1-W(r.s,c-8,c-2)),ce.scale.setScalar(70-40*W(r.s,c-10,c-2));for(let n of[ce,de,ye])n.visible=n.material.opacity>1e-4;let h=i.reduced?0:r.time;for(let n of re){let m=ni(n,r.s,I==="high");if(m&&!n.group&&!n.loading&&!n.failed&&Oe(n),!m&&n.group&&!n.end&&gt(n),n.group){n.shown<1&&(n.shown=Math.min(1,(r.time-n.born)/.8));let E=n.s-r.s,x=n.end?1:W(E,-.25,.12)*(1-W(E,1.15,1.65)),P=n.shown*x;if(Math.abs(P-(n.fade??-1))>.004&&(ke(n,P),n.fade=P),n.approach?.(n.s-r.s,P,r.travel??0),n.group.visible=P>.02,n.s-r.s<5.2||!n.ran){let U=n.end?me||i.reduced?Math.max(h,3):n.clock=n.ran?n.clock+t:Math.max(h,3):h;n.update?.(U,t,r),n.ran=!0}}if(n.lamp){let E=.6*(1-(n.group?n.shown:0));n.lamp.material.opacity=E,n.lamp.visible=E>.01}}return o}function xr(t){let o=new ei().setFromObject(t),a=new M,h=1/0,n=-1/0,m=1/0,E=-1/0;for(let x=0;x<8;x++){if(a.set(x&1?o.max.x:o.min.x,x&2?o.max.y:o.min.y,x&4?o.max.z:o.min.z).project(u),a.z>1)return null;let P=(a.x+1)/2*r.w,U=(1-a.y)/2*r.h;h=Math.min(h,P),n=Math.max(n,P),m=Math.min(m,U),E=Math.max(E,U)}return{x0:h,x1:n,y0:m,y1:E}}function Ae(){!_e&&(r.running||i.reduced)&&(_e=requestAnimationFrame(Jt))}let He=new M;function yt(t){return He.fromArray(pe,t*3).project(u),He.z<1&&He.z>-1?[(He.x+1)/2*r.w,(1-He.y)/2*r.h,He.z]:null}function Tr(t,o,a=22){let h=-1,n=a*a;for(let m=0;m<te;m++){let E=yt(m);if(!E)continue;let x=(E[0]-t)**2+(E[1]-o)**2,P=u.position.distanceTo(He.fromArray(pe,m*3));P<2.5||P>260||x<n&&(n=x,h=m)}return h<0?null:{id:be[h],at:yt(h)}}function br(t){let o=t?Ye.get(t):-1;o!==r.hover&&(r.hover>=0&&(ae[r.hover]/=1.8),o>=0&&(ae[o]*=1.8),r.hover=o,ie.attributes.size.needsUpdate=!0,Ae())}function Mr(t){let o=new Set(t?.topics??[]);for(let a=0;a<te;a++)ut[a]=o.has(be[a])?1:0;v.forEach(([a,h],n)=>{let m=o.has(a)&&o.has(h)?1:0;for(let E=0;E<se*2;E++)_[n*se*2+E]=m}),ie.attributes.lit.needsUpdate=!0,V.attributes.lit.needsUpdate=!0,r.routeTarget=t?1:0,Ae()}return qt(),Qt(),{plan:l,objects:re,camera:u,state:r,endAt:S,renderer:w,world:O,pick:Tr,project:yt,setHover:br,setRoute:Mr,screenBox:xr,end:c,resize:()=>{it=!0,Ae()},setProgress(t,o=!1){r.target=t,o&&(r.s=t,r.v=0),t>-3.2+.01&&(hi=!0),Ae()},setLevel(t){r.level=t},async capture(t,o,a=1/30,h=null,n=99){me=!0,y.phase!=="done"&&(Mt("done",0),ue()),qt(),r.s=r.target=t,r.v=0,r.time=o,r.intro=n;for(let m of re)!ni(m,t,I==="high")&&m.group&&!m.end&&gt(m);await Promise.all(re.filter(m=>ni(m,t,I==="high")).map(m=>m.group?null:m.loading?m.ready:Oe(m))),await Promise.all(re.map(m=>m.group&&m.complete?.(m.s-t)));for(let m of re)m.group&&m.shown<1&&(m.shown=1,ke(m,1));wi(a),r.s=t,r.v=0,r.intro=n,Qt(),h&&(h(u,at),u.updateMatrixWorld()),Ei(a)},start(){r.running||(r.running=!0,Kt.update(),Ae())},stop(){r.running=!1,_e&&cancelAnimationFrame(_e),_e=0},renderOnce(){r.running=!1,Jt()},get bloom(){return!!oe&&j&&!!De?.enabled},dispose(){this.stop(),w.dispose()}}}export{No as createScene};
