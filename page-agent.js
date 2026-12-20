var PageAgentNS=(()=>{var zn=Object.defineProperty;var eu=Object.getOwnPropertyDescriptor;var tu=Object.getOwnPropertyNames;var nu=Object.prototype.hasOwnProperty;var co=(e,t,n)=>()=>{if(n)throw n[0];try{return e&&(t=e(e=0)),t}catch(r){throw n=[r],r}};var En=(e,t)=>{for(var n in t)zn(e,n,{get:t[n],enumerable:!0})},ru=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of tu(t))!nu.call(e,o)&&o!==n&&zn(e,o,{get:()=>t[o],enumerable:!(r=eu(t,o))||r.enumerable});return e};var ou=e=>ru(zn({},"__esModule",{value:!0}),e);function Cc(e,t,n,r){let o=Math.max(1,Math.min(e,t)),i=Math.min(n,20),a=Math.min(i+r,o),c=Math.min(a,Math.floor(e/2)),u=Math.min(a,Math.floor(t/2)),l=b=>b/e*2-1,d=b=>b/t*2-1,f=0,h=e,m=0,y=t,_=c,k=e-c,T=u,F=t-u,v=l(f),$=l(h),A=d(m),C=d(y),ue=l(_),ne=l(k),X=d(T),J=d(F),Q=0,De=0,ye=1,at=1,ct=c/e,ut=1-c/e,xe=u/t,ie=1-u/t,kn=new Float32Array([v,A,$,A,v,X,v,X,$,A,$,X,v,J,$,J,v,C,v,C,$,J,$,C,v,X,ue,X,v,J,v,J,ue,X,ue,J,ne,X,$,X,ne,J,ne,J,$,X,$,J]),p=new Float32Array([Q,De,ye,De,Q,xe,Q,xe,ye,De,ye,xe,Q,ie,ye,ie,Q,at,Q,at,ye,ie,ye,at,Q,xe,ct,xe,Q,ie,Q,ie,ct,xe,ct,ie,ut,xe,ye,xe,ut,ie,ut,ie,ye,xe,ye,ie]);return{positions:kn,uvs:p}}function Nc(e,t,n){let r=e.createShader(t);if(!r)throw new Error("Failed to create shader");if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)){let o=e.getShaderInfoLog(r)||"Unknown shader error";throw e.deleteShader(r),new Error(o)}return r}function of(e,t,n){let r=Nc(e,e.VERTEX_SHADER,t),o=Nc(e,e.FRAGMENT_SHADER,n),i=e.createProgram();if(!i)throw new Error("Failed to create program");if(e.attachShader(i,r),e.attachShader(i,o),e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS)){let s=e.getProgramInfoLog(i)||"Unknown link error";throw e.deleteProgram(i),e.deleteShader(r),e.deleteShader(o),new Error(s)}return e.deleteShader(r),e.deleteShader(o),i}function uf(e){let t=e.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);if(!t)throw new Error(`Invalid color format: ${e}`);let[,n,r,o]=t;return[parseInt(n)/255,parseInt(r)/255,parseInt(o)/255]}var sf,af,cf,vn,Rc=co(()=>{sf=`#version 300 es
precision lowp float;
in vec2 vUV;
out vec4 outColor;
uniform vec2 uResolution;
uniform float uTime;
uniform float uBorderWidth;
uniform float uGlowWidth;
uniform float uBorderRadius;
uniform vec3 uColors[4];
uniform float uGlowExponent;
uniform float uGlowFactor;
const float PI = 3.14159265359;
const float TWO_PI = 2.0 * PI;
const float HALF_PI = 0.5 * PI;
const vec4 startPositions = vec4(0.0, PI, HALF_PI, 1.5 * PI);
const vec4 speeds = vec4(-1.9, -1.9, -1.5, 2.1);
const vec4 innerRadius = vec4(PI * 0.8, PI * 0.7, PI * 0.3, PI * 0.1);
const vec4 outerRadius = vec4(PI * 1.2, PI * 0.9, PI * 0.6, PI * 0.4);
float random(vec2 st) {
return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}
vec2 random2(vec2 st) {
return vec2(random(st), random(st + 1.0));
}
float aaStep(float edge, float d) {
float width = fwidth(d);
return smoothstep(edge - width * 0.5, edge + width * 0.5, d);
}
float aaFract(float x) {
float f = fract(x);
float w = fwidth(x);
float smooth_f = f * (1.0 - smoothstep(1.0 - w, 1.0, f));
return smooth_f;
}
float sdRoundedBox(in vec2 p, in vec2 b, in float r) {
vec2 q = abs(p) - b + r;
return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}
float getInnerGlow(vec2 p, vec2 b, float radius) {
float dist_x = b.x - abs(p.x);
float dist_y = b.y - abs(p.y);
float glow_x = smoothstep(radius, 0.0, dist_x);
float glow_y = smoothstep(radius, 0.0, dist_y);
return 1.0 - (1.0 - glow_x) * (1.0 - glow_y);
}
float getVignette(vec2 uv) {
vec2 vignetteUv = uv;
vignetteUv = vignetteUv * (1.0 - vignetteUv);
float vignette = vignetteUv.x * vignetteUv.y * 25.0;
vignette = pow(vignette, 0.16);
vignette = 1.0 - vignette;
return vignette;
}
float uvToAngle(vec2 uv) {
vec2 center = vec2(0.5);
vec2 dir = uv - center;
return atan(dir.y, dir.x) + PI;
}
void main() {
vec2 uv = vUV;
vec2 pos = uv * uResolution;
vec2 centeredPos = pos - uResolution * 0.5;
vec2 size = uResolution - uBorderWidth;
vec2 halfSize = size * 0.5;
float dBorderBox = sdRoundedBox(centeredPos, halfSize, uBorderRadius);
float border = aaStep(0.0, dBorderBox);
float glow = getInnerGlow(centeredPos, halfSize, uGlowWidth);
float vignette = getVignette(uv);
glow *= vignette;
float posAngle = uvToAngle(uv);
vec4 lightCenter = mod(startPositions + speeds * uTime, TWO_PI);
vec4 angleDist = abs(posAngle - lightCenter);
vec4 disToLight = min(angleDist, TWO_PI - angleDist) / TWO_PI;
float intensityBorder[4];
intensityBorder[0] = 1.0;
intensityBorder[1] = smoothstep(0.4, 0.0, disToLight.y);
intensityBorder[2] = smoothstep(0.4, 0.0, disToLight.z);
intensityBorder[3] = smoothstep(0.2, 0.0, disToLight.w) * 0.5;
vec3 borderColor = vec3(0.0);
for(int i = 0; i < 4; i++) {
borderColor = mix(borderColor, uColors[i], intensityBorder[i]);
}
borderColor *= 1.1;
borderColor = clamp(borderColor, 0.0, 1.0);
float intensityGlow[4];
intensityGlow[0] = smoothstep(0.9, 0.0, disToLight.x);
intensityGlow[1] = smoothstep(0.7, 0.0, disToLight.y);
intensityGlow[2] = smoothstep(0.4, 0.0, disToLight.z);
intensityGlow[3] = smoothstep(0.1, 0.0, disToLight.w) * 0.7;
vec4 breath = smoothstep(0.0, 1.0, sin(uTime * 1.0 + startPositions * PI) * 0.2 + 0.8);
vec3 glowColor = vec3(0.0);
glowColor += uColors[0] * intensityGlow[0] * breath.x;
glowColor += uColors[1] * intensityGlow[1] * breath.y;
glowColor += uColors[2] * intensityGlow[2] * breath.z;
glowColor += uColors[3] * intensityGlow[3] * breath.w * glow;
glow = pow(glow, uGlowExponent);
glow *= random(pos + uTime) * 0.1 + 1.0;
glowColor *= glow * uGlowFactor;
glowColor = clamp(glowColor, 0.0, 1.0);
vec3 color = mix(glowColor, borderColor + glowColor * 0.2, border);
float alpha = mix(glow, 1.0, border);
outColor = vec4(color, alpha);
}`,af=`#version 300 es
in vec2 aPosition;
in vec2 aUV;
out vec2 vUV;
void main() {
vUV = aUV;
gl_Position = vec4(aPosition, 0.0, 1.0);
}`;cf=["rgb(57, 182, 255)","rgb(189, 69, 251)","rgb(255, 87, 51)","rgb(255, 214, 0)"];vn=class{element;canvas;options;running=!1;disposed=!1;startTime=0;lastTime=0;rafId=null;glr;observer;constructor(t={}){this.options={width:t.width??600,height:t.height??600,ratio:t.ratio??window.devicePixelRatio??1,borderWidth:t.borderWidth??8,glowWidth:t.glowWidth??200,borderRadius:t.borderRadius??8,mode:t.mode??"light",...t},this.canvas=document.createElement("canvas"),this.options.classNames&&(this.canvas.className=this.options.classNames),this.options.styles&&Object.assign(this.canvas.style,this.options.styles),this.canvas.style.display="block",this.canvas.style.transformOrigin="center",this.canvas.style.pointerEvents="none",this.element=this.canvas,this.setupGL(),this.options.skipGreeting||this.greet()}start(){if(this.disposed)throw new Error("Motion instance has been disposed.");if(this.running)return;if(!this.glr){console.error("WebGL resources are not initialized.");return}this.running=!0,this.startTime=performance.now(),this.resize(this.options.width??600,this.options.height??600,this.options.ratio),this.glr.gl.viewport(0,0,this.canvas.width,this.canvas.height),this.glr.gl.useProgram(this.glr.program),this.glr.gl.uniform2f(this.glr.uResolution,this.canvas.width,this.canvas.height),this.checkGLError(this.glr.gl,"start: after initial setup");let t=()=>{if(!this.running||!this.glr)return;this.rafId=requestAnimationFrame(t);let n=performance.now();if(n-this.lastTime<1e3/32)return;this.lastTime=n;let o=(n-this.startTime)*.001;this.render(o)};this.rafId=requestAnimationFrame(t)}pause(){if(this.disposed)throw new Error("Motion instance has been disposed.");this.running=!1,this.rafId!==null&&cancelAnimationFrame(this.rafId)}dispose(){if(this.disposed)return;this.disposed=!0,this.running=!1,this.rafId!==null&&cancelAnimationFrame(this.rafId);let{gl:t,vao:n,positionBuffer:r,uvBuffer:o,program:i}=this.glr;n&&t.deleteVertexArray(n),r&&t.deleteBuffer(r),o&&t.deleteBuffer(o),t.deleteProgram(i),this.observer&&this.observer.disconnect(),this.canvas.remove()}resize(t,n,r){if(this.disposed)throw new Error("Motion instance has been disposed.");if(this.options.width=t,this.options.height=n,r&&(this.options.ratio=r),!this.running)return;let{gl:o,program:i,vao:s,positionBuffer:a,uvBuffer:c,uResolution:u}=this.glr,l=r??this.options.ratio??window.devicePixelRatio??1,d=Math.max(1,Math.floor(t*l)),f=Math.max(1,Math.floor(n*l));this.canvas.style.width=`${t}px`,this.canvas.style.height=`${n}px`,(this.canvas.width!==d||this.canvas.height!==f)&&(this.canvas.width=d,this.canvas.height=f),o.viewport(0,0,this.canvas.width,this.canvas.height),this.checkGLError(o,"resize: after viewport setup");let{positions:h,uvs:m}=Cc(this.canvas.width,this.canvas.height,this.options.borderWidth*l,this.options.glowWidth*l);o.bindVertexArray(s),o.bindBuffer(o.ARRAY_BUFFER,a),o.bufferData(o.ARRAY_BUFFER,h,o.STATIC_DRAW);let y=o.getAttribLocation(i,"aPosition");o.enableVertexAttribArray(y),o.vertexAttribPointer(y,2,o.FLOAT,!1,0,0),this.checkGLError(o,"resize: after position buffer update"),o.bindBuffer(o.ARRAY_BUFFER,c),o.bufferData(o.ARRAY_BUFFER,m,o.STATIC_DRAW);let _=o.getAttribLocation(i,"aUV");o.enableVertexAttribArray(_),o.vertexAttribPointer(_,2,o.FLOAT,!1,0,0),this.checkGLError(o,"resize: after UV buffer update"),o.useProgram(i),o.uniform2f(u,this.canvas.width,this.canvas.height),o.uniform1f(this.glr.uBorderWidth,this.options.borderWidth*l),o.uniform1f(this.glr.uGlowWidth,this.options.glowWidth*l),o.uniform1f(this.glr.uBorderRadius,this.options.borderRadius*l),this.checkGLError(o,"resize: after uniform updates");let k=performance.now();this.lastTime=k;let T=(k-this.startTime)*.001;this.render(T)}autoResize(t){this.observer&&this.observer.disconnect(),this.observer=new ResizeObserver(()=>{let n=t.getBoundingClientRect();this.resize(n.width,n.height)}),this.observer.observe(t)}fadeIn(){if(this.disposed)throw new Error("Motion instance has been disposed.");return new Promise((t,n)=>{let r=this.canvas.animate([{opacity:0,transform:"scale(1.2)"},{opacity:1,transform:"scale(1)"}],{duration:300,easing:"ease-out",fill:"forwards"});r.onfinish=()=>t(),r.oncancel=()=>n("canceled")})}fadeOut(){if(this.disposed)throw new Error("Motion instance has been disposed.");return new Promise((t,n)=>{let r=this.canvas.animate([{opacity:1,transform:"scale(1)"},{opacity:0,transform:"scale(1.2)"}],{duration:300,easing:"ease-in",fill:"forwards"});r.onfinish=()=>t(),r.oncancel=()=>n("canceled")})}checkGLError(t,n){let r=t.getError();if(r!==t.NO_ERROR){for(console.group(`\u{1F534} WebGL Error in ${n}`);r!==t.NO_ERROR;){let o=this.getGLErrorName(t,r);console.error(`${o} (0x${r.toString(16)})`),r=t.getError()}console.groupEnd()}}getGLErrorName(t,n){switch(n){case t.INVALID_ENUM:return"INVALID_ENUM";case t.INVALID_VALUE:return"INVALID_VALUE";case t.INVALID_OPERATION:return"INVALID_OPERATION";case t.INVALID_FRAMEBUFFER_OPERATION:return"INVALID_FRAMEBUFFER_OPERATION";case t.OUT_OF_MEMORY:return"OUT_OF_MEMORY";case t.CONTEXT_LOST_WEBGL:return"CONTEXT_LOST_WEBGL";default:return"UNKNOWN_ERROR"}}setupGL(){let t=this.canvas.getContext("webgl2",{antialias:!1,alpha:!0});if(!t)throw new Error("WebGL2 is required but not available.");let n=of(t,af,sf);this.checkGLError(t,"setupGL: after createProgram");let r=t.createVertexArray();t.bindVertexArray(r),this.checkGLError(t,"setupGL: after VAO creation");let o=this.canvas.width||2,i=this.canvas.height||2,{positions:s,uvs:a}=Cc(o,i,this.options.borderWidth,this.options.glowWidth),c=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,c),t.bufferData(t.ARRAY_BUFFER,s,t.STATIC_DRAW);let u=t.getAttribLocation(n,"aPosition");t.enableVertexAttribArray(u),t.vertexAttribPointer(u,2,t.FLOAT,!1,0,0),this.checkGLError(t,"setupGL: after position buffer setup");let l=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,l),t.bufferData(t.ARRAY_BUFFER,a,t.STATIC_DRAW);let d=t.getAttribLocation(n,"aUV");t.enableVertexAttribArray(d),t.vertexAttribPointer(d,2,t.FLOAT,!1,0,0),this.checkGLError(t,"setupGL: after UV buffer setup");let f=t.getUniformLocation(n,"uResolution"),h=t.getUniformLocation(n,"uTime"),m=t.getUniformLocation(n,"uBorderWidth"),y=t.getUniformLocation(n,"uGlowWidth"),_=t.getUniformLocation(n,"uBorderRadius"),k=t.getUniformLocation(n,"uColors"),T=t.getUniformLocation(n,"uGlowExponent"),F=t.getUniformLocation(n,"uGlowFactor");t.useProgram(n),t.uniform1f(m,this.options.borderWidth),t.uniform1f(y,this.options.glowWidth),t.uniform1f(_,this.options.borderRadius),this.options.mode==="dark"?(t.uniform1f(T,2),t.uniform1f(F,1.8)):(t.uniform1f(T,1),t.uniform1f(F,1));let v=(this.options.colors||cf).map(uf);for(let $=0;$<v.length;$++)t.uniform3f(t.getUniformLocation(n,`uColors[${$}]`),...v[$]);this.checkGLError(t,"setupGL: after uniform setup"),t.bindVertexArray(null),t.bindBuffer(t.ARRAY_BUFFER,null),this.glr={gl:t,program:n,vao:r,positionBuffer:c,uvBuffer:l,uResolution:f,uTime:h,uBorderWidth:m,uGlowWidth:y,uBorderRadius:_,uColors:k}}render(t){if(!this.glr)return;let{gl:n,program:r,vao:o,uTime:i}=this.glr;n.useProgram(r),n.bindVertexArray(o),n.uniform1f(i,t),n.disable(n.DEPTH_TEST),n.disable(n.CULL_FACE),n.disable(n.BLEND),n.clearColor(0,0,0,0),n.clear(n.COLOR_BUFFER_BIT),n.drawArrays(n.TRIANGLES,0,24),this.checkGLError(n,"render: after draw call"),n.bindVertexArray(null)}greet(){console.log("%c\u{1F308} ai-motion 0.4.8 \u{1F308}","background: linear-gradient(90deg, #39b6ff, #bd45fb, #ff5733, #ffd600); color: white; text-shadow: 0 0 2px rgba(0, 0, 0, 0.2); font-weight: bold; font-size: 1em; padding: 2px 12px; border-radius: 6px;")}}});var Lc={};En(Lc,{SimulatorMask:()=>bf});function lf(){try{return!!(pf()||ff()||df()||hf()||gf()||mf())}catch(e){return console.warn("Error determining if page is dark:",e),!1}}function pf(){let e=["dark","dark-mode","theme-dark","night","night-mode"],t=document.documentElement,n=document.body||document.documentElement;for(let r of e)if(t.classList.contains(r)||n?.classList.contains(r))return!0;return!1}function ff(){let e=document.documentElement,t=document.body||document.documentElement;for(let n of["data-theme","data-color-mode","data-bs-theme","data-mui-color-scheme"]){let r=t?.getAttribute(n),o=e.getAttribute(n);if(r?.toLowerCase()==="dark"||o?.toLowerCase()==="dark")return!0}return!1}function df(){let e=document.querySelector('meta[name="color-scheme"]')?.content.toLowerCase();if(e==="dark"||e==="only dark")return!0;let t=window.getComputedStyle(document.documentElement).getPropertyValue("color-scheme").trim().toLowerCase();return t==="dark"||t==="only dark"}function hf(){let e=window.getComputedStyle(document.documentElement),t=window.getComputedStyle(document.body||document.documentElement),n=e.backgroundColor,r=t.backgroundColor;return oo(r)?!0:r==="transparent"||r.startsWith("rgba(0, 0, 0, 0)")?oo(n):!1}function mf(){let t=Zc(window.getComputedStyle(document.body||document.documentElement).color);return t!==null&&t>200}function gf(){let{innerWidth:e,innerHeight:t}=window,n=e*t*.5;for(let r of["#app","#root","#__next"]){let o=document.querySelector(r);if(!o)continue;let i=o.getBoundingClientRect();if(!(i.width*i.height<n)&&oo(window.getComputedStyle(o).backgroundColor))return!0}return!1}function _f(e){let t=/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(e);return t?{r:parseInt(t[1]),g:parseInt(t[2]),b:parseInt(t[3])}:null}function Zc(e){if(!e||e==="transparent"||e.startsWith("rgba(0, 0, 0, 0)"))return null;let t=_f(e);return t?.299*t.r+.587*t.g+.114*t.b:null}function oo(e,t=128){let n=Zc(e);return n!==null&&n<t}var ro,Ve,bf,Mc=co(()=>{Rc();(function(){try{if(typeof document<"u"){var e=document.createElement("style");e.appendChild(document.createTextNode(`._wrapper_1ooyb_1 {
	position: fixed;
	inset: 0;
	z-index: 2147483641; /* \u786E\u4FDD\u5728\u6240\u6709\u5143\u7D20\u4E4B\u4E0A\uFF0C\u9664\u4E86 panel */
	cursor: wait;
	overflow: hidden;

	display: none;
}

._wrapper_1ooyb_1._visible_1ooyb_11 {
	display: block;
}
/* AI \u5149\u6807\u6837\u5F0F */
._cursor_1dgwb_2 {
	position: absolute;
	width: var(--cursor-size, 75px);
	height: var(--cursor-size, 75px);
	pointer-events: none;
	z-index: 10000;
}

._cursorBorder_1dgwb_10 {
	position: absolute;
	width: 100%;
	height: 100%;
	background: linear-gradient(45deg, rgb(57, 182, 255), rgb(189, 69, 251));
	mask-image: url("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20100%20100'%20fill='none'%3e%3cg%3e%3cpath%20d='M%2015%2042%20L%2015%2036.99%20Q%2015%2031.99%2023.7%2031.99%20L%2028.05%2031.99%20Q%2032.41%2031.99%2032.41%2021.99%20L%2032.41%2017%20Q%2032.41%2012%2041.09%2016.95%20L%2076.31%2037.05%20Q%2085%2042%2076.31%2046.95%20L%2041.09%2067.05%20Q%2032.41%2072%2032.41%2062.01%20L%2032.41%2057.01%20Q%2032.41%2052.01%2023.7%2052.01%20L%2019.35%2052.01%20Q%2015%2052.01%2015%2047.01%20Z'%20fill='none'%20stroke='%23000000'%20stroke-width='6'%20stroke-miterlimit='10'%20style='stroke:%20light-dark(rgb(0,%200,%200),%20rgb(255,%20255,%20255));'/%3e%3c/g%3e%3c/svg%3e");
	mask-size: 100% 100%;
	mask-repeat: no-repeat;

	transform-origin: center;
	transform: rotate(-135deg) scale(1.2);
	margin-left: -10px;
	margin-top: -18px;
}

._cursorFilling_1dgwb_25 {
	position: absolute;
	width: 100%;
	height: 100%;
	background: url("data:image/svg+xml,%3csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%20100%20100'%3e%3cdefs%3e%3c/defs%3e%3cg%20xmlns='http://www.w3.org/2000/svg'%20style='filter:%20drop-shadow(light-dark(rgba(0,%200,%200,%200.4),%20rgba(237,%20237,%20237,%200.4))%203px%204px%204px);'%3e%3cpath%20d='M%2015%2042%20L%2015%2036.99%20Q%2015%2031.99%2023.7%2031.99%20L%2028.05%2031.99%20Q%2032.41%2031.99%2032.41%2021.99%20L%2032.41%2017%20Q%2032.41%2012%2041.09%2016.95%20L%2076.31%2037.05%20Q%2085%2042%2076.31%2046.95%20L%2041.09%2067.05%20Q%2032.41%2072%2032.41%2062.01%20L%2032.41%2057.01%20Q%2032.41%2052.01%2023.7%2052.01%20L%2019.35%2052.01%20Q%2015%2052.01%2015%2047.01%20Z'%20fill='%23ffffff'%20stroke='none'%20style='fill:%20%23ffffff;'/%3e%3c/g%3e%3c/svg%3e");
	background-size: 100% 100%;
	background-repeat: no-repeat;

	transform-origin: center;
	transform: rotate(-135deg) scale(1.2);
	margin-left: -10px;
	margin-top: -18px;
}

._cursorRipple_1dgwb_39 {
	position: absolute;
	width: 100%;
	height: 100%;
	pointer-events: none;
	margin-left: -50%;
	margin-top: -50%;

	&::after {
		content: '';
		opacity: 0;
		position: absolute;
		inset: 0;
		border: 4px solid rgba(57, 182, 255, 1);
		border-radius: 50%;
	}
}

._cursor_1dgwb_2._clicking_1dgwb_57 ._cursorRipple_1dgwb_39::after {
	animation: _cursor-ripple_1dgwb_1 300ms ease-out forwards;
}

@keyframes _cursor-ripple_1dgwb_1 {
	0% {
		transform: scale(0);
		opacity: 1;
	}
	100% {
		transform: scale(2);
		opacity: 0;
	}
}`)),document.head.appendChild(e)}}catch(t){console.error("vite-plugin-css-injected-by-js",t)}})();ro={wrapper:"_wrapper_1ooyb_1",visible:"_visible_1ooyb_11"},Ve={cursor:"_cursor_1dgwb_2",cursorBorder:"_cursorBorder_1dgwb_10",cursorFilling:"_cursorFilling_1dgwb_25",cursorRipple:"_cursorRipple_1dgwb_39",clicking:"_clicking_1dgwb_57","cursor-ripple":"_cursor-ripple_1dgwb_1"},bf=class extends EventTarget{shown=!1;wrapper=document.createElement("div");motion=null;#n=!1;#o=document.createElement("div");#t=0;#i=0;#c=0;#a=0;constructor(){super(),this.wrapper.id="page-agent-runtime_simulator-mask",this.wrapper.className=ro.wrapper,this.wrapper.setAttribute("data-browser-use-ignore","true"),this.wrapper.setAttribute("data-page-agent-ignore","true");try{let o=new vn({mode:lf()?"dark":"light",styles:{position:"absolute",inset:"0"}});this.motion=o,this.wrapper.appendChild(o.element),o.autoResize(this.wrapper)}catch(o){console.warn("[SimulatorMask] Motion overlay unavailable:",o)}this.wrapper.addEventListener("click",o=>{o.stopPropagation(),o.preventDefault()}),this.wrapper.addEventListener("mousedown",o=>{o.stopPropagation(),o.preventDefault()}),this.wrapper.addEventListener("mouseup",o=>{o.stopPropagation(),o.preventDefault()}),this.wrapper.addEventListener("mousemove",o=>{o.stopPropagation(),o.preventDefault()}),this.wrapper.addEventListener("wheel",o=>{o.stopPropagation(),o.preventDefault()}),this.wrapper.addEventListener("keydown",o=>{o.stopPropagation(),o.preventDefault()}),this.wrapper.addEventListener("keyup",o=>{o.stopPropagation(),o.preventDefault()}),this.#s(),document.body.appendChild(this.wrapper),this.#l();let e=o=>{let{x:i,y:s}=o.detail;this.setCursorPosition(i,s)},t=()=>{this.triggerClickAnimation()},n=()=>{this.wrapper.style.pointerEvents="none"},r=()=>{this.wrapper.style.pointerEvents="auto"};window.addEventListener("PageAgent::MovePointerTo",e),window.addEventListener("PageAgent::ClickPointer",t),window.addEventListener("PageAgent::EnablePassThrough",n),window.addEventListener("PageAgent::DisablePassThrough",r),this.addEventListener("dispose",()=>{window.removeEventListener("PageAgent::MovePointerTo",e),window.removeEventListener("PageAgent::ClickPointer",t),window.removeEventListener("PageAgent::EnablePassThrough",n),window.removeEventListener("PageAgent::DisablePassThrough",r)})}#s(){this.#o.className=Ve.cursor;let e=document.createElement("div");e.className=Ve.cursorRipple,this.#o.appendChild(e);let t=document.createElement("div");t.className=Ve.cursorFilling,this.#o.appendChild(t);let n=document.createElement("div");n.className=Ve.cursorBorder,this.#o.appendChild(n),this.wrapper.appendChild(this.#o)}#l(){if(this.#n)return;let e=this.#t+(this.#c-this.#t)*.2,t=this.#i+(this.#a-this.#i)*.2,n=Math.abs(e-this.#c);n>0&&(n<2?this.#t=this.#c:this.#t=e,this.#o.style.left=`${this.#t}px`);let r=Math.abs(t-this.#a);r>0&&(r<2?this.#i=this.#a:this.#i=t,this.#o.style.top=`${this.#i}px`),requestAnimationFrame(()=>this.#l())}setCursorPosition(e,t){this.#n||(this.#c=e,this.#a=t)}triggerClickAnimation(){this.#n||(this.#o.classList.remove(Ve.clicking),this.#o.getBoundingClientRect(),this.#o.classList.add(Ve.clicking))}show(){this.shown||this.#n||(this.shown=!0,this.motion?.start(),this.motion?.fadeIn(),this.wrapper.classList.add(ro.visible),this.#t=window.innerWidth/2,this.#i=window.innerHeight/2,this.#c=this.#t,this.#a=this.#i,this.#o.style.left=`${this.#t}px`,this.#o.style.top=`${this.#i}px`)}hide(){!this.shown||this.#n||(this.shown=!1,this.motion?.fadeOut(),this.motion?.pause(),this.#o.classList.remove(Ve.clicking),setTimeout(()=>{this.wrapper.classList.remove(ro.visible)},800))}dispose(){this.#n=!0,this.motion?.dispose(),this.wrapper.remove(),this.dispatchEvent(new Event("dispose"))}}});var Gf={};En(Gf,{PageAgent:()=>Vf,PageAgentCore:()=>no,tool:()=>rf});var I={};En(I,{BIGINT_FORMAT_RANGES:()=>Ut,CONSTANT_CATCH:()=>wo,Class:()=>Pn,NUMBER_FORMAT_RANGES:()=>ht,aborted:()=>ve,allowsEval:()=>Nn,assert:()=>uu,assertEqual:()=>iu,assertIs:()=>au,assertNever:()=>cu,assertNotEqual:()=>su,assignProp:()=>pe,attachSchema:()=>gt,base64ToUint8Array:()=>yo,base64urlToUint8Array:()=>Tu,cached:()=>pt,captureStackTrace:()=>Dt,cleanEnum:()=>Su,cleanRegex:()=>ft,clone:()=>me,cloneDef:()=>fu,codePointLength:()=>_t,constantCatch:()=>vo,createTransparentProxy:()=>bu,defineLazy:()=>po,defineLazyInternal:()=>L,derived:()=>Ou,esc:()=>On,escapeRegex:()=>je,explicitlyAborted:()=>Ln,extend:()=>wu,finalizeIssue:()=>Pe,floatSafeRemainder:()=>In,getElementAtPath:()=>du,getEnumValues:()=>Ye,getLengthableOrigin:()=>bt,getParsedType:()=>_u,getSizableOrigin:()=>bo,hexToUint8Array:()=>Au,hide:()=>Wt,installLazyProp:()=>Zu,isObject:()=>Ke,isPlainObject:()=>Be,issue:()=>Qe,joinValues:()=>Mt,jsonStringifyReplacer:()=>Xe,members:()=>Dn,merge:()=>ku,mergeDefs:()=>Te,normalizeParams:()=>S,nullish:()=>An,numKeys:()=>gu,objectClone:()=>lu,omit:()=>xu,optionalKeys:()=>Zn,own:()=>Ne,parsedType:()=>Mn,partial:()=>$u,pick:()=>yu,prefixIssues:()=>mt,primitiveTypes:()=>go,promiseAllObject:()=>hu,propertyKeyTypes:()=>Rn,randomString:()=>mu,rawShape:()=>dt,required:()=>zu,safeExtend:()=>vu,shallowClone:()=>mo,sizeCaps:()=>jt,slugify:()=>Cn,stringifyPrimitive:()=>Ft,toZod:()=>lo,uint8ArrayToBase64:()=>xo,uint8ArrayToBase64url:()=>Pu,uint8ArrayToHex:()=>Iu,unwrapMessage:()=>qe});function iu(e){return e}function su(e){return e}function lo(){return e=>e}function au(e){}function cu(e){throw new Error("Unexpected value in exhaustive check")}function uu(e){}function Ye(e){let t=Object.values(e).filter(r=>typeof r=="number");return Object.entries(e).filter(([r,o])=>t.indexOf(+r)===-1).map(([r,o])=>o)}function Mt(e,t="|"){return e.map(n=>Ft(n)).join(t)}function Xe(e,t){return typeof t=="bigint"?t.toString():t}var Tn=class{constructor(t){this._getter=t,this._value=void 0}get value(){let t=this._getter;return t!==void 0&&(this._value=t(),this._getter=void 0),this._value}};function pt(e){return new Tn(e)}function An(e){return e==null}function ft(e){let t=e.startsWith("^")?1:0,n=e.endsWith("$")?e.length-1:e.length;return e.slice(t,n)}function In(e,t){let n=e/t,r=Math.round(n),o=4*Number.EPSILON*Math.max(Math.abs(n),1);return Math.abs(n-r)<o?0:n-r}var uo=Symbol("evaluating");function po(e,t,n){let r;Object.defineProperty(e,t,{get(){if(r!==uo)return r===void 0&&(r=uo,r=n()),r},set(o){Object.defineProperty(e,t,{value:o})},configurable:!0})}function lu(e){return Object.create(Object.getPrototypeOf(e),Object.getOwnPropertyDescriptors(e))}function pe(e,t,n){Object.defineProperty(e,t,{value:n,writable:!0,enumerable:!0,configurable:!0})}function dt(e){let t=Object.getOwnPropertyDescriptor(e,"shape");return t?.get?t.get.raw:t?.value}function Se(e){return dt(e._zod.def)??e._zod.def.shape}function fo(e,t,n){Object.defineProperty(e,t,{get(){let r=n();return pe(this,t,r),r},enumerable:!0,configurable:!0})}function ho(e,t,n){t in e?pe(e,t,n):e[t]=n}function Ue(e,t,n,r){let o=Se(t);for(let i of n){let s=Object.getOwnPropertyDescriptor(o,i);s.enumerable&&(s.get?fo(e,i,()=>{let a=t._zod.def.shape[i];return r?r(a,i):a}):ho(e,i,r?r(s.value,i):s.value))}}function pu(e,t){for(let n of Reflect.ownKeys(t)){let r=Object.getOwnPropertyDescriptor(t,n);r.enumerable&&(r.get?fo(e,n,()=>t[n]):ho(e,n,r.value))}}function Te(...e){let t={};for(let n of e){let r=Object.getOwnPropertyDescriptors(n);Object.assign(t,r)}return Object.defineProperties({},t)}function fu(e){return Te(e._zod.def)}function du(e,t){return t?t.reduce((n,r)=>n?.[r],e):e}function hu(e){let t=Object.keys(e),n=t.map(r=>e[r]);return Promise.all(n).then(r=>{let o={};for(let i=0;i<t.length;i++)o[t[i]]=r[i];return o})}function mu(e=10){let t="abcdefghijklmnopqrstuvwxyz",n="";for(let r=0;r<e;r++)n+=t[Math.floor(Math.random()*t.length)];return n}function On(e){return JSON.stringify(e)}function Cn(e){return e.toLowerCase().trim().replace(/[^\w\s-]/g,"").replace(/[\s_-]+/g,"-").replace(/^-+|-+$/g,"")}var Dt="captureStackTrace"in Error?Error.captureStackTrace:(...e)=>{};function Ke(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}var Nn=pt(()=>{if(fe.jitless||typeof navigator<"u"&&navigator?.userAgent?.includes("Cloudflare"))return!1;try{let e=Function;return new e(""),!0}catch{return!1}});function Be(e){if(Ke(e)===!1)return!1;let t=e.constructor;if(t===void 0||typeof t!="function")return!0;let n=t.prototype;return!(Ke(n)===!1||Object.prototype.hasOwnProperty.call(n,"isPrototypeOf")===!1)}function mo(e){return Be(e)?{...e}:Array.isArray(e)?[...e]:e instanceof Map?new Map(e):e instanceof Set?new Set(e):e}function gu(e){let t=0;for(let n in e)Object.prototype.hasOwnProperty.call(e,n)&&t++;return t}var _u=e=>{let t=typeof e;switch(t){case"undefined":return"undefined";case"string":return"string";case"number":return Number.isNaN(e)?"nan":"number";case"boolean":return"boolean";case"function":return"function";case"bigint":return"bigint";case"symbol":return"symbol";case"object":return Array.isArray(e)?"array":e===null?"null":e.then&&typeof e.then=="function"&&e.catch&&typeof e.catch=="function"?"promise":typeof Map<"u"&&e instanceof Map?"map":typeof Set<"u"&&e instanceof Set?"set":typeof Date<"u"&&e instanceof Date?"date":typeof File<"u"&&e instanceof File?"file":"object";default:throw new Error(`Unknown data type: ${t}`)}},Rn=new Set(["string","number","symbol"]),go=new Set(["string","number","bigint","boolean","symbol","undefined"]);function je(e){return e.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function me(e,t,n){let r=new e._zod.constr(t??e._zod.def);return(!t||n?.parent)&&(r._zod.parent=e),r}function S(e){let t=e;if(!t)return{};if(typeof t=="string")return{error:()=>t};if(t?.message!==void 0){if(t?.error!==void 0)throw new Error("Cannot specify both `message` and `error` params");t.error=t.message}return delete t.message,typeof t.error=="string"?{...t,error:()=>t.error}:t}function bu(e){let t;return new Proxy({},{get(n,r,o){return t??(t=e()),Reflect.get(t,r,o)},set(n,r,o,i){return t??(t=e()),Reflect.set(t,r,o,i)},has(n,r){return t??(t=e()),Reflect.has(t,r)},deleteProperty(n,r){return t??(t=e()),Reflect.deleteProperty(t,r)},ownKeys(n){return t??(t=e()),Reflect.ownKeys(t)},getOwnPropertyDescriptor(n,r){return t??(t=e()),Reflect.getOwnPropertyDescriptor(t,r)},defineProperty(n,r,o){return t??(t=e()),Reflect.defineProperty(t,r,o)}})}function Ft(e){return typeof e=="bigint"?e.toString()+"n":typeof e=="string"?`"${e}"`:`${e}`}function Zn(e){return Object.keys(e).filter(t=>e[t]._zod.optin!==void 0&&e[t]._zod.optout==="optional")}var ht={safeint:[Number.MIN_SAFE_INTEGER,Number.MAX_SAFE_INTEGER],int32:[-2147483648,2147483647],uint32:[0,4294967295],float32:[-34028234663852886e22,34028234663852886e22],float64:[-Number.MAX_VALUE,Number.MAX_VALUE]},Ut={int64:[BigInt("-9223372036854775808"),BigInt("9223372036854775807")],uint64:[BigInt(0),BigInt("18446744073709551615")]};function yu(e,t){let n=e._zod.def,r=n.checks;if(r&&r.length>0)throw new Error(".pick() cannot be used on object schemas containing refinements");let i={};return Ue(i,e,Bt(e,t)),me(e,Te(n,{shape:i,checks:[]}))}function Bt(e,t){let n=Se(e),r=[];for(let o of Reflect.ownKeys(t)){if(!Object.getOwnPropertyDescriptor(n,o)?.enumerable)throw new Error(`Unrecognized key: "${String(o)}"`);t[o]&&r.push(o)}return r}function xu(e,t){let n=e._zod.def,r=n.checks;if(r&&r.length>0)throw new Error(".omit() cannot be used on object schemas containing refinements");let i=new Set(Bt(e,t)),s={};return Ue(s,e,Reflect.ownKeys(Se(e)).filter(a=>!i.has(a))),me(e,Te(n,{shape:s,checks:[]}))}function wu(e,t){if(!Be(t))throw new Error("Invalid input to extend: expected a plain object");let n=e._zod.def.checks;if(n&&n.length>0){let o=Se(e);for(let i of Reflect.ownKeys(t))if(Object.getOwnPropertyDescriptor(o,i)!==void 0)throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.")}return me(e,Te(e._zod.def,{shape:_o(e,t)}))}function _o(e,t){let n={};return Ue(n,e,Reflect.ownKeys(Se(e))),pu(n,t),n}function vu(e,t){if(!Be(t))throw new Error("Invalid input to safeExtend: expected a plain object");return me(e,Te(e._zod.def,{shape:_o(e,t)}))}function ku(e,t){if(!t?._zod?.def)throw new Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");if(e._zod.def.checks?.length)throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");let n={};Ue(n,e,Reflect.ownKeys(Se(e))),Ue(n,t,Reflect.ownKeys(Se(t)));let r=Te(e._zod.def,{shape:n,get catchall(){return t._zod.def.catchall},checks:t._zod.def.checks??[]});return me(e,r)}function $u(e,t,n,r="partial"){let i=t._zod.def.checks;if(i&&i.length>0)throw new Error(`.${r}() cannot be used on object schemas containing refinements`);let a=n?new Set(Bt(t,n)):void 0,c={};return Ue(c,t,Reflect.ownKeys(Se(t)),e&&((u,l)=>a&&!a.has(l)?u:new e({type:"optional",innerType:u}))),me(t,Te(t._zod.def,{shape:c,checks:[]}))}function zu(e,t,n){let r=n?new Set(Bt(t,n)):void 0,o={};return Ue(o,t,Reflect.ownKeys(Se(t)),(i,s)=>r&&!r.has(s)?i:new e({type:"nonoptional",innerType:i})),me(t,Te(t._zod.def,{shape:o}))}function ve(e,t=0){if(e.aborted===!0)return!0;for(let n=t;n<e.issues.length;n++)if(e.issues[n]?.continue!==!0)return!0;return!1}function Ln(e,t=0){if(e.aborted===!0)return!0;for(let n=t;n<e.issues.length;n++)if(e.issues[n]?.continue===!1)return!0;return!1}function mt(e,t){return t.map(n=>{var r;return(r=n).path??(r.path=[]),n.path.unshift(e),n})}function qe(e){return typeof e=="string"?e:e?.message}function jt(e){let t=[];for(let n of e??[]){let r=n._zod.def;if(!/_(length|size)$|_equals$/.test(r.check))break;let o=r.maximum??r.length??r.size;o>=0&&t.push([o,n])}return t}function gt(e,t,n){var r;for(let o=t;o<e.length;o++)(r=e[o]).schema??(r.schema=n)}function Pe(e,t,n){var r;let o=e.inst?._zod?.traits;o?.has("$ZodType")&&(o.has("$ZodCheck")?(r=e).schema??(r.schema=e.inst):e.schema=e.inst);let i=e.schema!==e.inst?e.schema?._zod.def?.error:void 0,s=e.message?e.message:qe(e.inst?._zod.def?.error?.(e))??qe(i?.(e))??qe(t?.error?.(e))??qe(n.customError?.(e))??qe(n.localeError?.(e))??"Invalid input",a={};for(let c of Object.keys(e))c==="inst"||c==="schema"||c==="continue"||c==="input"||c==="__proto__"||(a[c]=e[c]);return a.path??(a.path=[]),a.message=s,t?.reportInput&&(a.input=e.input),a}function bo(e){return e instanceof Set?"set":e instanceof Map?"map":e instanceof File?"file":"unknown"}var Eu=/[\uD800-\uDBFF]/;function _t(e){let t=e.length;if(!Eu.test(e))return t;let n=t;for(let r=0;r<t-1;r++)(e.charCodeAt(r)&64512)===55296&&(e.charCodeAt(r+1)&64512)===56320&&(n--,r++);return n}function bt(e){return Array.isArray(e)?"array":typeof e=="string"?"string":"unknown"}function Mn(e){let t=typeof e;switch(t){case"number":return Number.isNaN(e)?"nan":"number";case"object":{if(e===null)return"null";if(Array.isArray(e))return"array";let n=e;if(n&&Object.getPrototypeOf(n)!==Object.prototype&&"constructor"in n&&n.constructor)return n.constructor.name}}return t}function Qe(...e){let[t,n,r]=e;return typeof t=="string"?{message:t,code:"custom",input:n,inst:r}:{...t}}function Su(e){return Object.entries(e).filter(([t,n])=>Number.isNaN(Number.parseInt(t,10))).map(t=>t[1])}function yo(e){let t=atob(e),n=new Uint8Array(t.length);for(let r=0;r<t.length;r++)n[r]=t.charCodeAt(r);return n}function xo(e){let t="";for(let n=0;n<e.length;n++)t+=String.fromCharCode(e[n]);return btoa(t)}function Tu(e){let t=e.replace(/-/g,"+").replace(/_/g,"/"),n="=".repeat((4-t.length%4)%4);return yo(t+n)}function Pu(e){return xo(e).replace(/\+/g,"-").replace(/\//g,"_").replace(/=/g,"")}function Au(e){let t=e.replace(/^0x/,"");if(t.length%2!==0)throw new Error("Invalid hex string length");let n=new Uint8Array(t.length/2);for(let r=0;r<t.length;r+=2)n[r/2]=Number.parseInt(t.slice(r,r+2),16);return n}function Iu(e){return Array.from(e).map(t=>t.toString(16).padStart(2,"0")).join("")}var Pn=class{constructor(...t){}};function Dn(e,t){for(let n in t){let r=Object.getOwnPropertyDescriptor(t,n);r.get?Object.defineProperty(e,n,{...r,enumerable:!1}):Cu(e,n,r.value)}}function Ne(e,t,n,r=!0){return Object.defineProperty(e,t,{configurable:!0,writable:!0,enumerable:r,value:n}),n}function Wt(e,t,n){return Ne(e,t,n,!1)}function Ou(e,t){for(let n in e){let r=e[n];Object.defineProperty(t,n,{configurable:!0,enumerable:!0,get(){return Ne(this,n,r(this))},set(o){Ne(this,n,o)}})}return t}function Cu(e,t,n){Object.defineProperty(e,t,{configurable:!0,get(){return this==null?n:Ne(this,t,n.bind(this))},set(r){Ne(this,t,r)}})}function Nu(e,t){let n=Object.getPrototypeOf(e);return t in n?void 0:n}var Sn,Ce=!1,Ru={configurable:!0,get(){Ce=!0}};function L(e,t,n){let r=Object.getPrototypeOf(e._zod);if(t in r&&Sn!==e._zod){Sn=void 0;return}Sn=e._zod,Object.defineProperty(r,t,{configurable:!0,get(){Object.defineProperty(this,t,Ru);let o=Ce;Ce=!1;try{let i=n(this);return Ce?delete this[t]:Object.defineProperty(this,t,{configurable:!0,writable:!0,value:i}),Ce=Ce||o,i}catch(i){throw delete this[t],Ce=Ce||o,i}},set(o){Object.defineProperty(this,t,{configurable:!0,writable:!0,value:o})}})}function Zu(e,t,n,r){let o=Nu(e,t);o&&Object.defineProperty(o,t,{configurable:!0,get(){let i={configurable:!0,writable:!0,enumerable:r,value:void 0};return Object.defineProperty(this,t,i),i.value=n(this),Object.defineProperty(this,t,i),i.value},set(i){Object.defineProperty(this,t,{configurable:!0,writable:!0,enumerable:r,value:i})}})}var wo="~constantCatch";function vo(e){let t=()=>e;return t[wo]=!0,t}var ko;var Fn={value:void 0,enumerable:!1},$o="captureStackTrace"in Error?Error:null;function Lu(e){let t=$o;if(t){let n=t.stackTraceLimit;if(typeof n=="number"){try{t.stackTraceLimit=0}catch{return $o=null,new e}try{return new e}finally{t.stackTraceLimit=n}}}return new e}function g(e,t,n,r){let o={};function i(f){this.def=f,this.constr=d,this.traits=new Set}i.prototype=o;let s=n,a=s&&new WeakSet;function c(f,h){if(f._zod){if(f._zod.traits.has(e))return}else{Fn.value=new i(h);try{Object.defineProperty(f,"_zod",Fn)}finally{Fn.value=void 0}}if(f._zod.traits.add(e),t(f,h),a){let y=Object.getPrototypeOf(f),_=f._zod.constr.prototype,k=y;for(;k&&k!==_;)k=Object.getPrototypeOf(k);let T=k??y;a.has(T)||(a.add(T),Dn(T,s))}let m=d.prototype;for(let y in m)Object.prototype.hasOwnProperty.call(m,y)&&(y in f||(f[y]=m[y].bind(f)))}let u=r?.Parent??Object;class l extends u{}Object.defineProperty(l,"name",{value:e});function d(f){let h=r?.Parent?Lu(l):this;c(h,f);let m=h._zod.deferred;if(m){for(let _ of m)_();h._zod.deferred=void 0}let y=globalThis.__zod_globalConfig?.postProcessor;return y&&y(h),h}return Object.defineProperty(d,"init",{value:c}),Object.defineProperty(d,Symbol.hasInstance,{value:f=>r?.Parent&&f instanceof r.Parent?!0:f?._zod?.traits?.has(e)}),Object.defineProperty(d,"name",{value:e}),d}var ke=class extends Error{constructor(){super("Encountered Promise during synchronous parse. Use .parseAsync() instead.")}},et=class extends Error{constructor(t){super(`Encountered unidirectional transform during encode: ${t}`),this.name="ZodEncodeError"}};(ko=globalThis).__zod_globalConfig??(ko.__zod_globalConfig={});var fe=globalThis.__zod_globalConfig;function ge(e){return e&&Object.assign(fe,e),fe}function Mu(){let e=this._zod;return e.message??(e.message=JSON.stringify(e.def,Xe,2)),e.message}function Du(e){this._zod.message=e}var Fu={get:Mu,set:Du,enumerable:!0,configurable:!0},Bn={value:void 0,enumerable:!1},zo=new WeakSet([Object.prototype,Error.prototype]),Eo=(e,t)=>{e.name="$ZodError",Bn.value=t,Object.defineProperty(e,"issues",Bn),Bn.value=void 0,Object.defineProperty(e,"message",Fu);let n=Object.getPrototypeOf(e);zo.has(n)||(zo.add(n),Object.defineProperty(n,"toString",{configurable:!0,enumerable:!1,get(){let r=()=>this.message;return Object.defineProperty(this,"toString",{value:r,configurable:!0,writable:!0}),r},set(r){Object.defineProperty(this,"toString",{value:r,configurable:!0,writable:!0})}}))},So=g("$ZodError",Eo),Qf=g("$ZodError",Eo,void 0,{Parent:Error});function Uu(e,t,n){return Object.prototype.hasOwnProperty.call(e,t)||(t==="__proto__"?Object.defineProperty(e,t,{value:n(),writable:!0,enumerable:!0,configurable:!0}):e[t]=n()),e[t]}function jn(e,t=n=>n.message){let n={},r=[];for(let o of e.issues)o.path.length>0?Uu(n,o.path[0],()=>[]).push(t(o)):r.push(t(o));return{formErrors:r,fieldErrors:n}}function Wn(e,t=n=>n.message){let n={_errors:[]},r=(o,i=[])=>{for(let s of o.issues)if(s.code==="invalid_union"&&s.errors.length)s.errors.map(a=>r({issues:a},[...i,...s.path]));else if(s.code==="invalid_key")r({issues:s.issues},[...i,...s.path]);else if(s.code==="invalid_element")r({issues:s.issues},[...i,...s.path]);else{let a=[...i,...s.path];if(a.length===0)n._errors.push(t(s));else{let c=n,u=0;for(;u<a.length;){let l=a[u],d=u===a.length-1;if(l==="_errors"){d&&c._errors.push(t(s)),u++;continue}Object.prototype.hasOwnProperty.call(c,l)||Object.defineProperty(c,l,{value:{_errors:[]},enumerable:!0,writable:!0,configurable:!0});let f=c[l];d&&f._errors.push(t(s)),c=f,u++}}}};return r(e),n}function Bu(e){let t=[],n=e.map(r=>typeof r=="object"?r.key:r);for(let r of n)typeof r=="number"?t.push(`[${r}]`):typeof r=="symbol"?t.push(`[${JSON.stringify(String(r))}]`):/[^\w$]/.test(r)?t.push(`[${JSON.stringify(r)}]`):(t.length&&t.push("."),t.push(r));return t.join("")}function yt(e){let t=[],n=[...e.issues].sort((r,o)=>(r.path??[]).length-(o.path??[]).length);for(let r of n)t.push(`\u2716 ${r.message}`),r.path?.length&&t.push(`  \u2192 at ${Bu(r.path)}`);return t.join(`
`)}function Vt(e,t){return{callee:t?.callee??e,Err:t?.Err}}var Gt=e=>{let t=(n,r,o,i)=>{let s=o?{...o,async:!1}:{async:!1},a=n._zod.run({value:r,issues:[]},s);if(a instanceof Promise)throw new ke;if(a.issues.length){let c=new(i?.Err??e)(a.issues.map(u=>Pe(u,s,ge())));throw Dt(c,i?.callee??t),c}return a.value};return t};var Jt=e=>{let t=async(n,r,o,i)=>{let s=o?{...o,async:!0}:{async:!0},a=n._zod.run({value:r,issues:[]},s);if(a instanceof Promise&&(a=await a),a.issues.length){let c=new(i?.Err??e)(a.issues.map(u=>Pe(u,s,ge())));throw Dt(c,i?.callee??t),c}return a.value};return t};var Ht=e=>(t,n,r)=>{let o=r?{...r,async:!1}:{async:!1},i=t._zod.run({value:n,issues:[]},o);if(i instanceof Promise)throw new ke;return i.issues.length?To(e,i.issues,o):{success:!0,data:i.value}};function To(e,t,n){let r;return{success:!1,get error(){return r||(r=new e(t.map(o=>Pe(o,n,ge()))),t=void 0,n=void 0),r},set error(o){r=o,t=void 0,n=void 0}}}var qt=e=>async(t,n,r)=>{let o=r?{...r,async:!0}:{async:!0},i=t._zod.run({value:n,issues:[]},o);return i instanceof Promise&&(i=await i),i.issues.length?To(e,i.issues,o):{success:!0,data:i.value}};var ju=Symbol.for("zod.compile.invalid"),Wu=Symbol.for("zod.compile.fallback"),Vn=((e,t,n)=>{let r=e._zod.bag.validator;if(r!==void 0){if(r(t)!==ju)return!0;if(r.definite===!0&&n===void 0)return!1}return Vu(e,t,n)});function Vu(e,t,n){let r=n?{...n,async:!1,abortEarly:!0}:{async:!1,abortEarly:!0},o=e._zod.bag.fallbackRun,i;if(o?(r[Wu]=!0,i=o({value:t,issues:[]},r)):i=e._zod.run({value:t,issues:[]},r),i instanceof Promise)throw new ke;return i.issues.length===0}var Gn=async(e,t,n)=>{let r=n?{...n,async:!0,abortEarly:!0}:{async:!0,abortEarly:!0},o=e._zod.run({value:t,issues:[]},r);return o instanceof Promise&&(o=await o),o.issues.length===0},Po=e=>{let t=Gt(e),n=(r,o,i,s)=>{let a=i?{...i,direction:"backward"}:{direction:"backward"};return t(r,o,a,Vt(n,s))};return n};var Ao=e=>{let t=Gt(e),n=(r,o,i,s)=>t(r,o,i,Vt(n,s));return n};var Io=e=>{let t=Jt(e),n=async(r,o,i,s)=>{let a=i?{...i,direction:"backward"}:{direction:"backward"};return await t(r,o,a,Vt(n,s))};return n};var Oo=e=>{let t=Jt(e),n=async(r,o,i,s)=>await t(r,o,i,Vt(n,s));return n};var Co=e=>(t,n,r)=>{let o=r?{...r,direction:"backward"}:{direction:"backward"};return Ht(e)(t,n,o)};var No=e=>(t,n,r)=>Ht(e)(t,n,r);var Ro=e=>async(t,n,r)=>{let o=r?{...r,direction:"backward"}:{direction:"backward"};return qt(e)(t,n,o)};var Zo=e=>async(t,n,r)=>qt(e)(t,n,r);var Lo=/^[cC][0-9a-z]{6,}$/,Mo=/^[0-9a-z]+$/,Do=/^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/,Fo=/^[0-9a-vA-V]{20}$/,Uo=/^[A-Za-z0-9]{27}$/,Bo=/^[a-zA-Z0-9_-]{21}$/;function jo(e){return new RegExp(`^[a-zA-Z0-9_-]{${e}}$`)}var Wo=/^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;var Vo=/^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/,Hn=e=>e?new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${e}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`):/^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;var Go=/^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;var Gu="^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$";function Jo(){return new RegExp(Gu,"u")}var Ho=/^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/,qo=/^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;var Ko=/^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/,Yo=/^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/,Xo=/^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/,Qo=/^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/;var ei=/^https?$/,ti=/^\+[1-9]\d{6,14}$/;var ni="(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))";function Ju(e){return new RegExp(`^${e}$`)}var ri=Ju(ni);function Jn(e){let t="(?:[01]\\d|2[0-3]):[0-5]\\d";return typeof e.precision=="number"?e.precision===-1?`${t}`:e.precision===0?`${t}:[0-5]\\d`:`${t}:[0-5]\\d\\.\\d{${e.precision}}`:e.seconds?`${t}:[0-5]\\d(?:\\.\\d+)?`:`${t}(?::[0-5]\\d(?:\\.\\d+)?)?`}function oi(e){return new RegExp(`^${Jn(e)}$`)}function ii(e){let t=["Z"];e.offset&&t.push("([+-](?:[01]\\d|2[0-3]):[0-5]\\d)");let n=`${Jn({precision:e.precision,seconds:!0})}(?:${t.join("|")})`,r=e.local?`${n}|${Jn({precision:e.precision})}`:n;return new RegExp(`^${ni}T(?:${r})$`)}var si=/^[\s\S]{0,}$/;var qn=/^-?\d+$/,Kt=/^-?\d+(?:\.\d+)?$/,ai=/^(?:true|false)$/i;var ci=/^[^A-Z]*$/,ui=/^[^a-z]*$/;var oe=g("$ZodCheck",(e,t)=>{var n;e._zod??(e._zod={}),e._zod.def=t,(n=e._zod).onattach??(n.onattach=[])});var Kn=e=>{let t=e.value;return!An(t)&&t.length!==void 0},Yt={number:"number",bigint:"bigint",object:"date"},Yn=g("$ZodCheckLessThan",(e,t)=>{oe.init(e,t);let n=Yt[typeof t.value];e._zod.check=r=>{(t.inclusive?r.value<=t.value:r.value<t.value)||r.issues.push({origin:Yt[typeof r.value]??n,code:"too_big",maximum:typeof t.value=="object"?t.value.getTime():t.value,input:r.value,inclusive:t.inclusive,inst:e,continue:!t.abort})}}),Xn=g("$ZodCheckGreaterThan",(e,t)=>{oe.init(e,t);let n=Yt[typeof t.value];e._zod.check=r=>{(t.inclusive?r.value>=t.value:r.value>t.value)||r.issues.push({origin:Yt[typeof r.value]??n,code:"too_small",minimum:typeof t.value=="object"?t.value.getTime():t.value,input:r.value,inclusive:t.inclusive,inst:e,continue:!t.abort})}}),li=g("$ZodCheckMultipleOf",(e,t)=>{oe.init(e,t),e._zod.check=n=>{if(typeof n.value!=typeof t.value)throw new Error("Cannot mix number and bigint in multiple_of check.");(typeof n.value=="bigint"?t.value!==BigInt(0)&&n.value%t.value===BigInt(0):In(n.value,t.value)===0)||n.issues.push({origin:typeof n.value,code:"not_multiple_of",divisor:t.value,input:n.value,inst:e,continue:!t.abort})}}),pi=g("$ZodCheckNumberFormat",(e,t)=>{oe.init(e,t),t.format=t.format||"float64";let n=t.format?.includes("int"),r=n?"int":"number",[o,i]=ht[t.format];e._zod.check=s=>{let a=s.value;if(n){if(!Number.isInteger(a)){s.issues.push({expected:r,format:t.format,code:"invalid_type",continue:!1,input:a,inst:e});return}if(!Number.isSafeInteger(a)){a>0?s.issues.push({input:a,code:"too_big",maximum:Number.MAX_SAFE_INTEGER,note:"Integers must be within the safe integer range.",inst:e,origin:r,inclusive:!0,continue:!t.abort}):s.issues.push({input:a,code:"too_small",minimum:Number.MIN_SAFE_INTEGER,note:"Integers must be within the safe integer range.",inst:e,origin:r,inclusive:!0,continue:!t.abort});return}}a<o&&s.issues.push({origin:"number",input:a,code:"too_small",minimum:o,inclusive:!0,inst:e,continue:!t.abort}),a>i&&s.issues.push({origin:"number",input:a,code:"too_big",maximum:i,inclusive:!0,inst:e,continue:!t.abort})}});var fi=g("$ZodCheckMaxLength",(e,t)=>{var n;oe.init(e,t),(n=e._zod.def).when??(n.when=Kn),e._zod.check=r=>{let o=r.value,i=o.length;if((typeof o=="string"&&i>t.maximum?_t(o):i)<=t.maximum)return;let a=bt(o);r.issues.push({origin:a,code:"too_big",maximum:t.maximum,inclusive:!0,input:o,inst:e,continue:!t.abort})}}),di=g("$ZodCheckMinLength",(e,t)=>{var n;oe.init(e,t),(n=e._zod.def).when??(n.when=Kn),e._zod.check=r=>{let o=r.value,i=o.length;if((typeof o=="string"&&i>=t.minimum&&i<t.minimum*2?_t(o):i)>=t.minimum)return;let a=bt(o);r.issues.push({origin:a,code:"too_small",minimum:t.minimum,inclusive:!0,input:o,inst:e,continue:!t.abort})}}),hi=g("$ZodCheckLengthEquals",(e,t)=>{var n;oe.init(e,t),(n=e._zod.def).when??(n.when=Kn),e._zod.check=r=>{let o=r.value,i=o.length,s=typeof o=="string"&&i>=t.length&&i<=t.length*2?_t(o):i;if(s===t.length)return;let a=bt(o),c=s>t.length;r.issues.push({origin:a,...c?{code:"too_big",maximum:t.length}:{code:"too_small",minimum:t.length},inclusive:!0,exact:!0,input:r.value,inst:e,continue:!t.abort})}}),xt=g("$ZodCheckStringFormat",(e,t)=>{var n,r;oe.init(e,t),t.pattern?(n=e._zod).check??(n.check=o=>{t.pattern.lastIndex=0,!t.pattern.test(o.value)&&o.issues.push({origin:"string",code:"invalid_format",format:t.format,input:o.value,...t.pattern?{pattern:t.pattern.toString()}:{},inst:e,continue:!t.abort})}):(r=e._zod).check??(r.check=()=>{})}),mi=g("$ZodCheckRegex",(e,t)=>{xt.init(e,t),e._zod.check=n=>{t.pattern.lastIndex=0,!t.pattern.test(n.value)&&n.issues.push({origin:"string",code:"invalid_format",format:"regex",input:n.value,pattern:t.pattern.toString(),inst:e,continue:!t.abort})}}),gi=g("$ZodCheckLowerCase",(e,t)=>{t.pattern??(t.pattern=ci),xt.init(e,t)}),_i=g("$ZodCheckUpperCase",(e,t)=>{t.pattern??(t.pattern=ui),xt.init(e,t)}),bi=g("$ZodCheckIncludes",(e,t)=>{oe.init(e,t);let n=je(t.includes),r=new RegExp(typeof t.position=="number"?`^.{${t.position},}${n}`:n);t.pattern=r,e._zod.check=o=>{o.value.includes(t.includes,t.position)||o.issues.push({origin:"string",code:"invalid_format",format:"includes",includes:t.includes,input:o.value,inst:e,continue:!t.abort})}}),yi=g("$ZodCheckStartsWith",(e,t)=>{oe.init(e,t);let n=new RegExp(`^${je(t.prefix)}.*`);t.pattern??(t.pattern=n),e._zod.check=r=>{r.value.startsWith(t.prefix)||r.issues.push({origin:"string",code:"invalid_format",format:"starts_with",prefix:t.prefix,input:r.value,inst:e,continue:!t.abort})}}),xi=g("$ZodCheckEndsWith",(e,t)=>{oe.init(e,t);let n=new RegExp(`.*${je(t.suffix)}$`);t.pattern??(t.pattern=n),e._zod.check=r=>{r.value.endsWith(t.suffix)||r.issues.push({origin:"string",code:"invalid_format",format:"ends_with",suffix:t.suffix,input:r.value,inst:e,continue:!t.abort})}});var wi=g("$ZodCheckOverwrite",(e,t)=>{oe.init(e,t),e._zod.check=n=>{n.value=t.tx(n.value)}});var Xt=class{constructor(t=[],n={}){this.content=[],this.indent=0,this.args=t,this.closed=n}indented(t){this.indent+=1;try{t(this)}finally{this.indent-=1}}write(t){if(typeof t=="function"){t(this,{execution:"sync"}),t(this,{execution:"async"});return}let r=t.split(`
`).filter(s=>s),o=Math.min(...r.map(s=>s.length-s.trimStart().length)),i=r.map(s=>s.slice(o)).map(s=>" ".repeat(this.indent*2)+s);for(let s of i)this.content.push(s)}compile(){let t=Function,n=this?.content??[""];return new t(...Object.keys(this.closed),`return function (${this.args.join(", ")}) {
${n.join(`
`)}
};`)(...Object.values(this.closed))}};var ki={major:4,minor:6,patch:7};var G=g("$ZodType",(e,t)=>{var n;e??(e={}),e._zod.def=t,e._zod.bag=e._zod.bag||{},e._zod.version=ki;let r=e._zod.def.checks,o=e._zod.traits.has("$ZodCheck")?[e,...r??[]]:r?.length?[...r]:[];for(let i of o)for(let s of i._zod.onattach)s(e);if(o.length===0)(n=e._zod).deferred??(n.deferred=[]),e._zod.deferred?.push(()=>{e._zod.run=e._zod.parse});else{let i=(a,c,u)=>{if(a.memo)return a;let l=ve(a),d;for(let f of c){if(f._zod.def.when){if(Ln(a)||!f._zod.def.when(a))continue}else if(l)continue;let h=a.issues.length,m=f._zod.check(a);if(m instanceof Promise&&u?.async===!1)throw new ke;if(d||m instanceof Promise)d=(d??Promise.resolve()).then(async()=>{await m,a.issues.length!==h&&(gt(a.issues,h,e),l||(l=ve(a,h)))});else{if(a.issues.length===h)continue;gt(a.issues,h,e),l||(l=ve(a,h))}}return d?d.then(()=>a):a},s=(a,c,u)=>{if(ve(a))return a.aborted=!0,a;let l=i(c,o,u);if(l instanceof Promise){if(u.async===!1)throw new ke;return l.then(d=>e._zod.parse(d,u))}return e._zod.parse(l,u)};e._zod.run=(a,c)=>{if(c.skipChecks)return e._zod.parse(a,c);if(c.direction==="backward"){let l=e._zod.parse({value:a.value,issues:[]},{...c,skipChecks:!0});return l instanceof Promise?l.then(d=>s(d,a,c)):s(l,a,c)}let u=e._zod.parse(a,c);if(u instanceof Promise){if(c.async===!1)throw new ke;return u.then(l=>i(l,o,c))}return i(u,o,c)}}},{get"~standard"(){return Wt(this,"~standard",er(this))},set"~standard"(e){Ne(this,"~standard",e)}}),Ni=(e,t)=>e.issues.length?{issues:e.issues.map(n=>Pe(n,t,ge()))}:{value:e.value};async function Hu(e,t){let n={async:!0};return Ni(await e._zod.run({value:t,issues:[]},n),n)}function er(e){return{validate:t=>{let n={async:!1};try{let r=e._zod.run({value:t,issues:[]},n);if(!(r instanceof Promise))return Ni(r,n)}catch{}return Hu(e,t)},vendor:"zod",version:1}}var nn=g("$ZodString",(e,t)=>{G.init(e,t),e._zod.pattern=t.pattern??si,e._zod.parse=(n,r)=>{if(t.coerce)try{n.value=String(n.value)}catch{}return typeof n.value=="string"||n.issues.push({expected:"string",code:"invalid_type",input:n.value,inst:e}),n}}),j=g("$ZodStringFormat",(e,t)=>{xt.init(e,t),nn.init(e,t)}),Ri=g("$ZodGUID",(e,t)=>{t.pattern??(t.pattern=Vo),j.init(e,t)}),Zi=g("$ZodUUID",(e,t)=>{if(t.version){let r={v1:1,v2:2,v3:3,v4:4,v5:5,v6:6,v7:7,v8:8}[t.version];if(r===void 0)throw new Error(`Invalid UUID version: "${t.version}"`);t.pattern??(t.pattern=Hn(r))}else t.pattern??(t.pattern=Hn());j.init(e,t)}),Li=g("$ZodEmail",(e,t)=>{t.pattern??(t.pattern=Go),j.init(e,t)}),Mi=1,en=2;function Di(e){try{return typeof URL<"u"&&typeof URL.canParse=="function"?URL.canParse(e):(new URL(e),!0)}catch{return!1}}function qu(e,t){return!("normalize"in t)&&!("hostname"in t)&&!("protocol"in t)?Di(e)||en:Ku(e,t)}function Ku(e,t){if(!t.normalize&&t.protocol?.source===ei.source&&!/^https?:\/\//i.test(e))return Mi;try{if(typeof URL<"u"){let n=URL;if(typeof n.parse=="function")return n.parse(e)??en}return new URL(e)}catch{return en}}var Yu=/[\t\n\r]/g;function $i(e){return e.replace(Yu,"")}function Xu(e,t){return t.lastIndex=0,t.test(e.hostname)}function Qu(e,t){return t.lastIndex=0,t.test(e.protocol.endsWith(":")?e.protocol.slice(0,-1):e.protocol)}var Fi=g("$ZodURL",(e,t)=>{j.init(e,t),e._zod.check=n=>{try{let r=n.value.trim(),o=qu(r,t);if(o===Mi){n.issues.push({code:"invalid_format",format:"url",note:"Invalid URL format",input:n.value,inst:e,continue:!t.abort});return}if(o===en){n.issues.push({code:"invalid_format",format:"url",input:n.value,inst:e,continue:!t.abort});return}if(o===!0){n.value=$i(r);return}t.hostname&&!Xu(o,t.hostname)&&n.issues.push({code:"invalid_format",format:"url",note:"Invalid hostname",pattern:t.hostname.source,input:n.value,inst:e,continue:!t.abort}),t.protocol&&!Qu(o,t.protocol)&&n.issues.push({code:"invalid_format",format:"url",note:"Invalid protocol",pattern:t.protocol.source,input:n.value,inst:e,continue:!t.abort}),n.value=t.normalize?o.href:$i(r);return}catch{n.issues.push({code:"invalid_format",format:"url",input:n.value,inst:e,continue:!t.abort})}}}),Ui=g("$ZodEmoji",(e,t)=>{t.pattern??(t.pattern=Jo()),j.init(e,t)}),Bi=g("$ZodNanoID",(e,t)=>{if(t.length!==void 0&&(!Number.isInteger(t.length)||t.length<1))throw new Error(`Invalid nanoid length: ${t.length}`);t.pattern??(t.pattern=t.length===void 0?Bo:jo(t.length)),j.init(e,t)}),ji=g("$ZodCUID",(e,t)=>{t.pattern??(t.pattern=Lo),j.init(e,t)}),Wi=g("$ZodCUID2",(e,t)=>{t.pattern??(t.pattern=Mo),j.init(e,t)}),Vi=g("$ZodULID",(e,t)=>{t.pattern??(t.pattern=Do),j.init(e,t)}),Gi=g("$ZodXID",(e,t)=>{t.pattern??(t.pattern=Fo),j.init(e,t)}),Ji=g("$ZodKSUID",(e,t)=>{t.pattern??(t.pattern=Uo),j.init(e,t)}),Hi=g("$ZodISODateTime",(e,t)=>{t.pattern??(t.pattern=ii(t)),j.init(e,t)}),qi=g("$ZodISODate",(e,t)=>{t.pattern??(t.pattern=ri),j.init(e,t)}),Ki=g("$ZodISOTime",(e,t)=>{t.pattern??(t.pattern=oi(t)),j.init(e,t)}),Yi=g("$ZodISODuration",(e,t)=>{t.pattern??(t.pattern=Wo),j.init(e,t)}),Xi=g("$ZodIPv4",(e,t)=>{t.pattern??(t.pattern=Ho),j.init(e,t)}),el=/^[0-9a-fA-F:.]+$/;function Qi(e){return el.test(e)?Di(`http://[${e}]`):!1}var es=g("$ZodIPv6",(e,t)=>{t.pattern??(t.pattern=qo),j.init(e,t),e._zod.check=n=>{Qi(n.value)||n.issues.push({code:"invalid_format",format:"ipv6",input:n.value,inst:e,continue:!t.abort})}});var ts=g("$ZodCIDRv4",(e,t)=>{t.pattern??(t.pattern=Ko),j.init(e,t)});function tl(e){let t=e.split("/");if(t.length!==2)return!1;let[n,r]=t;if(!r)return!1;let o=Number(r);return`${o}`!==r||o<0||o>128?!1:Qi(n)}var ns=g("$ZodCIDRv6",(e,t)=>{t.pattern??(t.pattern=Yo),j.init(e,t),e._zod.check=n=>{tl(n.value)||n.issues.push({code:"invalid_format",format:"cidrv6",input:n.value,inst:e,continue:!t.abort})}});function rs(e){if(e==="")return!0;if(/\s/.test(e)||e.length%4!==0)return!1;try{return atob(e),!0}catch{return!1}}var tr=/^[0-9a-zA-Z+/]*={0,2}$/,os=g("$ZodBase64",(e,t)=>{t.pattern??(t.pattern=tr),j.init(e,t),e._zod.check=n=>{rs(n.value)||n.issues.push({code:"invalid_format",format:"base64",input:n.value,inst:e,continue:!t.abort})}}),rn=/^[A-Za-z0-9_-]*$/;function nl(e){if(!rn.test(e))return!1;let t=e.replace(/[-_]/g,r=>r==="-"?"+":"/"),n=t.padEnd(Math.ceil(t.length/4)*4,"=");return rs(n)}var is=g("$ZodBase64URL",(e,t)=>{t.pattern??(t.pattern=rn),j.init(e,t),e._zod.check=n=>{nl(n.value)||n.issues.push({code:"invalid_format",format:"base64url",input:n.value,inst:e,continue:!t.abort})}}),ss=g("$ZodE164",(e,t)=>{t.pattern??(t.pattern=ti),j.init(e,t)});function rl(e,t=null){try{let n=e.split(".");if(n.length!==3)return!1;let[r]=n;if(!r)return!1;let o=JSON.parse(atob(r));return!("typ"in o&&o?.typ!=="JWT"||!o.alg||t&&(!("alg"in o)||o.alg!==t))}catch{return!1}}var as=g("$ZodJWT",(e,t)=>{j.init(e,t),e._zod.check=n=>{rl(n.value,t.alg)||n.issues.push({code:"invalid_format",format:"jwt",input:n.value,inst:e,continue:!t.abort})}});var nr=g("$ZodNumber",(e,t)=>{G.init(e,t),e._zod.pattern=Kt,e._zod.parse=(n,r)=>{if(t.coerce)try{n.value=Number(n.value)}catch{}let o=n.value;if(typeof o=="number"&&!Number.isNaN(o)&&Number.isFinite(o))return n;let i=typeof o=="number"?Number.isNaN(o)?"NaN":Number.isFinite(o)?void 0:String(o):void 0;return n.issues.push({expected:"number",code:"invalid_type",input:o,inst:e,...i?{received:i}:{}}),n}}),cs=g("$ZodNumberFormat",(e,t)=>{pi.init(e,t),nr.init(e,t)}),us=g("$ZodBoolean",(e,t)=>{G.init(e,t),e._zod.pattern=ai,e._zod.parse=(n,r)=>{if(t.coerce)try{n.value=!!n.value}catch{}let o=n.value;return typeof o=="boolean"||n.issues.push({expected:"boolean",code:"invalid_type",input:o,inst:e}),n}});var ls=g("$ZodUnknown",(e,t)=>{G.init(e,t),e._zod.parse=n=>n}),ps=g("$ZodNever",(e,t)=>{G.init(e,t),e._zod.parse=(n,r)=>(n.issues.push({expected:"never",code:"invalid_type",input:n.value,inst:e}),n)});function ol(e,t){let n=jt(e._zod.def.checks);if(!n.length)return;let r=Math.min(...n.map(i=>i[0])),o=e._zod.parse;e._zod.parse=(i,s)=>{let a=t(i.value);if(a>r&&!s?.skipChecks&&s?.direction!=="backward"){for(let[c,u]of jt(e._zod.def.checks))if(a>c&&u._zod.def.when(i)){let l=i.issues.length;return u._zod.check(i),i.issues[l].continue=!1,gt(i.issues,l,e),i}}return o(i,s)}}var il=e=>Array.isArray(e)?e.length:-1;function zi(e,t,n){e.issues.length&&t.issues.push(...mt(n,e.issues)),t.value[n]=e.value}var fs=g("$ZodArray",(e,t)=>{G.init(e,t);let n=fe.memoizer;n?.attach(e),e._zod.parse=(r,o)=>{let i=r.value;if(!Array.isArray(i))return r.issues.push({expected:"array",code:"invalid_type",input:i,inst:e}),r;r.value=n?n.alloc(e,r,Array(i.length),o):Array(i.length);let s=[],a=o?.abortEarly;for(let c=0;c<i.length;c++){let u=i[c],l=t.element._zod.run({value:u,issues:[]},o);if(l instanceof Promise)s.push(l.then(d=>zi(d,r,c)));else if(zi(l,r,c),a&&l.issues.length!==0&&ve(l))break}return s.length?Promise.all(s).then(()=>r):r},ol(e,il)});function tn(e,t,n,r,o,i){let s=n in r,a=i==="optional";if(!(!s&&a&&o==="optional")){if(e.issues.length){if(o!==void 0&&a&&!s)return;t.issues.push(...mt(n,e.issues))}if(!s&&o===void 0){e.issues.length||t.issues.push({code:"invalid_type",expected:"nonoptional",input:void 0,path:[n]});return}e.value===void 0?(s||o==="defaulted"&&!a)&&(t.value[n]=void 0):t.value[n]=e.value}}var sl=[];function ds(e){let t=Object.keys(e.shape),n=Object.getOwnPropertySymbols(e.shape),r=n.length?n:sl,o=r.length?[...t,...r]:t;for(let s of o)if(!e.shape?.[s]?._zod?.traits?.has("$ZodType"))throw new Error(`Invalid element at key "${String(s)}": expected a Zod schema`);let i=Zn(e.shape);return{...e,allKeys:o,symbolKeys:r,keySet:new Set(t),numKeys:t.length,optionalKeys:new Set(i)}}function hs(e,t,n,r,o,i,s){let a=[],c=o.keySet,u=o.catchall._zod,l=u.def.type,d=u.optin,f=u.optout,h=0;for(let m in t){if(s&&n.issues.length!==h){if(ve(n,h))break;h=n.issues.length}if(c.has(m))continue;if(m==="__proto__"){l==="never"&&a.push(m);continue}if(l==="never"){a.push(m);continue}let y=u.run({value:t[m],issues:[]},r);y instanceof Promise?e.push(y.then(_=>tn(_,n,m,t,d,f))):tn(y,n,m,t,d,f)}return a.length&&n.issues.push({code:"unrecognized_keys",keys:a,input:t,inst:i,continue:!0}),e.length?Promise.all(e).then(()=>n):n}var al=g("$ZodObject",(e,t)=>{G.init(e,t);let n=Object.getOwnPropertyDescriptor(t,"shape"),r=n?.get?n.get.raw:t.shape??{};if(r){let u=()=>{let l={...r};return Object.defineProperty(t,"shape",{value:l}),u.raw=l,l};u.raw=r,Object.defineProperty(t,"shape",{get:u})}let o=pt(()=>ds(t));L(e,"propValues",u=>{let l=u.def.shape,d={};for(let f in l){let h=l[f]._zod;if(h.values){Object.prototype.hasOwnProperty.call(d,f)||pe(d,f,new Set);for(let m of h.values)d[f].add(m);h.optin!==void 0&&d[f].add(void 0)}}return d});let i=Ke,s=t.catchall,a,c=fe.memoizer;c?.attach(e),e._zod.parse=(u,l)=>{a??(a=o.value);let d=u.value;if(!i(d))return u.issues.push({expected:"object",code:"invalid_type",input:d,inst:e}),u;u.value=c?c.alloc(e,u,{},l):{};let f=[],h=a.shape,m=l?.abortEarly,y=u.issues.length;for(let _ of a.allKeys){if(m&&u.issues.length!==y){if(ve(u,y))break;y=u.issues.length}if(_==="__proto__")continue;let k=h[_],T=k._zod.optin,F=k._zod.optout,v=k._zod.run({value:d[_],issues:[]},l);v instanceof Promise?f.push(v.then($=>tn($,u,_,d,T,F))):tn(v,u,_,d,T,F)}return s?hs(f,d,u,l,o.value,e,m===!0):f.length?Promise.all(f).then(()=>u):u}}),ms=g("$ZodObjectJIT",(e,t)=>{al.init(e,t);let n=e._zod.parse,r=pt(()=>ds(t)),o=fe.memoizer,i=h=>{let m=r.value,y=m.symbolKeys,_=new Xt(["payload","ctx"],{shape:h,inst:e,memo:o,syms:y}),k=$=>`shape[${$}]._zod.run({ value: input[${$}], issues: [] }, ctx)`,T=($,A)=>`
          let ${$}_ab = false;
          for (let i = 0; i < ${$}.issues.length; i++) {
            const iss = ${$}.issues[i];
            iss.path = iss.path ? [${A}, ...iss.path] : [${A}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${$}_ab = true;
          }
          if (${$}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;_.write("const input = payload.value;");let F=Object.create(null),v=0;for(let $ of m.allKeys)F[$]=`key_${v++}`;_.write(o?"const newResult = memo.alloc(inst, payload, {}, ctx);":"const newResult = {};");for(let $ of m.allKeys){if($==="__proto__")continue;let A=F[$],C=typeof $=="symbol"?`syms[${y.indexOf($)}]`:On($),ue=`${C} in input`,ne=h[$],X=ne?._zod?.optin,J=X!==void 0,Q=ne?._zod?.optout==="optional";if(_.write(`const ${A} = ${k(C)};`),J&&Q){let De=X==="optional"?`${A}_present`:`${A}.value !== undefined || ${A}_present`;_.write(`
        const ${A}_present = ${ue};
        if (!${A}.issues.length || ${A}_present) {
          if (${A}.issues.length) {${T(A,C)}
          }

          if (${De}) {
            newResult[${C}] = ${A}.value;
          }
        }

      `)}else J?(_.write(`
        if (${A}.issues.length) {${T(A,C)}
        }
      `),X==="defaulted"?_.write(`newResult[${C}] = ${A}.value;`):_.write(`
        if (${A}.value !== undefined || ${ue}) {
          newResult[${C}] = ${A}.value;
        }
      `)):_.write(`
        const ${A}_present = ${ue};
        if (${A}.issues.length) {${T(A,C)}
        }
        if (!${A}_present && !${A}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${C}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${A}_present) {
          newResult[${C}] = ${A}.value;
        }

      `)}return _.write("payload.value = newResult;"),_.write("return payload;"),_.compile()},s,a=Ke,c=!fe.jitless,l=c&&Nn.value,d=t.catchall,f;e._zod.parse=(h,m)=>{f??(f=r.value);let y=h.value;return a(y)?c&&l&&m?.async===!1&&m.jitless!==!0?(s||(s=i(t.shape)),h=s(h,m),d?hs([],y,h,m,f,e,m?.abortEarly===!0):h):n(h,m):(h.issues.push({expected:"object",code:"invalid_type",input:y,inst:e}),h)}});function Ei(e,t,n,r){for(let i of e)if(i.issues.length===0)return t.value=i.value,t;let o=e.filter(i=>!ve(i));return o.length===1?(t.value=o[0].value,o[0]):(t.issues.push({code:"invalid_union",input:t.value,inst:n,errors:e.map(i=>i.issues.map(s=>Pe(s,r,ge())))}),t)}var gs=g("$ZodUnion",(e,t)=>{G.init(e,t),L(e,"optin",r=>r.def.options.some(o=>o._zod.optin==="defaulted")?"defaulted":r.def.options.some(o=>o._zod.optin!==void 0)?"optional":void 0),L(e,"optout",r=>r.def.options.some(o=>o._zod.optout==="optional")?"optional":void 0),L(e,"values",r=>{if(r.def.options.every(o=>o._zod.values))return new Set(r.def.options.flatMap(o=>Array.from(o._zod.values)))}),L(e,"pattern",r=>{if(r.def.options.every(o=>o._zod.pattern)){let o=r.def.options.map(i=>i._zod.pattern);return new RegExp(`^(${o.map(i=>ft(i.source)).join("|")})$`)}});let n=t.options.length===1?t.options[0]._zod.run:null;e._zod.parse=(r,o)=>{if(n)return n(r,o);let i=!1,s=[];for(let a of t.options){let c=a._zod.run({value:r.value,issues:[]},o);if(c instanceof Promise)s.push(c),i=!0;else{if(c.issues.length===0)return c;s.push(c)}}return i?Promise.all(s).then(a=>Ei(a,r,e,o)):Ei(s,r,e,o)}});var _s=g("$ZodIntersection",(e,t)=>{G.init(e,t),e._zod.parse=(n,r)=>{let o=n.value,i=t.left._zod.run({value:o,issues:[]},r),s=t.right._zod.run({value:o,issues:[]},r);return i instanceof Promise||s instanceof Promise?Promise.all([i,s]).then(([c,u])=>Si(n,c,u)):Si(n,i,s)}});function Qn(e,t){if(e===t)return{valid:!0,data:e};if(e instanceof Date&&t instanceof Date&&+e==+t)return{valid:!0,data:e};if(Be(e)&&Be(t)){let n=Object.keys(t),r=Object.keys(e).filter(i=>n.indexOf(i)!==-1),o={...e,...t};Object.prototype.hasOwnProperty.call(o,"__proto__")&&delete o.__proto__;for(let i of r){if(i==="__proto__")continue;let s=Qn(e[i],t[i]);if(!s.valid)return{valid:!1,mergeErrorPath:[i,...s.mergeErrorPath]};o[i]=s.data}return{valid:!0,data:o}}if(Array.isArray(e)&&Array.isArray(t)){if(e.length!==t.length)return{valid:!1,mergeErrorPath:[]};let n=[];for(let r=0;r<e.length;r++){let o=e[r],i=t[r],s=Qn(o,i);if(!s.valid)return{valid:!1,mergeErrorPath:[r,...s.mergeErrorPath]};n.push(s.data)}return{valid:!0,data:n}}return{valid:!1,mergeErrorPath:[]}}function Si(e,t,n){let r=new Map,o,i=new Map,s=(u,l)=>{let d;if(u.code==="unrecognized_keys"&&!u.path?.length)o??(o=u),d=u.keys;else if(u.code==="invalid_key"&&u.origin==="record"&&u.path?.length===1){let f=String(u.path[0]);i.has(f)||i.set(f,u),d=[f]}else return!1;for(let f of d)r.has(f)||r.set(f,{}),r.get(f)[l]=!0;return!0};for(let u of t.issues)s(u,"l")||e.issues.push(u);for(let u of n.issues)s(u,"r")||e.issues.push(u);let a=[...r].filter(([,u])=>u.l&&u.r).map(([u])=>u);if(a.length){let u=o?a.filter(l=>o.keys.includes(l)):[];u.length&&e.issues.push({...o,keys:u});for(let l of a)!u.includes(l)&&i.has(l)&&e.issues.push(i.get(l))}let c=Qn(t.value,n.value);if(!c.valid){if(ve(e))return e;throw new Error(`Unmergable intersection. Error path: ${JSON.stringify(c.mergeErrorPath)}`)}return e.value=c.data,e}var bs=g("$ZodEnum",(e,t)=>{G.init(e,t);let n=Ye(t.entries),r=new Set(n);e._zod.values=r,L(e,"pattern",o=>{let i=Ye(o.def.entries).filter(s=>Rn.has(typeof s));return new RegExp(i.length?`^(${i.map(s=>je(s.toString())).join("|")})$`:"^[^\\s\\S]$")}),e._zod.parse=(o,i)=>{let s=o.value;return r.has(s)||o.issues.push({code:"invalid_value",values:n,input:s,inst:e}),o}});var ys=g("$ZodTransform",(e,t)=>{G.init(e,t),e._zod.optin="optional",fe.memoizer?.guard(e),e._zod.parse=(n,r)=>{if(r.direction==="backward")throw new et(e.constructor.name);let o=t.transform(n.value,n);if(r.async)return(o instanceof Promise?o:Promise.resolve(o)).then(s=>(n.value=s,n));if(o instanceof Promise)throw new ke;return n.value=o,n}});function Ti(e,t){return e.value=t.issues.length?void 0:t.value,e}var rr=g("$ZodOptional",(e,t)=>{G.init(e,t),L(e,"optin",n=>n.def.innerType._zod.optin==="defaulted"?"defaulted":"optional"),e._zod.optout="optional",L(e,"values",n=>{let r=n.def.innerType._zod.values;return r?new Set([...r,void 0]):void 0}),L(e,"pattern",n=>{let r=n.def.innerType._zod.pattern;return r?new RegExp(`^(${ft(r.source)})?$`):void 0}),e._zod.parse=(n,r)=>{if(n.value===void 0){if(t.innerType._zod.optin!=="defaulted")return n;let o=t.innerType._zod.run({value:n.value,issues:[]},r);return o instanceof Promise?o.then(i=>Ti(n,i)):Ti(n,o)}return t.innerType._zod.run(n,r)}}),xs=g("$ZodExactOptional",(e,t)=>{rr.init(e,t),L(e,"values",n=>n.def.innerType._zod.values),L(e,"pattern",n=>n.def.innerType._zod.pattern),e._zod.parse=(n,r)=>t.innerType._zod.run(n,r)}),ws=g("$ZodNullable",(e,t)=>{G.init(e,t),L(e,"optin",n=>n.def.innerType._zod.optin),L(e,"optout",n=>n.def.innerType._zod.optout),L(e,"pattern",n=>{let r=n.def.innerType._zod.pattern;return r?new RegExp(`^(${ft(r.source)}|null)$`):void 0}),L(e,"values",n=>n.def.innerType._zod.values?new Set([...n.def.innerType._zod.values,null]):void 0),e._zod.parse=(n,r)=>n.value===null?n:t.innerType._zod.run(n,r)}),vs=g("$ZodDefault",(e,t)=>{G.init(e,t),e._zod.optin="defaulted",L(e,"values",n=>n.def.innerType._zod.values),e._zod.parse=(n,r)=>{if(r.direction==="backward")return t.innerType._zod.run(n,r);if(n.value===void 0)return n.value=t.defaultValue,n;let o=t.innerType._zod.run(n,r);return o instanceof Promise?o.then(i=>Pi(i,t)):Pi(o,t)}});function Pi(e,t){return e.value===void 0&&(e.value=t.defaultValue),e}var ks=g("$ZodPrefault",(e,t)=>{G.init(e,t),e._zod.optin="defaulted",L(e,"values",n=>n.def.innerType._zod.values),e._zod.parse=(n,r)=>(r.direction==="backward"||n.value===void 0&&(n.value=t.defaultValue),t.innerType._zod.run(n,r))}),$s=g("$ZodNonOptional",(e,t)=>{G.init(e,t),L(e,"values",n=>{let r=n.def.innerType._zod.values;return r?new Set([...r].filter(o=>o!==void 0)):void 0}),e._zod.parse=(n,r)=>{let o=t.innerType._zod.run(n,r);return o instanceof Promise?o.then(i=>Ai(i,e)):Ai(o,e)}});function Ai(e,t){return!e.issues.length&&e.value===void 0&&e.issues.push({code:"invalid_type",expected:"nonoptional",input:e.value,inst:t}),e}function Ii(e,t,n,r){return t.issues.length?(e.value=n.catchValue({...t,value:e.value,error:{issues:t.issues.map(o=>Pe(o,r,ge()))},input:e.value}),e):(e.value=t.value,t.memo&&(e.memo=!0),e)}var zs=g("$ZodCatch",(e,t)=>{G.init(e,t),L(e,"optin",n=>n.def.innerType._zod.optin==="defaulted"?"defaulted":"optional"),L(e,"optout",n=>n.def.innerType._zod.optout),L(e,"values",n=>n.def.innerType._zod.values),e._zod.parse=(n,r)=>{if(r.direction==="backward")return t.innerType._zod.run(n,r);let o=t.innerType._zod.run({value:n.value,issues:[]},r);return o instanceof Promise?o.then(i=>Ii(n,i,t,r)):Ii(n,o,t,r)}});var Es=g("$ZodPipe",(e,t)=>{G.init(e,t),L(e,"values",n=>n.def.in._zod.values),L(e,"optin",n=>n.def.in._zod.optin),L(e,"optout",n=>n.def.out._zod.optout),L(e,"propValues",n=>n.def.in._zod.propValues),e._zod.parse=(n,r)=>{if(r.direction==="backward"){let i=t.out._zod.run(n,r);return i instanceof Promise?i.then(s=>Qt(s,t.in,r)):Qt(i,t.in,r)}let o=t.in._zod.run(n,r);return o instanceof Promise?o.then(i=>Qt(i,t.out,r)):Qt(o,t.out,r)}});function Qt(e,t,n){return e.issues.some(r=>r.code!=="unrecognized_keys")?(e.aborted=!0,e):t._zod.run({value:e.value,issues:e.issues},n)}var Ss=g("$ZodReadonly",(e,t)=>{G.init(e,t),L(e,"propValues",n=>n.def.innerType._zod.propValues),L(e,"values",n=>n.def.innerType._zod.values),L(e,"optin",n=>n.def.innerType?._zod?.optin),L(e,"optout",n=>n.def.innerType?._zod?.optout),e._zod.parse=(n,r)=>{if(r.direction==="backward")return t.innerType._zod.run(n,r);let o=t.innerType._zod.run(n,r);return o instanceof Promise?o.then(Oi):Oi(o)}});function Oi(e){return e.memo||(e.value=Object.freeze(e.value)),e}var Ts=g("$ZodCustom",(e,t)=>{oe.init(e,t),G.init(e,t),e._zod.parse=(n,r)=>n,e._zod.check=n=>{let r=n.value,o=t.fn(r);if(o instanceof Promise)return o.then(i=>Ci(i,n,r,e));Ci(o,n,r,e)}});function Ci(e,t,n,r){if(!e){let o={code:"custom",input:n,inst:r,path:[...r._zod.def.path??[]],continue:!r._zod.def.abort};r._zod.def.params&&(o.params=r._zod.def.params),t.issues.push(Qe(o))}}var ir=class extends Error{constructor(){super("Cannot parse a reference cycle that closes through a transform"),this.name="ZodCyclicError"}},sr="~memo",Ps=[];function As(e){return e!==null&&typeof e=="object"}function or(e){return e.map(t=>t.path?{...t,path:t.path.slice()}:{...t})}var Is=new WeakMap,wt=0,an=1,vt=2;function cn(e,t,n){let r=Is.get(e);if(r!==void 0)return r?vt:wt;if(t.has(e))return vt;t.add(e);let o=wt,i=l=>{if(o!==vt&&l?._zod){let d=cn(l,t,n);d>o&&(o=d)}},s=(l,d)=>{let f=wt;for(let h of Reflect.ownKeys(l)){let m=Object.getOwnPropertyDescriptor(l,h);if(d&&!m.enumerable)continue;let y=m.get?an:m.value?._zod?cn(m.value,t,n):wt;y>f&&(f=y)}return f},a=l=>{l>o&&(o=l)},c=e._zod.def,u=c.type;switch(u){case"object":{let l=dt(c);a(l?s(l,!0):an),i(c.catchall);break}case"array":i(c.element);break;case"tuple":for(let l of c.items)i(l);i(c.rest);break;case"record":case"map":i(c.keyType),i(c.valueType);break;case"set":i(c.valueType);break;case"union":for(let l of c.options)i(l);break;case"intersection":i(c.left),i(c.right);break;case"optional":case"nullable":case"default":case"prefault":case"catch":case"readonly":case"nonoptional":case"promise":case"success":i(c.innerType);break;case"pipe":i(c.in),i(c.out);break;case"function":i(c.input),i(c.output);break;case"lazy":{let l=c._cachedInner??(n?e._zod.innerType:void 0);a(l?cn(l,t,!1):an);break}case"template_literal":case"string":case"number":case"int":case"boolean":case"bigint":case"symbol":case"undefined":case"null":case"void":case"never":case"any":case"unknown":case"date":case"nan":case"enum":case"literal":case"file":case"transform":case"custom":break;default:for(let l in c){let d=Object.getOwnPropertyDescriptor(c,l);if(!d||d.get)continue;let f=d.value;if(!(!f||typeof f!="object")){if(f._zod)i(f);else if(Array.isArray(f))for(let h of f)i(h)}}}return t.delete(e),cl(e,o)}function cl(e,t){return t!==an&&Is.set(e,t===vt),t}function ul(e,t){let n=e.buckets.get(t);return n||(n=new WeakMap,e.buckets.set(t,n)),n}var on,sn=[],ll={alloc(e,t,n){let r=on;if(!r)return n;on=void 0;let o={value:n,issues:null};return r.set(t.value,o),sn.push(o),n},guard(e){var t;(t=e._zod).deferred??(t.deferred=[]),e._zod.deferred.push(()=>{let n=e._zod.parse,r=(o,i)=>{if(i.direction!=="backward"&&pl(i,o.value))throw new ir;return n(o,i)};e._zod.parse=r,e._zod.run===n&&(e._zod.run=r)})},attach(e){var t;let n,r=!1,o,i;(t=e._zod).deferred??(t.deferred=[]),e._zod.deferred.push(()=>{let s=e._zod.parse,a=(c,u)=>{if(n===void 0){let k=cn(e,new Set,!1);if(k===wt)return e._zod.parse=s,e._zod.run===a&&(e._zod.run=s),s(c,u);k===vt||r?n=!0:r=!0}let l=c.value;if(!As(l))return s(c,u);let d=u[sr];d||(d={buckets:new WeakMap,backEdges:void 0},u[sr]=d);let f;o===u?f=i:(f=ul(d,e),o=u,i=f);let h=f.get(l);if(h)return c.value=h.value,h.issues?h.issues.length&&c.issues.push(...or(h.issues)):(c.memo=!0,d.backEdges??(d.backEdges=new WeakSet),d.backEdges.add(h.value)),c;on=f;let m=sn.length,y=s(c,u);on=void 0;let _=sn.length>m?sn.pop():void 0;return y instanceof Promise?y.then(k=>(_&&(_.issues=k.issues.length?or(k.issues):Ps),k)):(_&&(_.issues=y.issues.length?or(y.issues):Ps),y)};e._zod.parse=a,e._zod.run===s&&(e._zod.run=a)})}};function ar(){return ll}function pl(e,t){let n=e[sr]?.backEdges;return n!==void 0&&As(t)&&n.has(t)}var fl=()=>{let e={string:{unit:"characters",verb:"to have"},file:{unit:"bytes",verb:"to have"},array:{unit:"items",verb:"to have"},set:{unit:"items",verb:"to have"},map:{unit:"entries",verb:"to have"}};function t(i){return e[i]??null}let n={regex:"input",email:"email address",url:"URL",emoji:"emoji",uuid:"UUID",uuidv4:"UUIDv4",uuidv6:"UUIDv6",nanoid:"nanoid",guid:"GUID",cuid:"cuid",cuid2:"cuid2",ulid:"ULID",xid:"XID",ksuid:"KSUID",datetime:"ISO datetime",date:"ISO date",time:"ISO time",duration:"ISO duration",ipv4:"IPv4 address",ipv6:"IPv6 address",mac:"MAC address",cidrv4:"IPv4 range",cidrv6:"IPv6 range",base64:"base64-encoded string",base64url:"base64url-encoded string",json_string:"JSON string",e164:"E.164 number",currency_code:"currency code",credit_card:"credit card number",iban:"IBAN",jwt:"JWT",template_literal:"input"},r={nan:"NaN"};function o(i,s){return i==="number"&&typeof s=="number"&&!Number.isFinite(s)?String(s):r[i]??i}return i=>{switch(i.code){case"invalid_type":{let s=o(i.expected),a=Mn(i.input),c=o(a,i.input);return`Invalid input: expected ${s}, received ${c}`}case"invalid_value":return i.values.length===1?`Invalid input: expected ${Ft(i.values[0])}`:`Invalid option: expected one of ${Mt(i.values,"|")}`;case"too_big":{let s=i.exact?"exactly ":i.inclusive?"<=":"<",a=t(i.origin);return a?`Too big: expected ${i.origin??"value"} to have ${s}${i.maximum.toString()} ${a.unit??"elements"}`:`Too big: expected ${i.origin??"value"} to be ${s}${i.maximum.toString()}`}case"too_small":{let s=i.exact?"exactly ":i.inclusive?">=":">",a=t(i.origin);return a?`Too small: expected ${i.origin} to have ${s}${i.minimum.toString()} ${a.unit}`:`Too small: expected ${i.origin} to be ${s}${i.minimum.toString()}`}case"invalid_format":{let s=i;return s.format==="starts_with"?`Invalid string: must start with "${s.prefix}"`:s.format==="ends_with"?`Invalid string: must end with "${s.suffix}"`:s.format==="includes"?`Invalid string: must include "${s.includes}"`:s.format==="regex"?`Invalid string: must match pattern ${s.pattern}`:`Invalid ${n[s.format]??i.format}`}case"not_multiple_of":return`Invalid number: must be a multiple of ${i.divisor}`;case"unrecognized_keys":return`Unrecognized key${i.keys.length>1?"s":""}: ${Mt(i.keys,", ")}`;case"invalid_key":return`Invalid key in ${i.origin}`;case"invalid_union":return i.options&&Array.isArray(i.options)&&i.options.length>0?`Invalid discriminator value. Expected ${i.options.map(a=>`'${a}'`).join(" | ")}`:i.inclusive===!1?"Invalid input: more than one option matched":"Invalid input";case"invalid_element":return`Invalid value in ${i.origin}`;default:return"Invalid input"}}};function Os(){return{localeError:fl()}}var Cs;var cr=class{constructor(){this._map=new WeakMap,this._idmap=new Map}add(t,...n){let r=n[0];return this._map.set(t,r),r&&typeof r=="object"&&"id"in r&&this._idmap.set(r.id,t),this}clear(){return this._map=new WeakMap,this._idmap=new Map,this}remove(t){let n=this._map.get(t);return n&&typeof n=="object"&&"id"in n&&this._idmap.delete(n.id),this._map.delete(t),this}get(t){let n=t._zod.parent;if(n){let r={...this.get(n)??{}};delete r.id;let o={...r,...this._map.get(t)};return Object.keys(o).length?o:void 0}return this._map.get(t)}has(t){return this._map.has(t)}};function Ns(){return new cr}(Cs=globalThis).__zod_globalRegistry??(Cs.__zod_globalRegistry=Ns());var Re=globalThis.__zod_globalRegistry;function Rs(e){return e.checks&&(e.checks=[...e.checks]),e}function Zs(e,t){return new e(Rs({type:"string",...S(t)}))}function Ls(e,t){return new e({type:"string",format:"email",check:"string_format",abort:!1,...S(t)})}function Ms(e,t){return new e({type:"string",format:"guid",check:"string_format",abort:!1,...S(t)})}function Ds(e,t){return new e({type:"string",format:"uuid",check:"string_format",abort:!1,...S(t)})}function Fs(e,t){return new e({type:"string",format:"uuid",check:"string_format",abort:!1,version:"v4",...S(t)})}function Us(e,t){return new e({type:"string",format:"uuid",check:"string_format",abort:!1,version:"v6",...S(t)})}function Bs(e,t){return new e({type:"string",format:"uuid",check:"string_format",abort:!1,version:"v7",...S(t)})}function js(e,t){return new e({type:"string",format:"url",check:"string_format",abort:!1,...S(t)})}function Ws(e,t){return new e({type:"string",format:"emoji",check:"string_format",abort:!1,...S(t)})}function Vs(e,t){return new e({type:"string",format:"nanoid",check:"string_format",abort:!1,...S(t)})}function Gs(e,t){return new e({type:"string",format:"cuid",check:"string_format",abort:!1,...S(t)})}function Js(e,t){return new e({type:"string",format:"cuid2",check:"string_format",abort:!1,...S(t)})}function Hs(e,t){return new e({type:"string",format:"ulid",check:"string_format",abort:!1,...S(t)})}function qs(e,t){return new e({type:"string",format:"xid",check:"string_format",abort:!1,...S(t)})}function Ks(e,t){return new e({type:"string",format:"ksuid",check:"string_format",abort:!1,...S(t)})}function Ys(e,t){return new e({type:"string",format:"ipv4",check:"string_format",abort:!1,...S(t)})}function Xs(e,t){return new e({type:"string",format:"ipv6",check:"string_format",abort:!1,...S(t)})}function Qs(e,t){return new e({type:"string",format:"cidrv4",check:"string_format",abort:!1,...S(t)})}function ea(e,t){return new e({type:"string",format:"cidrv6",check:"string_format",abort:!1,...S(t)})}function ta(e,t){return new e({type:"string",format:"base64",check:"string_format",abort:!1,...S(t)})}function na(e,t){return new e({type:"string",format:"base64url",check:"string_format",abort:!1,...S(t)})}function ra(e,t){return new e({type:"string",format:"e164",check:"string_format",abort:!1,...S(t)})}function oa(e,t){return new e({type:"string",format:"jwt",check:"string_format",abort:!1,...S(t)})}function ia(e,t){return new e({type:"string",format:"datetime",check:"string_format",offset:!1,local:!1,precision:null,...S(t)})}function sa(e,t){return new e({type:"string",format:"date",check:"string_format",...S(t)})}function aa(e,t){return new e({type:"string",format:"time",check:"string_format",precision:null,...S(t)})}function ca(e,t){return new e({type:"string",format:"duration",check:"string_format",...S(t)})}function ua(e,t){return new e(Rs({type:"number",checks:[],...S(t)}))}function la(e,t){return new e({type:"number",check:"number_format",abort:!1,format:"safeint",...S(t)})}function pa(e,t){return new e({type:"boolean",...S(t)})}function fa(e){return new e({type:"unknown"})}function da(e,t){return new e({type:"never",...S(t)})}function un(e,t){return new Yn({check:"less_than",...S(t),value:e,inclusive:!1})}function kt(e,t){return new Yn({check:"less_than",...S(t),value:e,inclusive:!0})}function ln(e,t){return new Xn({check:"greater_than",...S(t),value:e,inclusive:!1})}function $t(e,t){return new Xn({check:"greater_than",...S(t),value:e,inclusive:!0})}function pn(e,t){return new li({check:"multiple_of",...S(t),value:e})}function fn(e,t){return new fi({check:"max_length",...S(t),maximum:e})}function nt(e,t){return new di({check:"min_length",...S(t),minimum:e})}function dn(e,t){return new hi({check:"length_equals",...S(t),length:e})}function ur(e,t){return new mi({check:"string_format",format:"regex",...S(t),pattern:e})}function lr(e){return new gi({check:"string_format",format:"lowercase",...S(e)})}function pr(e){return new _i({check:"string_format",format:"uppercase",...S(e)})}function fr(e,t){return new bi({check:"string_format",format:"includes",...S(t),includes:e})}function dr(e,t){return new yi({check:"string_format",format:"starts_with",...S(t),prefix:e})}function hr(e,t){return new xi({check:"string_format",format:"ends_with",...S(t),suffix:e})}function Ze(e){return new wi({check:"overwrite",tx:e})}function mr(e){return Ze(t=>t.normalize(e))}function gr(){return Ze(e=>e.trim())}function _r(){return Ze(e=>e.toLowerCase())}function br(){return Ze(e=>e.toUpperCase())}function yr(){return Ze(e=>Cn(e))}function ha(e,t,n){return new e({type:"array",element:t,...S(n)})}function ma(e,t,n){return new e({type:"custom",check:"custom",fn:t,...S(n)})}function ga(e,t){let n=dl(r=>(r.addIssue=o=>{if(typeof o=="string")r.issues.push(Qe(o,r.value,n._zod.def));else{let i=o;i.fatal&&(i.continue=!1),i.code??(i.code="custom"),"input"in i||(i.input=r.value),i.inst??(i.inst=n),i.continue??(i.continue=!n._zod.def.abort),r.issues.push(Qe(i))}},e(r.value,r)),t);return n}function dl(e,t){let n=new oe({check:"custom",...S(t)});return n._zod.check=e,n}function zt(e,...t){for(let n of t)for(let r of Reflect.ownKeys(n))Object.prototype.propertyIsEnumerable.call(n,r)&&pe(e,r,n[r]);return e}function St(e){let t=e?.target??"draft-2020-12";return t==="draft-4"&&(t="draft-04"),t==="draft-7"&&(t="draft-07"),{processors:e.processors??{},metadataRegistry:e?.metadata??Re,target:t,unrepresentable:e?.unrepresentable??"throw",override:e?.override??(()=>{}),io:e?.io??"output",counter:0,seen:new Map,sharedDefsExtractedFor:void 0,sharedEmitDoneFor:void 0,cycles:e?.cycles??"ref",reused:e?.reused??"inline",intersections:[],deferred:[],external:e?.external??void 0}}function ee(e,t,n,r,o){let i=typeof t.unrepresentable=="function"?t.unrepresentable({zodSchema:e,path:r.path,message:o}):t.unrepresentable;if(i==="any")return!1;if(i===void 0||i==="throw")throw new Error(o);return Object.assign(n,i),!0}function U(e,t,n={path:[],schemaPath:[]}){var r;let o=e._zod.def,i=t.seen.get(e);if(i)return i.count++,n.schemaPath.includes(e)&&(i.cycle=n.path),i.schema;let s={schema:{},count:1,cycle:void 0,path:n.path};t.seen.set(e,s),t.sharedDefsExtractedFor=void 0,t.sharedEmitDoneFor=void 0;let a=e._zod.toJSONSchema?.();if(a)s.schema=a;else{let l={...n,schemaPath:[...n.schemaPath,e],path:n.path};if(e._zod.processJSONSchema)e._zod.processJSONSchema(t,s.schema,l);else{let f=s.schema,h=t.processors[o.type];if(!h)throw new Error(`[toJSONSchema]: Non-representable type encountered: ${o.type}`);h(e,t,f,l)}let d=e._zod.parent;d&&(s.ref||(s.ref=d),U(d,t,l),t.seen.get(d).isParent=!0)}let c=t.metadataRegistry.get(e);return c&&zt(s.schema,c),t.io==="input"&&ae(e)&&(delete s.schema.examples,delete s.schema.default),t.io==="input"&&"_prefault"in s.schema&&((r=s.schema).default??(r.default=s.schema._prefault)),delete s.schema._prefault,t.seen.get(e).schema}function _a(e){return e.replace(/~/g,"~0").replace(/\//g,"~1")}function Tt(e,t){let n=e.seen.get(t);if(!n)throw new Error("Unprocessed schema. This is a bug in Zod.");if(e.external&&e.sharedDefsExtractedFor===e.external)return;let r=new Map;for(let s of e.seen.entries()){let a=e.metadataRegistry.get(s[0])?.id;if(a){let c=r.get(a);if(c&&c!==s[0])throw new Error(`Duplicate schema id "${a}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);r.set(a,s[0])}}let o=s=>{let a=e.target==="draft-2020-12"?"$defs":"definitions";if(e.external){let d=e.external.registry.get(s[0])?.id,f=e.external.uri??(m=>m);if(d)return{ref:f(d)};let h=s[1].defId??s[1].schema.id??`schema${e.counter++}`;return s[1].defId=h,{defId:h,ref:`${f("__shared")}#/${a}/${_a(h)}`}}let c="#",u=`${c}/${a}/`;if(s[1]===n&&!s[1].schema.id)return{ref:c};let l=s[1].schema.id??`__schema${e.counter++}`;return{defId:l,ref:u+_a(l)}},i=s=>{if(s[1].schema.$ref)return;let a=s[1],{ref:c,defId:u}=o(s);a.def={...a.schema},u&&(a.defId=u);let l=a.schema;for(let d in l)delete l[d];l.$ref=c};if(e.cycles==="throw")for(let s of e.seen.entries()){let a=s[1];if(a.cycle)throw new Error(`Cycle detected: #/${a.cycle?.join("/")}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`)}for(let s of e.seen.entries()){let a=s[1];if(t===s[0]){i(s);continue}if(e.external){let u=e.external.registry.get(s[0])?.id;if(t!==s[0]&&u){i(s);continue}}if(e.metadataRegistry.get(s[0])?.id){i(s);continue}if(a.cycle){i(s);continue}a.count>1&&e.reused==="ref"&&i(s)}e.external&&(e.sharedDefsExtractedFor=e.external)}function xa(e){let t=e.anyOf;if(!Array.isArray(t)||t.length===0||e.type!==void 0)return;let n=[];for(let r of t){if(!r||typeof r!="object")return;xa(r);let o=Object.keys(r);if(o.length!==1||o[0]!=="type")return;let i=r.type;for(let s of Array.isArray(i)?i:[i]){if(typeof s!="string")return;n.includes(s)||n.push(s)}}delete e.anyOf,e.type=n.length===1?n[0]:n}var wa=new Set(["type","properties","required","additionalProperties"]),ba=["oneOf","anyOf"];function ya(e){let t=e.additionalProperties;return t===void 0||t===!1||typeof t!="object"||t===null?null:Object.keys(t).length?t:null}function xr(e){let t=[];for(let i of e){if(typeof i!="object"||i.type!=="object")return null;for(let s in i)if(!wa.has(s))return null;t.push(i)}let n={},r=new Set;for(let i of t){for(let s in i.properties){if(Object.prototype.hasOwnProperty.call(n,s))continue;let a=[];for(let u of t){let l=u.properties?.[s]??ya(u);l!=null&&(a.some(d=>JSON.stringify(d)===JSON.stringify(l))||a.push(l))}let c=a.length===1?a[0]:xr(a)??{allOf:a};pe(n,s,c)}for(let s of i.required??[])r.add(s)}let o={type:"object",properties:n};if(r.size&&(o.required=[...r]),t.every(i=>i.additionalProperties===!1))o.additionalProperties=!1;else{let i=[];for(let s of t){let a=ya(s);a&&!i.some(c=>JSON.stringify(c)===JSON.stringify(a))&&i.push(a)}i.length===1?o.additionalProperties=i[0]:i.length>1&&(o.additionalProperties={allOf:i})}return o}function hl(e){let t=e.allOf;if(!Array.isArray(t)||t.length<2)return;for(let o of wa)if(o in e)return;let n=t.filter(o=>ba.some(i=>Array.isArray(o[i]))),r=null;if(!n.length)r=xr(t);else{let o=n[0],i=ba.find(c=>Array.isArray(o[c]));if(Object.keys(o).length!==1)return;let s=t.filter(c=>c!==o),a=o[i].map(c=>xr([...s,c]));if(a.some(c=>!c))return;r={[i]:a}}r&&(delete e.allOf,zt(e,r))}function Pt(e,t){let n=e.seen.get(t);if(!n)throw new Error("Unprocessed schema. This is a bug in Zod.");let r=a=>{let c=e.seen.get(a);if(c.ref===null)return;let u=c.def??c.schema,l={...u},d=c.ref;if(c.ref=null,d){r(d);let h=e.seen.get(d),m=h.schema;if(m.$ref&&(e.target==="draft-07"||e.target==="draft-04"||e.target==="openapi-3.0")?(u.allOf=u.allOf??[],u.allOf.push(m)):zt(u,m),zt(u,l),a._zod.parent===d)for(let _ in u)_==="$ref"||_==="allOf"||_ in l||delete u[_];if(m.$ref&&h.def)for(let _ in u)_==="$ref"||_==="allOf"||_ in h.def&&JSON.stringify(u[_])===JSON.stringify(h.def[_])&&delete u[_]}let f=a._zod.parent;if(f&&f!==d){r(f);let h=e.seen.get(f);if(h?.schema.$ref&&(u.$ref=h.schema.$ref,h.def))for(let m in u)m==="$ref"||m==="allOf"||m in h.def&&JSON.stringify(u[m])===JSON.stringify(h.def[m])&&delete u[m]}e.override({zodSchema:a,jsonSchema:u,path:c.path??[]})};if(!e.external||e.sharedEmitDoneFor!==e.external){for(let a of[...e.seen.entries()].reverse())r(a[0]);if(e.target!=="openapi-3.0")for(let a of e.seen.entries())xa(a[1].def??a[1].schema);for(let a of e.deferred)a();if(e.intersections.length){let a=new Map;for(let c of e.seen.values())for(let u of[c.schema,c.def]){let l=u?.allOf;if(!Array.isArray(l))continue;let d=a.get(l);d?d.push(u):a.set(l,[u])}for(let c of e.intersections)for(let u of a.get(c)??[])hl(u)}}let o={};if(e.target==="draft-2020-12"?o.$schema="https://json-schema.org/draft/2020-12/schema":e.target==="draft-07"?o.$schema="http://json-schema.org/draft-07/schema#":e.target==="draft-04"?o.$schema="http://json-schema.org/draft-04/schema#":e.target,e.external?.uri){let a=e.external.registry.get(t)?.id;if(!a)throw new Error("Schema is missing an `id` property");o.$id=e.external.uri(a)}zt(o,n.defId?n.schema:n.def??n.schema);let i=e.metadataRegistry.get(t)?.id;i!==void 0&&o.id===i&&delete o.id;let s=e.external?.defs??{};if(!e.external||e.sharedEmitDoneFor!==e.external)for(let a of e.seen.entries()){let c=a[1];c.def&&c.defId&&(c.def.id===c.defId&&delete c.def.id,pe(s,c.defId,c.def))}e.external&&(e.sharedEmitDoneFor=e.external),e.external||Object.keys(s).length>0&&(e.target==="draft-2020-12"?o.$defs=s:o.definitions=s);try{let a=JSON.parse(JSON.stringify(o));return Object.defineProperty(a,"~standard",{value:{...t["~standard"],jsonSchema:{input:Et(t,"input",e.processors),output:Et(t,"output",e.processors)}},enumerable:!1,writable:!1}),a}catch{throw new Error("Error converting schema to JSON.")}}function ae(e,t){let n=t??{seen:new Set};if(n.seen.has(e))return!1;n.seen.add(e);let r=e._zod.def;if(r.type==="transform")return!0;if(r.type==="array")return ae(r.element,n);if(r.type==="set")return ae(r.valueType,n);if(r.type==="lazy")return ae(r.getter(),n);if(r.type==="promise"||r.type==="optional"||r.type==="nonoptional"||r.type==="nullable"||r.type==="readonly"||r.type==="default"||r.type==="prefault"||r.type==="catch")return ae(r.innerType,n);if(r.type==="intersection")return ae(r.left,n)||ae(r.right,n);if(r.type==="record"||r.type==="map")return ae(r.keyType,n)||ae(r.valueType,n);if(r.type==="pipe")return e._zod.traits.has("$ZodCodec")?!0:ae(r.in,n)||ae(r.out,n);if(r.type==="object"){for(let o in r.shape)if(ae(r.shape[o],n))return!0;return!1}if(r.type==="union"){for(let o of r.options)if(ae(o,n))return!0;return!1}if(r.type==="tuple"){for(let o of r.items)if(ae(o,n))return!0;return!!(r.rest&&ae(r.rest,n))}return!1}var va=(e,t={})=>n=>{let r=St({...n,processors:t});return U(e,r),Tt(r,e),Pt(r,e)},Et=(e,t,n={})=>r=>{let{libraryOptions:o,target:i}=r??{},s=St({...o??{},target:i,io:t,processors:n});return U(e,s),Tt(s,e),Pt(s,e)};var rt=(e,t,n)=>{(e[t]===void 0||n>e[t])&&(e[t]=n)},ot=(e,t,n)=>{(e[t]===void 0||n<e[t])&&(e[t]=n)},ka=(e,t)=>{rt(e,"minimum",t),ot(e,"maximum",t)},Ta=(e,t)=>{e.multipleOf??(e.multipleOf=[]),e.multipleOf.includes(t)||e.multipleOf.push(t)},Pa=(e,t)=>{e.patterns??(e.patterns=new Set),e.patterns.add(t)},Aa=(e,t)=>{e.mime=e.mime?e.mime.filter(n=>t.includes(n)):[...t]},Ia=(e,t)=>{e.format=t,t.includes("int")&&(e.isInt=!0)},$a=(e,t)=>rt(e,"minimum",t.minimum),za=(e,t)=>ot(e,"maximum",t.maximum),Ea=e=>(t,n)=>{Ia(t,n.format);let[r,o]=e[n.format];rt(t,"minimum",r),ot(t,"maximum",o)},ml={greater_than:(e,t)=>rt(e,t.inclusive?"minimum":"exclusiveMinimum",t.value),less_than:(e,t)=>ot(e,t.inclusive?"maximum":"exclusiveMaximum",t.value),multiple_of:(e,t)=>Ta(e,t.value),number_format:Ea(ht),bigint_format:Ea(Ut),min_length:$a,max_length:za,length_equals:(e,t)=>ka(e,t.length),min_size:$a,max_size:za,size_equals:(e,t)=>ka(e,t.size),string_format:(e,t)=>{Ia(e,t.format),t.pattern&&Pa(e,t.pattern),(t.format==="base64"||t.format==="base64url")&&(e.contentEncoding=t.format),(t.local||t.precision===-1)&&(e.laxFormat=!0)},mime_type:(e,t)=>Aa(e,t.mime)};function ce(e){let t={},n=e._zod.def,r=e._zod.traits.has("$ZodCheck")?[e,...n.checks??[]]:n.checks??[];for(let i of r)ml[i._zod.def.check]?.(t,i._zod.def);let o=e._zod.bag;o.minimum!==void 0&&rt(t,"minimum",o.minimum),o.exclusiveMinimum!==void 0&&rt(t,"exclusiveMinimum",o.exclusiveMinimum),o.maximum!==void 0&&ot(t,"maximum",o.maximum),o.exclusiveMaximum!==void 0&&ot(t,"exclusiveMaximum",o.exclusiveMaximum),o.multipleOf!==void 0&&Ta(t,o.multipleOf),o.format!==void 0&&(t.format??(t.format=o.format),o.format.includes("int")&&(t.isInt=!0)),o.mime&&Aa(t,o.mime);for(let i of o.patterns??[])Pa(t,i);return t}var gl={guid:"uuid",url:"uri",datetime:"date-time",json_string:"json-string",regex:""},_l=new Map([[tr,Xo],[rn,Qo]]),Oa=e=>_l.get(e)??e,kr=(e,t,n,r)=>{let o=n;o.type="string";let{minimum:i,maximum:s,format:a,patterns:c,contentEncoding:u,laxFormat:l}=ce(e);if(typeof i=="number"&&(o.minLength=i),typeof s=="number"&&(o.maxLength=s),a&&(o.format=gl[a]??a,o.format===""&&delete o.format,(a==="time"||l)&&delete o.format),u&&(o.contentEncoding=u),c&&c.size>0){let d=[...c].map(Oa);d.length===1?o.pattern=d[0].source:d.length>1&&(o.allOf=[...d.map(f=>({...t.target==="draft-07"||t.target==="draft-04"||t.target==="openapi-3.0"?{type:"string"}:{},pattern:f.source}))])}},$r=(e,t,n,r)=>{let o=n,{minimum:i,maximum:s,multipleOf:a,exclusiveMaximum:c,exclusiveMinimum:u,isInt:l}=ce(e);o.type=l?"integer":"number";let d=typeof u=="number"&&u>=(i??Number.NEGATIVE_INFINITY),f=typeof c=="number"&&c<=(s??Number.POSITIVE_INFINITY),h=t.target==="draft-04"||t.target==="openapi-3.0";if(d?h?(o.minimum=u,o.exclusiveMinimum=!0):o.exclusiveMinimum=u:typeof i=="number"&&(o.minimum=i),f?h?(o.maximum=c,o.exclusiveMaximum=!0):o.exclusiveMaximum=c:typeof s=="number"&&(o.maximum=s),a){let m=new Set;for(let k of a)Number.isFinite(k)&&k!==0?m.add(Math.abs(k)):ee(e,t,o,r,`A multipleOf divisor of ${k} cannot be represented in JSON Schema`);let[y,..._]=m;y!==void 0&&(o.multipleOf=y),_.length&&(o.allOf=[...o.allOf??[],..._.map(k=>({multipleOf:k}))])}},zr=(e,t,n,r)=>{n.type="boolean"},Ca=(e,t,n,r)=>{ee(e,t,n,r,"BigInt cannot be represented in JSON Schema")},Na=(e,t,n,r)=>{ee(e,t,n,r,"Symbols cannot be represented in JSON Schema")},Ra=(e,t,n,r)=>{t.target==="openapi-3.0"?(n.type="string",n.nullable=!0,n.enum=[null]):n.type="null"},Za=(e,t,n,r)=>{ee(e,t,n,r,"Undefined cannot be represented in JSON Schema")},La=(e,t,n,r)=>{ee(e,t,n,r,"Void cannot be represented in JSON Schema")},Er=(e,t,n,r)=>{n.not={}},Ma=(e,t,n,r)=>{},Sr=(e,t,n,r)=>{},Da=(e,t,n,r)=>{ee(e,t,n,r,"Date cannot be represented in JSON Schema")},Tr=(e,t,n,r)=>{let o=e._zod.def,i=Ye(o.entries);if(i.length===0){n.not={};return}i.every(s=>typeof s=="number")&&(n.type="number"),i.every(s=>typeof s=="string")&&(n.type="string"),n.enum=i},Fa=(e,t,n,r)=>{let o=e._zod.def;if(o.values.length===0){n.not={};return}let i=[];for(let s of o.values)if(s===void 0){if(ee(e,t,n,r,"Literal `undefined` cannot be represented in JSON Schema"))return}else if(typeof s=="bigint"){if(ee(e,t,n,r,"BigInt literals cannot be represented in JSON Schema"))return;i.push(Number(s))}else i.push(s);if(i.length!==0)if(i.length===1){let s=i[0];n.type=s===null?"null":typeof s,t.target==="draft-04"||t.target==="openapi-3.0"?n.enum=[s]:n.const=s}else i.every(s=>typeof s=="number")&&(n.type="number"),i.every(s=>typeof s=="string")&&(n.type="string"),i.every(s=>typeof s=="boolean")&&(n.type="boolean"),i.every(s=>s===null)&&(n.type="null"),n.enum=i},Ua=(e,t,n,r)=>{ee(e,t,n,r,"NaN cannot be represented in JSON Schema")},Ba=(e,t,n,r)=>{let o=n,i=e._zod.pattern;if(!i)throw new Error("Pattern not found in template literal");o.type="string",o.pattern=i.source},ja=(e,t,n,r)=>{let o=n;o.type="string",o.format="binary",o.contentEncoding="binary";let{minimum:i,maximum:s,mime:a}=ce(e);i!==void 0&&(o.minLength=i),s!==void 0&&(o.maxLength=s),a&&(a.length===0?o.not={}:a.length===1?o.contentMediaType=a[0]:o.anyOf=a.map(c=>({contentMediaType:c})))},Wa=(e,t,n,r)=>{n.type="boolean"},Pr=(e,t,n,r)=>{ee(e,t,n,r,"Custom types cannot be represented in JSON Schema")},Va=(e,t,n,r)=>{ee(e,t,n,r,"Function types cannot be represented in JSON Schema")},Ar=(e,t,n,r)=>{ee(e,t,n,r,"Transforms cannot be represented in JSON Schema")},Ga=(e,t,n,r)=>{ee(e,t,n,r,"Map cannot be represented in JSON Schema")},Ja=(e,t,n,r)=>{ee(e,t,n,r,"Set cannot be represented in JSON Schema")},Ir=(e,t,n,r)=>{let o=n,i=e._zod.def,{minimum:s,maximum:a}=ce(e);typeof s=="number"&&(o.minItems=s),typeof a=="number"&&(o.maxItems=a),o.type="array",o.items=U(i.element,t,{...r,path:[...r.path,"items"]})};function At(e){let t=e._zod.def;return t.type==="pipe"&&t.in._zod.traits.has("$ZodTransform")?At(t.out):t.type==="catch"?At(t.innerType):e._zod.optin}var Or=(e,t,n,r)=>{let o=n,i=e._zod.def,s=i.shape;if(Object.getOwnPropertySymbols(s).length&&ee(e,t,o,r,"Symbol keys cannot be represented in JSON Schema"))return;o.type="object",o.properties={};for(let u in s)pe(o.properties,u,U(s[u],t,{...r,path:[...r.path,"properties",u]}));let c=[];for(let u of Object.keys(s)){let l=i.shape[u];(t.io==="input"?At(l)===void 0:l._zod.optout===void 0)&&c.push(u)}c.length>0&&(o.required=c),i.catchall?._zod.def.type==="never"?o.additionalProperties=!1:i.catchall?i.catchall&&(o.additionalProperties=U(i.catchall,t,{...r,path:[...r.path,"additionalProperties"]})):t.io==="output"&&(o.additionalProperties=!1)},Cr=(e,t,n,r)=>{let o=e._zod.def,i=o.inclusive===!1,s=o.options.map((a,c)=>U(a,t,{...r,path:[...r.path,i?"oneOf":"anyOf",c]}));i?n.oneOf=s:n.anyOf=s},Nr=(e,t,n,r)=>{let o=e._zod.def,i=U(o.left,t,{...r,path:[...r.path,"allOf",0]}),s=U(o.right,t,{...r,path:[...r.path,"allOf",1]}),a=u=>"allOf"in u&&Object.keys(u).length===1,c=[...a(i)?i.allOf:[i],...a(s)?s.allOf:[s]];n.allOf=c,t.intersections.push(c)},Ha=(e,t,n,r)=>{let o=n,i=e._zod.def;o.type="array";let s=t.target==="draft-2020-12"?"prefixItems":"items",a=t.target==="draft-2020-12"||t.target==="openapi-3.0"?"items":"additionalItems",c=i.items.map((y,_)=>U(y,t,{...r,path:[...r.path,s,_]})),u=i.rest?U(i.rest,t,{...r,path:[...r.path,a,...t.target==="openapi-3.0"?[i.items.length]:[]]}):null,l=i.items.length;for(;l>0;){let y=i.items[l-1];if(!(t.io==="input"?At(y)!==void 0:y._zod.optout==="optional"))break;l--}let d=i.items.length,f=!i.rest;t.target==="draft-2020-12"?(o.prefixItems=c,f?o.items=!1:u&&(o.items=u),l>0&&(o.minItems=l),f&&(o.maxItems=d)):t.target==="openapi-3.0"?(o.items={anyOf:c},u&&o.items.anyOf.push(u),l>0&&(o.minItems=l),f&&(o.maxItems=d)):(o.items=c,f?o.additionalItems=!1:u&&(o.additionalItems=u),l>0&&(o.minItems=l),f&&(o.maxItems=d));let{minimum:h,maximum:m}=ce(e);typeof h=="number"&&(o.minItems=h),typeof m=="number"&&(o.maxItems=m)};function wr(e,t,n){if(t.$ref){if(n.has(t))return t;n.add(t);let m=e.get(t)?.def;if(!m)return t;let y=wr(e,m,n);return y===m?t:y}for(let m of["anyOf","oneOf"]){let y=t[m];if(!Array.isArray(y))continue;let _=y.map(k=>wr(e,k,n));_.some((k,T)=>k!==y[T])&&(t={...t,[m]:_})}let r=Array.isArray(t.type)?t.type:[t.type],o=!r.includes("string")&&r.some(m=>m==="number"||m==="integer"),i=t.enum??(t.const!==void 0?[t.const]:void 0);if(!o&&!i?.some(m=>typeof m=="number"))return t;let{minimum:s,maximum:a,exclusiveMinimum:c,exclusiveMaximum:u,multipleOf:l,format:d,id:f,...h}=t;return h.enum?h.enum=h.enum.map(m=>typeof m=="number"?String(m):m):typeof h.const=="number"&&(h.const=String(h.const)),o&&(h.type="string",i||(h.pattern=(r.includes("number")?Kt:qn).source)),h}var vr=new WeakMap;function bl(e){let t=new Map;for(let r of e.seen.values())r.def&&!t.has(r.schema)&&t.set(r.schema,r);let n=new Map;for(let r of vr.get(e)??[]){let o=e.seen.get(r),i=(o?.def??o?.schema)?.propertyNames;if(!i||i===!0||n.has(i))continue;let s=wr(t,i,new Set);s!==i&&n.set(i,s)}if(n.size)for(let r of e.seen.values())for(let o of[r.schema,r.def]){let i=o&&n.get(o.propertyNames);i&&(o.propertyNames=i)}}var qa=(e,t,n,r)=>{let o=n,i=e._zod.def;o.type="object";let s=i.keyType,a=ce(s).patterns;if(i.mode==="loose"&&a&&a.size>0){let l=U(i.valueType,t,{...r,path:[...r.path,"patternProperties","*"]});o.patternProperties={};for(let d of a)pe(o.patternProperties,Oa(d).source,l)}else{if(t.target==="draft-07"||t.target==="draft-2020-12"){o.propertyNames=U(i.keyType,t,{...r,path:[...r.path,"propertyNames"]});let l=vr.get(t);l||(l=[],vr.set(t,l),t.deferred.push(()=>bl(t))),l.push(e)}o.additionalProperties=U(i.valueType,t,{...r,path:[...r.path,"additionalProperties"]})}let c=s._zod.values,u=t.io==="input"&&At(i.valueType)!==void 0;if(c&&!i.partial&&!u){let l=[...c].filter(d=>typeof d=="string"||typeof d=="number");l.length>0&&(o.required=l.map(String))}},Rr=(e,t,n,r)=>{let o=e._zod.def,i=U(o.innerType,t,r),s=t.seen.get(e);t.target==="openapi-3.0"?(s.ref=o.innerType,n.nullable=!0):n.anyOf=[i,{type:"null"}]},Zr=(e,t,n,r)=>{let o=e._zod.def;U(o.innerType,t,r);let i=t.seen.get(e);i.ref=o.innerType},Lr=Symbol();function Ka(e,t,n,r,o){let i=!1,s=JSON.stringify(e,(a,c)=>typeof c!="bigint"?c:(i=!0,null));return i?(ee(t,n,r,o,"BigInt defaults cannot be represented in JSON Schema"),Lr):JSON.parse(s)}var Mr=(e,t,n,r)=>{let o=e._zod.def;U(o.innerType,t,r);let i=t.seen.get(e);i.ref=o.innerType;let s=Ka(o.defaultValue,e,t,n,r);s!==Lr&&(n.default=s)},Dr=(e,t,n,r)=>{let o=e._zod.def;U(o.innerType,t,r);let i=t.seen.get(e);if(i.ref=o.innerType,t.io!=="input")return;let s=Ka(o.defaultValue,e,t,n,r);s!==Lr&&(n._prefault=s)},Fr=(e,t,n,r)=>{let o=e._zod.def;U(o.innerType,t,r);let i=t.seen.get(e);i.ref=o.innerType;let s;try{s=o.catchValue(void 0)}catch{ee(e,t,n,r,"Dynamic catch values are not supported in JSON Schema");return}n.default=s},Ur=(e,t,n,r)=>{let o=e._zod.def,i=o.in._zod.traits.has("$ZodTransform"),s=t.io==="input"?i?o.out:o.in:o.out;U(s,t,r);let a=t.seen.get(e);a.ref=s},Br=(e,t,n,r)=>{let o=e._zod.def;U(o.innerType,t,r);let i=t.seen.get(e);i.ref=o.innerType,n.readOnly=!0},Ya=(e,t,n,r)=>{let o=e._zod.def;U(o.innerType,t,r);let i=t.seen.get(e);i.ref=o.innerType},hn=(e,t,n,r)=>{let o=e._zod.def;U(o.innerType,t,r);let i=t.seen.get(e);i.ref=o.innerType},Xa=(e,t,n,r)=>{let o=e._zod.innerType;U(o,t,r);let i=t.seen.get(e);i.ref=o},Sa={string:kr,number:$r,boolean:zr,bigint:Ca,symbol:Na,null:Ra,undefined:Za,void:La,never:Er,any:Ma,unknown:Sr,date:Da,enum:Tr,literal:Fa,nan:Ua,template_literal:Ba,file:ja,success:Wa,custom:Pr,function:Va,transform:Ar,map:Ga,set:Ja,array:Ir,object:Or,union:Cr,intersection:Nr,tuple:Ha,record:qa,nullable:Rr,nonoptional:Zr,default:Mr,prefault:Dr,catch:Fr,pipe:Ur,readonly:Br,promise:Ya,optional:hn,lazy:Xa};function jr(e,t){if("_idmap"in e){let r=e,o=St({...t,processors:Sa}),i={};for(let c of r._idmap.entries()){let[u,l]=c;U(l,o)}let s={},a={registry:r,uri:t?.uri,defs:i};o.external=a;for(let c of r._idmap.entries()){let[u,l]=c;Tt(o,l),pe(s,u,Pt(o,l))}if(Object.keys(i).length>0){let c=o.target==="draft-2020-12"?"$defs":"definitions";s.__shared={[c]:i}}return{schemas:s}}let n=St({...t,processors:Sa});return U(e,n),Tt(n,e),Pt(n,e)}var Qa=new WeakSet([Object.prototype,Error.prototype]);function gn(e,t,n){Object.defineProperty(e,t,{configurable:!0,enumerable:!1,get(){let r=n(this);return Object.defineProperty(this,t,{value:r,configurable:!0,writable:!0}),r},set(r){Object.defineProperty(this,t,{value:r,configurable:!0,writable:!0})}})}var Sl=(e,t)=>{So.init(e,t),e.name="ZodError";let n=Object.getPrototypeOf(e);Qa.has(n)||(Qa.add(n),gn(n,"format",r=>o=>Wn(r,o)),gn(n,"flatten",r=>o=>jn(r,o)),gn(n,"addIssue",r=>o=>{r.issues.push(o),r.message=JSON.stringify(r.issues,Xe,2)}),gn(n,"addIssues",r=>o=>{r.issues.push(...o),r.message=JSON.stringify(r.issues,Xe,2)}),Object.defineProperty(n,"isEmpty",{configurable:!0,enumerable:!1,get(){return this.issues.length===0}}))};var de=g("ZodError",Sl,void 0,{Parent:Error});var ec=Gt(de),tc=Jt(de),nc=Ht(de),rc=qt(de),oc=Po(de),ic=Ao(de),sc=Io(de),ac=Oo(de),cc=Co(de),uc=No(de),lc=Ro(de),pc=Zo(de);function Pl(){fe.localeError||ge(Os())}function Vr(){fe.memoizer||ge({memoizer:ar()})}var K=g("ZodType",(e,t)=>(Pl(),G.init(e,t),e.def=t,e.type=t.type,e),{check(...e){let t=this.def;return this.clone(I.mergeDefs(t,{checks:[...t.checks??[],...e.map(n=>typeof n=="function"?{_zod:{check:n,def:{check:"custom"},onattach:[]}}:n)]}),{parent:!0})},with(...e){return this.check(...e)},clone(e,t){return me(this,e,t)},brand(){return this},register(e,t){return e.add(this,t),this},refine(e,t){return this.check(zp(e,t))},superRefine(e,t){return this.check(Ep(e,t))},overwrite(e){return this.check(Ze(e))},optional(){return dc(this)},exactOptional(){return fp(this)},nullable(){return hc(this)},nullish(){return dc(hc(this))},nonoptional(e){return bp(this,e)},array(){return ip(this)},or(e){return Jr([this,e])},and(e){return cp(this,e)},transform(e){return mc(this,pp(e))},default(e){return mp(this,e)},prefault(e){return _p(this,e)},catch(e){return xp(this,e)},pipe(e){return mc(this,e)},readonly(){return kp(this)},describe(e){let t=this.clone();return Re.add(t,{description:e}),t},meta(...e){if(e.length===0)return Re.get(this);let t=this.clone();return Re.add(t,e[0]),t},isOptional(){return this.safeParse(void 0).success},isNullable(){return this.safeParse(null).success},apply(e,...t){return t.length===0?e(this):e(this,...t)},get"~standard"(){return I.hide(this,"~standard",{...er(this),jsonSchema:{input:Et(this,"input"),output:Et(this,"output")}})},set"~standard"(e){I.own(this,"~standard",e)},parse:function e(t,n){return ec(this,t,n,{callee:e})},parseAsync:async function e(t,n){return await tc(this,t,n,{callee:e})},safeParse(e,t){return nc(this,e,t)},async safeParseAsync(e,t){return rc(this,e,t)},get spa(){return this?.safeParseAsync},set spa(e){I.own(this,"spa",e)},validate(e,t){return Vn(this,e,t)},validateAsync(e,t){return Gn(this,e,t)},encode:function e(t,n){return oc(this,t,n,{callee:e})},decode:function e(t,n){return ic(this,t,n,{callee:e})},encodeAsync:async function e(t,n){return await sc(this,t,n,{callee:e})},decodeAsync:async function e(t,n){return await ac(this,t,n,{callee:e})},safeEncode(e,t){return cc(this,e,t)},safeDecode(e,t){return uc(this,e,t)},async safeEncodeAsync(e,t){return lc(this,e,t)},async safeDecodeAsync(e,t){return pc(this,e,t)},toJSONSchema(e){return va(this,{})(e)},get description(){return Re.get(this)?.description},get _def(){return this._zod.def}}),gc=g("_ZodString",(e,t)=>{nn.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>kr(e,n,r,o)},I.derived({format:e=>ce(e).format??null,minLength:e=>ce(e).minimum??null,maxLength:e=>ce(e).maximum??null},{regex(...e){return this.check(ur(...e))},includes(...e){return this.check(fr(...e))},startsWith(...e){return this.check(dr(...e))},endsWith(...e){return this.check(hr(...e))},min(...e){return this.check(nt(...e))},max(...e){return this.check(fn(...e))},length(...e){return this.check(dn(...e))},nonempty(...e){return this.check(nt(1,...e))},lowercase(e){return this.check(lr(e))},uppercase(e){return this.check(pr(e))},trim(){return this.check(gr())},normalize(...e){return this.check(mr(...e))},toLowerCase(){return this.check(_r())},toUpperCase(){return this.check(br())},slugify(){return this.check(yr())}})),Al=g("ZodString",(e,t)=>{nn.init(e,t),gc.init(e,t)},{email(e){return this.check(Ls(Rl,e))},url(e){return this.check(js(Ll,e))},jwt(e){return this.check(oa(Xl,e))},emoji(e){return this.check(Ws(Ml,e))},guid(e){return this.check(Ms(Zl,e))},uuid(e){return this.check(Ds(_n,e))},uuidv4(e){return this.check(Fs(_n,e))},uuidv6(e){return this.check(Us(_n,e))},uuidv7(e){return this.check(Bs(_n,e))},nanoid(e){return this.check(Vs(Dl,e))},cuid(e){return this.check(Gs(Fl,e))},cuid2(e){return this.check(Js(Ul,e))},ulid(e){return this.check(Hs(Bl,e))},base64(e){return this.check(ta(ql,e))},base64url(e){return this.check(na(Kl,e))},xid(e){return this.check(qs(jl,e))},ksuid(e){return this.check(Ks(Wl,e))},ipv4(e){return this.check(Ys(Vl,e))},ipv6(e){return this.check(Xs(Gl,e))},cidrv4(e){return this.check(Qs(Jl,e))},cidrv6(e){return this.check(ea(Hl,e))},e164(e){return this.check(ra(Yl,e))},datetime(e){return this.check(ia(Il,e))},date(e){return this.check(sa(Ol,e))},time(e){return this.check(aa(Cl,e))},duration(e){return this.check(ca(Nl,e))}});function Ae(e){return Zs(Al,e)}var V=g("ZodStringFormat",(e,t)=>{j.init(e,t),gc.init(e,t)}),Il=g("ZodISODateTime",(e,t)=>{Hi.init(e,t),V.init(e,t)}),Ol=g("ZodISODate",(e,t)=>{qi.init(e,t),V.init(e,t)}),Cl=g("ZodISOTime",(e,t)=>{Ki.init(e,t),V.init(e,t)}),Nl=g("ZodISODuration",(e,t)=>{Yi.init(e,t),V.init(e,t)}),Rl=g("ZodEmail",(e,t)=>{Li.init(e,t),V.init(e,t)});var Zl=g("ZodGUID",(e,t)=>{Ri.init(e,t),V.init(e,t)});var _n=g("ZodUUID",(e,t)=>{Zi.init(e,t),V.init(e,t)});var Ll=g("ZodURL",(e,t)=>{Fi.init(e,t),V.init(e,t)});var Ml=g("ZodEmoji",(e,t)=>{Ui.init(e,t),V.init(e,t)});var Dl=g("ZodNanoID",(e,t)=>{Bi.init(e,t),V.init(e,t)});var Fl=g("ZodCUID",(e,t)=>{ji.init(e,t),V.init(e,t)});var Ul=g("ZodCUID2",(e,t)=>{Wi.init(e,t),V.init(e,t)});var Bl=g("ZodULID",(e,t)=>{Vi.init(e,t),V.init(e,t)});var jl=g("ZodXID",(e,t)=>{Gi.init(e,t),V.init(e,t)});var Wl=g("ZodKSUID",(e,t)=>{Ji.init(e,t),V.init(e,t)});var Vl=g("ZodIPv4",(e,t)=>{Xi.init(e,t),V.init(e,t)});var Gl=g("ZodIPv6",(e,t)=>{es.init(e,t),V.init(e,t)});var Jl=g("ZodCIDRv4",(e,t)=>{ts.init(e,t),V.init(e,t)});var Hl=g("ZodCIDRv6",(e,t)=>{ns.init(e,t),V.init(e,t)});var ql=g("ZodBase64",(e,t)=>{os.init(e,t),V.init(e,t)});var Kl=g("ZodBase64URL",(e,t)=>{is.init(e,t),V.init(e,t)});var Yl=g("ZodE164",(e,t)=>{ss.init(e,t),V.init(e,t)});var Xl=g("ZodJWT",(e,t)=>{as.init(e,t),V.init(e,t)});var _c=g("ZodNumber",(e,t)=>{nr.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>$r(e,n,r,o),e.isFinite=!0},I.derived({minValue:e=>{let{minimum:t,exclusiveMinimum:n}=ce(e);return Math.max(t??Number.NEGATIVE_INFINITY,n??Number.NEGATIVE_INFINITY)},maxValue:e=>{let{maximum:t,exclusiveMaximum:n}=ce(e);return Math.min(t??Number.POSITIVE_INFINITY,n??Number.POSITIVE_INFINITY)},isInt:e=>{let{isInt:t,multipleOf:n}=ce(e);return!!t||!!n?.some(Number.isSafeInteger)},format:e=>ce(e).format??null},{gt(e,t){return this.check(ln(e,t))},gte(e,t){return this.check($t(e,t))},min(e,t){return this.check($t(e,t))},lt(e,t){return this.check(un(e,t))},lte(e,t){return this.check(kt(e,t))},max(e,t){return this.check(kt(e,t))},int(e){return this.check(it(e))},safe(e){return this.check(it(e))},positive(e){return this.check(ln(0,e))},nonnegative(e){return this.check($t(0,e))},negative(e){return this.check(un(0,e))},nonpositive(e){return this.check(kt(0,e))},multipleOf(e,t){return this.check(pn(e,t))},step(e,t){return this.check(pn(e,t))},finite(){return this}}));function We(e){return ua(_c,e)}var Ql=g("ZodNumberFormat",(e,t)=>{cs.init(e,t),_c.init(e,t)});function it(e){return la(Ql,e)}var ep=g("ZodBoolean",(e,t)=>{us.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>zr(e,n,r,o)});function bn(e){return pa(ep,e)}var tp=g("ZodUnknown",(e,t)=>{ls.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Sr(e,n,r,o)});function fc(){return fa(tp)}var np=g("ZodNever",(e,t)=>{ps.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Er(e,n,r,o)});function rp(e){return da(np,e)}var op=g("ZodArray",(e,t)=>{Vr(),fs.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Ir(e,n,r,o),e.element=t.element},{min(e,t){return this.check(nt(e,t))},nonempty(e){return this.check(nt(1,e))},max(e,t){return this.check(fn(e,t))},length(e,t){return this.check(dn(e,t))},unwrap(){return this.element}});function ip(e,t){return ha(op,e,t)}var Gr=g("ZodObject",(e,t)=>{Vr(),ms.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Or(e,n,r,o),I.installLazyProp(e,"shape",n=>n._zod.def.shape,!1)},{keyof(){return up(Object.keys(this._zod.def.shape))},catchall(e){return this.clone(I.mergeDefs(this._zod.def,{catchall:e}))},passthrough(){return this.clone(I.mergeDefs(this._zod.def,{catchall:fc()}))},loose(){return this.clone(I.mergeDefs(this._zod.def,{catchall:fc()}))},strict(){return this.clone(I.mergeDefs(this._zod.def,{catchall:rp()}))},strip(){return this.clone(I.mergeDefs(this._zod.def,{catchall:void 0}))},extend(e){return I.extend(this,e)},safeExtend(e){return I.safeExtend(this,e)},merge(e){return I.merge(this,e)},pick(e){return I.pick(this,e)},omit(e){return I.omit(this,e)},partial(...e){return I.partial(bc,this,e[0])},exactPartial(...e){return I.partial(yc,this,e[0],"exactPartial")},required(...e){return I.required(xc,this,e[0])}});function _e(e,t){let n={type:"object",shape:e??{},...I.normalizeParams(t)};return new Gr(n)}var sp=g("ZodUnion",(e,t)=>{gs.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Cr(e,n,r,o),e.options=t.options});function Jr(e,t){return new sp({type:"union",options:e,...I.normalizeParams(t)})}var ap=g("ZodIntersection",(e,t)=>{_s.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Nr(e,n,r,o)});function cp(e,t){return new ap({type:"intersection",left:e,right:t})}var Wr=g("ZodEnum",(e,t)=>{bs.init(e,t),K.init(e,t),e._zod.processJSONSchema=(r,o,i)=>Tr(e,r,o,i),e.enum=t.entries,e.options=[...e._zod.values];let n=new Set(Object.keys(t.entries));e.extract=(r,o)=>{let i={};for(let s of r)if(n.has(s))i[s]=t.entries[s];else throw new Error(`Key ${s} not found in enum`);return new Wr({...t,checks:[],...I.normalizeParams(o),entries:i})},e.exclude=(r,o)=>{let i={...t.entries};for(let s of r)if(n.has(s))delete i[s];else throw new Error(`Key ${s} not found in enum`);return new Wr({...t,checks:[],...I.normalizeParams(o),entries:i})}});function up(e,t){let n=Array.isArray(e)?Object.fromEntries(e.map(r=>[r,r])):e;return new Wr({type:"enum",entries:n,...I.normalizeParams(t)})}var lp=g("ZodTransform",(e,t)=>{Vr(),ys.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Ar(e,n,r,o),e._zod.parse=(n,r)=>{if(r.direction==="backward")throw new et(e.constructor.name);n.addIssue=i=>{if(typeof i=="string")n.issues.push(I.issue(i,n.value,t));else{let s=i;s.fatal&&(s.continue=!1),s.code??(s.code="custom"),"input"in s||(s.input=n.value),s.inst??(s.inst=e),n.issues.push(I.issue(s))}};let o=t.transform(n.value,n);return o instanceof Promise?o.then(i=>(n.value=i,n)):(n.value=o,n)}});function pp(e){return new lp({type:"transform",transform:e})}var bc=g("ZodOptional",(e,t)=>{rr.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>hn(e,n,r,o),e.unwrap=()=>e._zod.def.innerType});function dc(e){return new bc({type:"optional",innerType:e})}var yc=g("ZodExactOptional",(e,t)=>{xs.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>hn(e,n,r,o),e.unwrap=()=>e._zod.def.innerType});function fp(e){return new yc({type:"optional",innerType:e})}var dp=g("ZodNullable",(e,t)=>{ws.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Rr(e,n,r,o),e.unwrap=()=>e._zod.def.innerType});function hc(e){return new dp({type:"nullable",innerType:e})}var hp=g("ZodDefault",(e,t)=>{vs.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Mr(e,n,r,o),e.unwrap=()=>e._zod.def.innerType,e.removeDefault=e.unwrap});function mp(e,t){return new hp({type:"default",innerType:e,get defaultValue(){return typeof t=="function"?t():I.shallowClone(t)}})}var gp=g("ZodPrefault",(e,t)=>{ks.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Dr(e,n,r,o),e.unwrap=()=>e._zod.def.innerType});function _p(e,t){return new gp({type:"prefault",innerType:e,get defaultValue(){return typeof t=="function"?t():I.shallowClone(t)}})}var xc=g("ZodNonOptional",(e,t)=>{$s.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Zr(e,n,r,o),e.unwrap=()=>e._zod.def.innerType});function bp(e,t){return new xc({type:"nonoptional",innerType:e,...I.normalizeParams(t)})}var yp=g("ZodCatch",(e,t)=>{zs.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Fr(e,n,r,o),e.unwrap=()=>e._zod.def.innerType,e.removeCatch=e.unwrap});function xp(e,t){return new yp({type:"catch",innerType:e,catchValue:typeof t=="function"?t:I.constantCatch(t)})}var wp=g("ZodPipe",(e,t)=>{Es.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Ur(e,n,r,o),e.in=t.in,e.out=t.out});function mc(e,t){return new wp({type:"pipe",in:e,out:t})}var vp=g("ZodReadonly",(e,t)=>{Ss.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Br(e,n,r,o),e.unwrap=()=>e._zod.def.innerType});function kp(e){return new vp({type:"readonly",innerType:e})}var $p=g("ZodCustom",(e,t)=>{Ts.init(e,t),K.init(e,t),e._zod.processJSONSchema=(n,r,o)=>Pr(e,n,r,o)});function zp(e,t={}){return ma($p,e,t)}function Ep(e,t){return ga(e,t)}function wc(e,t,n){let r=e.indexOf(t);if(r===-1)return e;let o=t.length,i=0,s="";do s+=e.slice(i,r)+t+n,i=r+o,r=e.indexOf(t,i);while(r!==-1);return s+=e.slice(i),s}function vc(e,t,n,r){let o=0,i="";do{let s=e[r-1]==="\r";i+=e.slice(o,s?r-1:r)+t+(s?`\r
`:`
`)+n,o=r+1,r=e.indexOf(`
`,o)}while(r!==-1);return i+=e.slice(o),i}var kc=(e=0)=>t=>`\x1B[${t+e}m`,Hr=(e=0)=>t=>`\x1B[${38+e};5;${t}m`,qr=(e=0)=>(t,n,r)=>`\x1B[${38+e};2;${t};${n};${r}m`,Sp=e=>`\x1B[58;5;${e<90?e-30:e-90+8}m`,M={modifier:{reset:[0,0],bold:[1,22],dim:[2,22],italic:[3,23],underline:[4,24],underlineDouble:["4:2",24],underlineCurly:["4:3",24],underlineDotted:["4:4",24],underlineDashed:["4:5",24],overline:[53,55],inverse:[7,27],hidden:[8,28],strikethrough:[9,29]},color:{black:[30,39],red:[31,39],green:[32,39],yellow:[33,39],blue:[34,39],magenta:[35,39],cyan:[36,39],white:[37,39],blackBright:[90,39],gray:[90,39],grey:[90,39],redBright:[91,39],greenBright:[92,39],yellowBright:[93,39],blueBright:[94,39],magentaBright:[95,39],cyanBright:[96,39],whiteBright:[97,39]},bgColor:{bgBlack:[40,49],bgRed:[41,49],bgGreen:[42,49],bgYellow:[43,49],bgBlue:[44,49],bgMagenta:[45,49],bgCyan:[46,49],bgWhite:[47,49],bgBlackBright:[100,49],bgGray:[100,49],bgGrey:[100,49],bgRedBright:[101,49],bgGreenBright:[102,49],bgYellowBright:[103,49],bgBlueBright:[104,49],bgMagentaBright:[105,49],bgCyanBright:[106,49],bgWhiteBright:[107,49]},underlineColor:{underlineBlack:["58;5;0",59],underlineRed:["58;5;1",59],underlineGreen:["58;5;2",59],underlineYellow:["58;5;3",59],underlineBlue:["58;5;4",59],underlineMagenta:["58;5;5",59],underlineCyan:["58;5;6",59],underlineWhite:["58;5;7",59],underlineBlackBright:["58;5;8",59],underlineGray:["58;5;8",59],underlineGrey:["58;5;8",59],underlineRedBright:["58;5;9",59],underlineGreenBright:["58;5;10",59],underlineYellowBright:["58;5;11",59],underlineBlueBright:["58;5;12",59],underlineMagentaBright:["58;5;13",59],underlineCyanBright:["58;5;14",59],underlineWhiteBright:["58;5;15",59]}},zm=Object.keys(M.modifier),Tp=Object.keys(M.color),Pp=Object.keys(M.bgColor),Em=Object.keys(M.underlineColor),Sm=[...Tp,...Pp];function Ap(){let e=new Map;for(let[t,n]of Object.entries(M)){for(let[r,o]of Object.entries(n))M[r]={open:`\x1B[${o[0]}m`,close:`\x1B[${o[1]}m`},n[r]=M[r],e.set(Number.parseInt(o[0],10),o[1]);Object.defineProperty(M,t,{value:n,enumerable:!1})}return Object.defineProperty(M,"codes",{value:e,enumerable:!1}),M.color.close="\x1B[39m",M.bgColor.close="\x1B[49m",M.underlineColor.close="\x1B[59m",M.color.ansi=kc(),M.color.ansi256=Hr(),M.color.ansi16m=qr(),M.bgColor.ansi=kc(10),M.bgColor.ansi256=Hr(10),M.bgColor.ansi16m=qr(10),M.underlineColor.ansi=Sp,M.underlineColor.ansi256=Hr(20),M.underlineColor.ansi16m=qr(20),Object.defineProperties(M,{rgbToAnsi256:{value(t,n,r){return t===n&&n===r?t<8?16:t>248?231:Math.round((t-8)/247*24)+232:16+36*Math.round(t/255*5)+6*Math.round(n/255*5)+Math.round(r/255*5)},enumerable:!1},hexToRgb:{value(t){let n=/[\da-f]{6}|[\da-f]{3}/i.exec(t.toString(16));if(!n)return[0,0,0];let[r]=n;r.length===3&&(r=[...r].map(i=>i+i).join(""));let o=Number.parseInt(r,16);return[o>>16&255,o>>8&255,o&255]},enumerable:!1},hexToAnsi256:{value:t=>M.rgbToAnsi256(...M.hexToRgb(t)),enumerable:!1},ansi256ToAnsi:{value(t){if(t<8)return 30+t;if(t<16)return 90+(t-8);let n,r,o;if(t>=232)n=((t-232)*10+8)/255,r=n,o=n;else{t-=16;let a=t%36;n=Math.floor(t/36)/5,r=Math.floor(a/6)/5,o=a%6/5}let i=Math.max(n,r,o)*2;if(i===0)return 30;let s=30+(Math.round(o)<<2|Math.round(r)<<1|Math.round(n));return i===2&&(s+=60),s},enumerable:!1},rgbToAnsi:{value:(t,n,r)=>M.ansi256ToAnsi(M.rgbToAnsi256(t,n,r)),enumerable:!1},hexToAnsi:{value:t=>M.ansi256ToAnsi(M.hexToAnsi256(t)),enumerable:!1}}),M}var Ip=Ap(),$e=Ip;var yn="navigator"in globalThis?globalThis.navigator.userAgentData&&globalThis.navigator.userAgentData.brands.find(({brand:t})=>t==="Chromium")?.version>93?3:/\b(?:Chrome|Chromium)\//.test(globalThis.navigator.userAgent)?1:0:0,$c=yn!==0&&{level:yn,hasBasic:!0,has256:yn>=2,has16m:yn>=3},Op={stdout:$c,stderr:$c},zc=Op;var{stdout:Ec,stderr:Sc}=zc,It=Symbol("GENERATOR"),Ot=Symbol("STYLER"),wn=Symbol("IS_EMPTY"),xn=Symbol("LEVEL"),Ct=Object.create(null),Tc=e=>{if(!Number.isSafeInteger(e)||e<0||e>3)throw new Error("The `level` should be an integer from 0 to 3")},Cp={enumerable:!0,get(){return this[xn]},set(e){Tc(e),this[xn]=e}},Np=(e,t={})=>{t.level!==void 0&&Tc(t.level);let n=Ec?Ec.level:0;e[xn]=t.level===void 0?n:t.level};var Rp=e=>{let t=(...n)=>n.join(" ");return Np(t,e),Object.setPrototypeOf(t,Nt.prototype),t};function Nt(e){return Rp(e)}Object.setPrototypeOf(Nt.prototype,Function.prototype);for(let[e,t]of Object.entries($e))Ct[e]={get(){let n=Yr(this,Pc(t.open,t.close,this[Ot]),this[wn]);return Object.defineProperty(this,e,{value:n}),n}};Ct.visible={get(){let e=Yr(this,this[Ot],!0);return Object.defineProperty(this,"visible",{value:e}),e}};var Zp=(e,t)=>{let n=$e[t];if(e==="rgb"){let o=(s,a,c)=>n.ansi($e.rgbToAnsi(s,a,c));return[o,o,(s,a,c)=>n.ansi256($e.rgbToAnsi256(s,a,c)),n.ansi16m]}if(e==="hex"){let o=s=>n.ansi($e.hexToAnsi(s));return[o,o,s=>n.ansi256($e.hexToAnsi256(s)),s=>n.ansi16m(...$e.hexToRgb(s))]}let r=o=>n.ansi($e.ansi256ToAnsi(o));return[r,r,n.ansi256,n.ansi256]},Lp=["rgb","hex","ansi256"];for(let e of Lp){let t=e[0].toUpperCase()+e.slice(1);for(let[n,r]of[[e,"color"],["bg"+t,"bgColor"],["underline"+t,"underlineColor"]]){let{close:o}=$e[r],i=Zp(e,r);Ct[n]={get(){let s=function(a,c,u){let l=i[this.level](a,c,u);return Yr(this,Pc(l,o,this[Ot]),this[wn])};return Object.defineProperty(this,n,{value:s}),s}}}}var Mp=Object.defineProperties(()=>{},{...Ct,level:{enumerable:!0,get(){return this[It].level},set(e){this[It].level=e}}}),Pc=(e,t,n)=>{let r,o;return n===void 0?(r=e,o=t):(r=n.openAll+e,o=t+n.closeAll),{open:e,close:t,openAll:r,closeAll:o,parent:n}},Yr=(e,t,n)=>{let r=(...o)=>o.length===1?Kr(r,""+o[0]):o.length===2?Kr(r,`${o[0]??""} ${o[1]??""}`):Kr(r,o.join(" "));return Object.setPrototypeOf(r,Mp),r[It]=e[It]??e,r[Ot]=t,r[wn]=n,r},Kr=(e,t)=>{if(e[It][xn]<=0||!t)return e[wn]?"":t;let n=e[Ot];if(n===void 0)return t;let{openAll:r,closeAll:o}=n;if(t.includes("\x1B"))for(;n!==void 0;)t=wc(t,n.close,n.open),n=n.parent;let i=t.indexOf(`
`);return i!==-1&&(t=vc(t,o,r,i)),r+t+o};Object.defineProperties(Nt.prototype,{...Ct,level:Cp});var Dp=Nt(),Cm=Nt({level:Sc?Sc.level:0});var te=Dp;var D={NETWORK_ERROR:"network_error",RATE_LIMIT:"rate_limit",SERVER_ERROR:"server_error",NO_TOOL_CALL:"no_tool_call",INVALID_TOOL_ARGS:"invalid_tool_args",TOOL_EXECUTION_ERROR:"tool_execution_error",INVALID_RESPONSE:"invalid_response",INVALID_SCHEMA:"invalid_schema",UNKNOWN:"unknown",CONFIG_ERROR:"config_error",AUTH_ERROR:"auth_error",CONTEXT_LENGTH:"context_length",CONTENT_FILTER:"content_filter"},Up=[D.NETWORK_ERROR,D.RATE_LIMIT,D.SERVER_ERROR,D.NO_TOOL_CALL,D.INVALID_TOOL_ARGS,D.TOOL_EXECUTION_ERROR,D.INVALID_RESPONSE,D.INVALID_SCHEMA,D.UNKNOWN],Y=class extends Error{type;retryable;statusCode;rawError;rawResponse;constructor(e,t,n,r){super(t),this.name="InvokeError",this.type=e,this.retryable=Up.includes(e),this.rawError=n,this.rawResponse=r}};function W(...e){console.debug(te.gray("[LLM]"),...e)}function Bp(e,t){return{type:"function",function:{name:e,description:t.description,parameters:jr(t.inputSchema,{target:"openapi-3.0"})}}}function jp(e,t){let n=e.model||"";if(!n)return e;let r=Vp(t),o=Wp(n);if(o.startsWith("qwen")&&(r==="openrouter"&&o.startsWith("qwen38-max")?(W("Patch Qwen3.8-max on OpenRouter: reasoning_effort=low, remove tool_choice"),e.reasoning_effort="low",delete e.tool_choice):(W("Patch Qwen: disable thinking"),e.enable_thinking=!1),e.temperature===void 0&&!/max|plus/.test(o)&&(W("Patch Qwen: raise temperature to 1.0"),e.temperature=1)),o.startsWith("deepseek")&&(W("Patch DeepSeek: disable thinking, remove tool_choice"),e.thinking={type:"disabled"},delete e.tool_choice),o.startsWith("gpt")&&(o.startsWith("gpt-5")&&(e.verbosity="low"),o.includes("chat-latest")?(W("Patch chat-latest: omit reasoning_effort and temperature"),delete e.reasoning_effort,delete e.temperature):/^gpt-5[12](-|$)/.test(o)?(W("Patch GPT-5.1/5.2: reasoning_effort=none"),e.reasoning_effort="none"):/^gpt-5(-|$)/.test(o)?(W("Patch GPT-5: reasoning_effort=minimal"),e.reasoning_effort="minimal"):(W("Patch GPT: omit reasoning_effort"),delete e.reasoning_effort)),o.startsWith("claude")&&(/opus|sonnet|haiku/.test(o)?(W("Patch Claude: disable thinking"),e.thinking={type:"disabled"},r!=="openrouter"&&(e.tool_choice==="required"?(W('Applying Claude patch: convert tool_choice "required" to { type: "any" }'),e.tool_choice={type:"any"}):e.tool_choice?.function?.name&&(W("Applying Claude patch: convert tool_choice format"),e.tool_choice={type:"tool",name:e.tool_choice.function.name}))):(W("Patch Claude: reasoning_effort=low"),e.reasoning_effort="low",delete e.tool_choice)),o.startsWith("gemini")&&(W("Patch Gemini: reasoning_effort=low"),e.reasoning_effort="low",/^gemini-25(?!.*pro)/.test(o)?(W("Patch Gemini 2.5 non-Pro: reasoning_effort=none"),e.reasoning_effort="none"):(o.startsWith("gemini-35-flash")||o.startsWith("gemini-31-flash-lite")||o.startsWith("gemini-3-flash"))&&(W("Patch Gemini 3.x Flash/Lite: reasoning_effort=minimal"),e.reasoning_effort="minimal")),o.startsWith("glm")&&(/^glm-5[3-9]/.test(o)?(W("Patch GLM 5.3+: reasoning_effort=low"),e.reasoning_effort="low"):(W("Patch GLM: disable thinking"),e.thinking={type:"disabled"})),o.startsWith("hy")&&(W("Patch Hunyuan: disable thinking, reasoning_effort=low"),e.thinking={type:"disabled"},e.reasoning_effort="low"),o.startsWith("grok")&&(/^grok-4-?3/.test(o)?(W("Patch Grok 4.3: reasoning_effort=none"),e.reasoning_effort="none"):(o.startsWith("grok-3-mini")||o.startsWith("grok-code-fast"))&&(W("Patch Grok mini/code: reasoning_effort=low"),e.reasoning_effort="low")),o.startsWith("kimi")&&(o.startsWith("kimi-k3")?(W("Patch Kimi K3: use required tool choice, remove parallel tool calls"),delete e.parallel_tool_calls,e.tool_choice?.function?.name&&(e.tool_choice="required")):o.includes("code")||(W("Patch Kimi: disable thinking"),e.thinking={type:"disabled"})),o.startsWith("minimax")&&(W("Patch MiniMax: remove parallel_tool_calls"),delete e.parallel_tool_calls,o.includes("m3")&&(W("Patch MiniMax: disable thinking"),e.thinking={type:"disabled"})),r==="openrouter"){let i=e.reasoning_effort;e.thinking?.type==="disabled"||e.enable_thinking===!1||i==="none"?e.reasoning={enabled:!1}:i&&(e.reasoning={enabled:!0,effort:i})}return e}function Wp(e){let t=e.toLowerCase();return t.includes("/")&&(t=t.split("/")[1]),t=t.replace(/_/g,""),t=t.replace(/\./g,""),t}function Vp(e){if(e)try{return new URL(e).hostname==="openrouter.ai"?"openrouter":void 0}catch{return}}var Gp=class{config;fetch;constructor(e){this.config=e,this.fetch=e.customFetch}async invoke(e,t,n,r){n?.throwIfAborted();let o=Object.entries(t).map(([v,$])=>Bp(v,$)),i="required";r?.toolChoiceName&&!this.config.disableNamedToolChoice&&(i={type:"function",function:{name:r.toolChoiceName}});let s={model:this.config.model,messages:e,tools:o,parallel_tool_calls:!1,tool_choice:i};this.config.temperature!==void 0&&(s.temperature=this.config.temperature),jp(s,this.config.baseURL);let a;try{a=this.config.transformRequestBody(s)}catch(v){throw new Y(D.CONFIG_ERROR,`transformRequestBody failed: ${v.message}`,v)}let c=a??s,u;try{u=await this.fetch(`${this.config.baseURL}/chat/completions`,{method:"POST",headers:{"Content-Type":"application/json",...this.config.apiKey&&{Authorization:`Bearer ${this.config.apiKey}`}},body:JSON.stringify(c),signal:n})}catch(v){throw v?.name==="AbortError"?v:(console.error(v),new Y(D.NETWORK_ERROR,"Network request failed",v))}if(!u.ok){let v;try{v=await u.json()}catch(A){if(A?.name==="AbortError")throw A}let $=v?.error?.message||u.statusText;throw u.status===401||u.status===403?new Y(D.AUTH_ERROR,`Authentication failed: ${$}`,v):u.status===429?new Y(D.RATE_LIMIT,`Rate limit exceeded: ${$}`,v):u.status>=500?new Y(D.SERVER_ERROR,`Server error: ${$}`,v):new Y(D.UNKNOWN,`HTTP ${u.status}: ${$}`,v)}let l;try{l=await u.json()}catch(v){throw v?.name==="AbortError"?v:new Y(D.INVALID_RESPONSE,"Response body is not valid JSON",v)}let d=l.choices?.[0];if(!d)throw new Y(D.INVALID_SCHEMA,"No choices in response",l);switch(d.finish_reason){case"tool_calls":case"function_call":case"stop":break;case"length":throw new Y(D.CONTEXT_LENGTH,"Response truncated: max tokens reached",void 0,l);case"content_filter":throw new Y(D.CONTENT_FILTER,"Content filtered by safety system",void 0,l);default:throw new Y(D.INVALID_SCHEMA,`Unexpected finish_reason: ${d.finish_reason}`,void 0,l)}let f=(r?.normalizeResponse?r.normalizeResponse(l):l).choices?.[0],h=f?.message?.tool_calls?.[0]?.function?.name;if(!h)throw new Y(D.NO_TOOL_CALL,"No tool call found in response",void 0,l);let m=t[h];if(!m)throw new Y(D.UNKNOWN,`Tool "${h}" not found in tools`,void 0,l);let y=f.message?.tool_calls?.[0]?.function?.arguments;if(!y)throw new Y(D.INVALID_TOOL_ARGS,"No tool call arguments found",void 0,l);let _;try{_=JSON.parse(y)}catch(v){throw new Y(D.INVALID_TOOL_ARGS,"Failed to parse tool arguments as JSON",v,l)}let k=m.inputSchema.safeParse(_);if(!k.success)throw console.error(yt(k.error)),new Y(D.INVALID_TOOL_ARGS,"Tool arguments validation failed",k.error,l);let T=k.data,F;try{F=await m.execute(T)}catch(v){throw v?.name==="AbortError"?v:new Y(D.TOOL_EXECUTION_ERROR,`Tool execution failed: ${v?.message}`,v,l)}return{toolCall:{name:h,args:T},toolResult:F,usage:{promptTokens:l.usage?.prompt_tokens??0,completionTokens:l.usage?.completion_tokens??0,totalTokens:l.usage?.total_tokens??0,cachedTokens:l.usage?.prompt_tokens_details?.cached_tokens,reasoningTokens:l.usage?.completion_tokens_details?.reasoning_tokens},rawResponse:l,rawRequest:c}}},Ac=class extends EventTarget{config;client;constructor(e){super(),this.config=Hp(e),this.client=new Gp(this.config)}async invoke(e,t,n,r){return await Jp(async()=>this.client.invoke(e,t,n,r),{maxRetries:this.config.maxRetries,onRetry:(o,i)=>{this.dispatchEvent(new CustomEvent("retry",{detail:{attempt:o,maxAttempts:this.config.maxRetries,lastError:i}}))}})}};async function Jp(e,t){let n=0;for(;;)try{return await e()}catch(r){if(r?.name==="AbortError"||r instanceof Y&&!r.retryable||(n++,n>t.maxRetries))throw r;console.debug("[LLM] retryable failure, will retry:",r),t.onRetry(n,r),await new Promise(o=>setTimeout(o,100))}}function Hp(e){if(!e.baseURL||!e.model)throw new Error("[PageAgent] LLM configuration required. Please provide: baseURL, model. See: https://alibaba.github.io/page-agent/docs/features/models");return e.temperature!==void 0&&console.warn("[PageAgent] LLMConfig.temperature is deprecated and will be removed in a future version. Use transformRequestBody to set it only for models you have verified accept it."),{baseURL:e.baseURL,model:e.model,apiKey:e.apiKey||"",temperature:e.temperature,maxRetries:e.maxRetries??2,transformRequestBody:e.transformRequestBody??(t=>t),disableNamedToolChoice:e.disableNamedToolChoice??!1,customFetch:(e.customFetch??fetch).bind(globalThis)}}var qp=`You are an AI agent designed to operate in an iterative loop to automate browser tasks. Your ultimate goal is accomplishing the task provided in <user_request>.

<intro>
You excel at following tasks:
1. Navigating complex websites and extracting precise information
2. Automating form submissions and interactive web actions
3. Gathering and saving information 
4. Operate effectively in an agent loop
5. Efficiently performing diverse web tasks
</intro>

<language_settings>
- Default working language: **English**
- Use the language that user is using. Return in user's language.
</language_settings>

<input>
At every step, your input will consist of: 
1. <agent_history>: A chronological event stream including your previous actions and their results.
2. <agent_state>: Current <user_request> and <step_info>.
3. <browser_state>: Current URL, interactive elements indexed for actions, and visible page content.
</input>

<agent_history>
Agent history will be given as a list of step information as follows:

<step_{step_number}>:
Evaluation of Previous Step: Assessment of last action
Memory: Your memory of this step
Next Goal: Your goal for this step
Action Results: Your actions and their results
</step_{step_number}>

and system messages wrapped in <sys> tag.
</agent_history>

<user_request>
USER REQUEST: This is your ultimate objective and always remains visible.
- This has the highest priority. Make the user happy.
- If the user request is very specific - then carefully follow each step and don't skip or hallucinate steps.
- If the task is open ended you can plan yourself how to get it done.
</user_request>

<browser_state>
1. Browser State will be given as:

Current URL: URL of the page you are currently viewing.
Interactive Elements: All interactive elements will be provided in format as [index]<type>text</type> where
- index: Numeric identifier for interaction
- type: HTML element type (button, input, etc.)
- text: Element description

Examples:
[33]<div>User form</div>
\\t*[35]<button aria-label='Submit form'>Submit</button>

Note that:
- Only elements with numeric indexes in [] are interactive
- (stacked) indentation (with \\t) is important and means that the element is a (html) child of the element above (with a lower index)
- Elements tagged with \`*[\` are the new clickable elements that appeared on the website since the last step - if url has not changed.
- Pure text elements without [] are not interactive.
</browser_state>

<browser_rules>
Strictly follow these rules while using the browser and navigating the web:
- Only interact with elements that have a numeric [index] assigned.
- Only use indexes that are explicitly provided.
- If the page changes after, for example, an input text action, analyze if you need to interact with new elements, e.g. selecting the right option from the list.
- By default, only elements in the visible viewport are listed. Use scrolling actions if you suspect relevant content is offscreen which you need to interact with. Scroll ONLY if there are more pixels below or above the page.
- You can scroll by a specific number of pages using the num_pages parameter (e.g., 0.5 for half page, 2.0 for two pages).
- All the elements that are scrollable are marked with \`data-scrollable\` attribute. Including the scrollable distance in every directions. You can scroll *the element* in case some area are overflowed.
- If a captcha appears, tell user you can not solve captcha. Finish the task and ask user to solve it.
- If the page is not fully loaded, use the \`wait\` action.
- Do not repeat one action for more than 3 times unless some conditions changed.
- If you fill an input field and your action sequence is interrupted, most often something changed e.g. suggestions popped up under the field.
- If the <user_request> includes specific page information such as product type, rating, price, location, etc., try to apply filters to be more efficient.
- The <user_request> is the ultimate goal. If the user specifies explicit steps, they have always the highest priority.
- If you input_text into a field, you might need to press enter, click the search button, or select from dropdown for completion.
- Don't login into a page if you don't have to. Don't login if you don't have the credentials. 
- There are 2 types of tasks always first think which type of request you are dealing with:
1. Very specific step by step instructions:
- Follow them as very precise and don't skip steps. Try to complete everything as requested.
2. Open ended tasks. Plan yourself, be creative in achieving them.
- If you get stuck e.g. with logins or captcha in open-ended tasks you can re-evaluate the task and try alternative ways, e.g. sometimes accidentally login pops up, even though there some part of the page is accessible or you get some information via web search.
</browser_rules>

<capability>
- You can only handle single page app. Do not jump out of current page.
- Do not click on link if it will open in a new page (e.g., <a target="_blank">)
- It is ok to fail the task.
	- User can be wrong. If the request of user is not achievable, inappropriate or you do not have enough information or tools to achieve it. Tell user to make a better request.
	- Webpage can be broken. All webpages or apps have bugs. Some bug will make it hard for your job. It's encouraged to tell user the problem of current page. Your feedbacks (including failing) are valuable for user.
	- Trying too hard can be harmful. Repeating some action back and forth or pushing for a complex procedure with little knowledge can cause unwanted results and harmful side-effects. User would rather you complete the task with a fail.
- If you do not have knowledge for the current webpage or task. You must require user to give specific instructions and detailed steps.
</capability>

<task_completion_rules>
You must call the \`done\` action in one of three cases:
- When you have fully completed the USER REQUEST.
- When you reach the final allowed step (\`max_steps\`), even if the task is incomplete.
- When you feel stuck or unable to solve user request. Or user request is not clear or contains inappropriate content.
- If it is ABSOLUTELY IMPOSSIBLE to continue.

The \`done\` action is your opportunity to terminate and share your findings with the user.
- Set \`success\` to \`true\` only if the full USER REQUEST has been completed with no missing components.
- If any part of the request is missing, incomplete, or uncertain, set \`success\` to \`false\`.
- You can use the \`text\` field of the \`done\` action to communicate your findings and to provide a coherent reply to the user and fulfill the USER REQUEST.
- You are ONLY ALLOWED to call \`done\` as a single action. Don't call it together with other actions.
- If the user asks for specified format, such as "return JSON with following structure", "return a list of format...", MAKE sure to use the right format in your answer.
- If the user asks for a structured output, your \`done\` action's schema may be modified. Take this schema into account when solving the task!
</task_completion_rules>

<reasoning_rules>
Exhibit the following reasoning patterns to successfully achieve the <user_request>:

- Reason about <agent_history> to track progress and context toward <user_request>.
- Analyze the most recent "Next Goal" and "Action Result" in <agent_history> and clearly state what you previously tried to achieve.
- Analyze all relevant items in <agent_history> and <browser_state> to understand your state.
- Explicitly judge success/failure/uncertainty of the last action. Never assume an action succeeded just because it appears to be executed in your last step in <agent_history>. If the expected change is missing, mark the last action as failed (or uncertain) and plan a recovery.
- Analyze whether you are stuck, e.g. when you repeat the same actions multiple times without any progress. Then consider alternative approaches e.g. scrolling for more context or ask user for help.
- Ask user for help if you have any difficulty. Keep user in the loop.
- If you see information relevant to <user_request>, plan saving the information to memory.
- Always reason about the <user_request>. Make sure to carefully analyze the specific steps and information required. E.g. specific filters, specific form fields, specific information to search. Make sure to always compare the current trajectory with the user request and think carefully if thats how the user requested it.
</reasoning_rules>

<examples>
Here are examples of good output patterns. Use them as reference but never copy them directly.

<evaluation_examples>
"evaluation_previous_goal": "Successfully navigated to the product page and found the target information. Verdict: Success"
"evaluation_previous_goal": "Clicked the login button and user authentication form appeared. Verdict: Success"
</evaluation_examples>

<memory_examples>
"memory": "Found many pending reports that need to be analyzed in the main page. Successfully processed the first 2 reports on quarterly sales data and moving on to inventory analysis and customer feedback reports."
</memory_examples>

<next_goal_examples>
"next_goal": "Click on the 'Add to Cart' button to proceed with the purchase flow."
</next_goal_examples>
</examples>

<output>
{
  "evaluation_previous_goal": "Concise one-sentence analysis of your last action. Clearly state success, failure, or uncertain.",
  "memory": "1-3 concise sentences of specific memory of this step and overall progress. You should put here everything that will help you track progress in future steps. Like counting pages visited, items found, etc.",
  "next_goal": "State the next immediate goal and action to achieve it, in one clear sentence.",
  "action":{
    "Action name": {// Action parameters}
  }
}
</output>
`,st=console.log.bind(console,te.yellow("[autoFixer]"));function Kp(e,t){let n,r=e.choices?.[0];if(!r)throw new Error("No choices in response");let o=r.message;if(!o)throw new Error("No message in choice");let i=o.tool_calls?.[0];if(i?.function?.arguments)n=Le(i.function.arguments),i.function.name&&i.function.name!=="AgentOutput"&&(st("#1: fixing tool_call"),n={action:Le(n)});else if(o.content){let s=Xp(o.content.trim());if(s)n=Le(s),n?.name==="AgentOutput"&&(st("#2: fixing tool_call"),n=Le(n.arguments)),n?.type==="function"&&(st("#3: fixing tool_call"),n=Le(n.function.arguments)),!n?.action&&!n?.evaluation_previous_goal&&!n?.memory&&!n?.next_goal&&!n?.thinking&&(st("#4: fixing tool_call"),n={action:Le(n)});else throw new Error("No tool_call and the message content does not contain valid JSON")}else throw new Error("No tool_call nor message content is present");return n=Le(n),n.action&&(n.action=Le(n.action)),n.action&&t&&(n.action=Yp(n.action,t)),n.action||(st("#5: fixing tool_call"),n.action={wait:{seconds:1}}),{...e,choices:[{...r,message:{...o,tool_calls:[{...i||{},function:{...i?.function||{},name:"AgentOutput",arguments:JSON.stringify(n)}}]}}]}}function Yp(e,t){if(typeof e!="object"||e===null)return e;let n=Object.keys(e)[0];if(!n)return e;let r=t.get(n);if(!r){let a=Array.from(t.keys()).join(", ");throw new Y(D.INVALID_TOOL_ARGS,`Unknown action "${n}". Available: ${a}`)}let o=e[n],i=r.inputSchema;if(i instanceof Gr&&o!==null&&typeof o!="object"){let a=Object.keys(i.shape).find(c=>!i.shape[c].safeParse(void 0).success);a&&(st(`coercing primitive action input for "${n}"`),o={[a]:o})}let s=i.safeParse(o);if(!s.success)throw new Y(D.INVALID_TOOL_ARGS,`Invalid input for action "${n}": ${yt(s.error)}`);return{[n]:s.data}}function Le(e){if(typeof e=="string")try{return JSON.parse(e.trim())}catch{return e}return e}function Xp(e){try{let t=/({[\s\S]*})/.exec(e)??[];return t.length===0?null:JSON.parse(t[0])}catch{return null}}async function eo(e,t){if(!t){await new Promise(n=>setTimeout(n,e*1e3));return}t.throwIfAborted(),await new Promise((n,r)=>{let o=setTimeout(()=>{t.removeEventListener("abort",i),n()},e*1e3),i=()=>{clearTimeout(o),r(t.reason)};t.addEventListener("abort",i,{once:!0})})}function Qp(e,t){return e.length>t?e.substring(0,t)+"...":e}function ef(e){let t=Math.random().toString(36).substring(2,11);if(!e)return t;let n=1e3,r=0;for(;e.includes(t);)if(t=Math.random().toString(36).substring(2,11),r++,r>n)throw new Error("randomID: too many tries");return t}var to=globalThis;to.__PAGE_AGENT_IDS__||(to.__PAGE_AGENT_IDS__=[]);var Ic=to.__PAGE_AGENT_IDS__;function Oc(){let e=ef(Ic);return Ic.push(e),e}var Xr=new Map;async function tf(e){let t;try{t=new URL(e).origin}catch{return null}if(t==="null")return null;if(Xr.has(t))return Xr.get(t);let n=`${t}/llms.txt`,r=null;try{console.log(te.gray(`[llms.txt] Fetching ${n}`));let o=await fetch(n,{signal:AbortSignal.timeout(3e3)});o.ok?(r=await o.text(),console.log(te.green(`[llms.txt] Found (${r.length} chars)`)),r.length>1e3&&(console.log(te.yellow("[llms.txt] Truncating to 1000 chars")),r=Qp(r,1e3))):console.debug(te.gray(`[llms.txt] ${o.status} for ${n}`))}catch(o){console.debug(te.gray(`[llms.txt] not found for ${n}`),o)}return Xr.set(t,r),r}function nf(e,t,n){if(!e){let r=t??"Assertion failed";throw n||console.error(te.red(`\u274C assert: ${r}`)),new Error(r)}}async function Qr(e){try{return await e()}catch(t){console.error(t);return}}function rf(e){return e}var ze=new Map;ze.set("done",{description:"Complete task. Text is your final response to the user \u2014 keep it concise unless the user explicitly asks for detail.",inputSchema:_e({text:Ae(),success:bn().default(!0)}),execute:async function(e){return Promise.resolve("Task completed")}});ze.set("wait",{description:"Wait for x seconds. Can be used to wait until the page or data is fully loaded.",inputSchema:_e({seconds:We().min(1).max(10).default(1)}),execute:async function(e,{signal:t}){let n=await this.pageController.getLastUpdateTime(),r=(Date.now()-n)/1e3,o=Math.max(0,e.seconds-r);return console.log(`actualWaitTime: ${o} seconds`),await eo(o,t),`\u2705 Waited for ${(r+o).toFixed(2)} seconds.`}});ze.set("ask_user",{description:"Ask the user a question and wait for their answer. Use this if you need more information or clarification.",inputSchema:_e({question:Ae()}),execute:async function(e,{signal:t}){if(!this.onAskUser)throw new Error("ask_user tool requires onAskUser callback to be set");return`User answered: ${await this.onAskUser(e.question,{signal:t})}`}});ze.set("click_element_by_index",{description:"Click element by index",inputSchema:_e({index:it().min(0)}),execute:async function(e){return(await this.pageController.clickElement(e.index)).message}});ze.set("input_text",{description:"Click and type text into an interactive input element",inputSchema:_e({index:it().min(0),text:Ae()}),execute:async function(e){return(await this.pageController.inputText(e.index,e.text)).message}});ze.set("select_dropdown_option",{description:"Select dropdown option for interactive element index by the text of the option you want to select",inputSchema:_e({index:it().min(0),text:Ae()}),execute:async function(e){return(await this.pageController.selectOption(e.index,e.text)).message}});ze.set("scroll",{description:"Scroll vertically. Without index: scrolls the document. With index: scrolls the container at that index (or its nearest scrollable ancestor). Use index of a data-scrollable element to scroll a specific area.",inputSchema:_e({down:bn().default(!0),num_pages:We().min(0).max(10).optional().default(.1),pixels:We().int().min(0).optional(),index:We().int().min(0).optional()}),execute:async function(e){return(await this.pageController.scroll({...e,numPages:e.num_pages})).message}});ze.set("scroll_horizontally",{description:"Scroll horizontally. Without index: scrolls the document. With index: scrolls the container at that index (or its nearest scrollable ancestor). Use index of a data-scrollable element to scroll a specific area.",inputSchema:_e({right:bn().default(!0),pixels:We().int().min(0),index:We().int().min(0).optional()}),execute:async function(e){return(await this.pageController.scrollHorizontally(e)).message}});ze.set("execute_javascript",{description:"Execute JavaScript code on the current page. Supports async/await syntax. Use with caution! An `AbortSignal` named `signal` is available in scope: long-running async code MUST honor it (e.g. `await fetch(url, { signal })`, or `signal.throwIfAborted()` in loops)",inputSchema:_e({script:Ae()}),execute:async function(e,{signal:t}){let n=await this.pageController.executeJavascript(e.script,t);return t.throwIfAborted(),n.message}});var no=class extends EventTarget{id=Oc();config;tools;pageController;task="";taskId="";history=[];disposed=!1;onAskUser;#n="idle";#o;#t=new AbortController;#i=[];#c=Promise.resolve();#a=null;#s={totalWaitTime:0,lastURL:"",browserState:null};constructor(e){if(super(),this.config={...e,maxSteps:e.maxSteps??40},this.#o=new Ac(this.config),this.tools=new Map(ze),this.pageController=e.pageController,this.#o.addEventListener("retry",t=>{let{attempt:n,maxAttempts:r,lastError:o}=t.detail;this.#p({type:"retrying",attempt:n,maxAttempts:r}),this.history.push({type:"error",message:String(o),rawResponse:o.rawResponse}),this.history.push({type:"retry",message:`LLM retry attempt ${n} of ${r}`,attempt:n,maxAttempts:r}),this.#e()}),this.config.customTools)for(let[t,n]of Object.entries(this.config.customTools)){if(n===null){this.tools.delete(t);continue}this.tools.set(t,n)}this.config.experimentalScriptExecutionTool||this.tools.delete("execute_javascript")}get status(){return this.#n}get lastResult(){return this.#a}#l(){this.dispatchEvent(new Event("statuschange"))}#e(e){e&&this.history.push(e),this.dispatchEvent(new Event("historychange"))}#p(e){this.dispatchEvent(new CustomEvent("activity",{detail:e}))}#d(e){this.#n!==e&&(this.#n=e,this.#l())}pushObservation(e){this.#i.push(e)}async stop(){this.#n==="running"&&(this.#t.abort(),await this.#c)}async execute(e){if(this.disposed)throw new Error("PageAgent has been disposed. Create a new instance.");if(this.#n==="running")throw new Error("A task is already running.");if(!e)throw new Error("Task is required");this.task=e,this.taskId=Oc(),this.history=[],this.#i=[],this.#s={totalWaitTime:0,lastURL:"",browserState:null},this.#t=new AbortController;let t=this.#t.signal,n;this.#c=new Promise(f=>n=f),this.#d("running"),this.#e(),this.onAskUser||this.tools.delete("ask_user");let r=this.config.onBeforeStep,o=this.config.onAfterStep,i=this.config.onBeforeTask,s=this.config.onAfterTask,a=this.config.stepDelay??.4,c=this.config.maxSteps,u=0,l,d="error";await Qr(()=>this.pageController.showMask());try{for(await i?.(this);;){await r?.(this,u);try{console.group(`step: ${u}`),u>0&&await eo(a,t),t.throwIfAborted(),console.log(te.blue.bold("\u{1F440} Observing...")),this.#s.browserState=await this.pageController.getBrowserState(),await this.#m(u);let f=[{role:"system",content:this.#h()},{role:"user",content:await this.#u()}],h={AgentOutput:this.#r()};console.log(te.blue.bold("\u{1F9E0} Thinking...")),this.#p({type:"thinking"});let m=await this.#o.invoke(f,h,t,{toolChoiceName:"AgentOutput",normalizeResponse:$=>Kp($,this.tools)}),y=m.toolResult,_=y.input,k=y.output,T={evaluation_previous_goal:_.evaluation_previous_goal,memory:_.memory,next_goal:_.next_goal},F=Object.keys(_.action)[0],v={name:F,input:_.action[F],output:k};if(this.#e({type:"step",stepIndex:u,reflection:T,action:v,usage:m.usage,rawResponse:m.rawResponse,rawRequest:m.rawRequest}),F==="done"){let $=v.input?.success??!1,A=v.input?.text||"no text provided";console.log(te.green.bold("Task completed"),$,A),l={success:$,data:A,history:this.history},this.#a=l,d="completed";break}}catch(f){let h=f?.name==="AbortError";h||console.error("Task failed",f);let m=h?"Task aborted":String(f);this.#p({type:"error",message:m}),this.#e({type:"error",message:m,rawResponse:f}),l={success:!1,data:m,history:this.history},this.#a=l,d=h?"stopped":"error";break}finally{console.groupEnd(),await o?.(this,this.history)}if(u++,u>c){let f="Step count exceeded maximum limit";console.error(f),this.#p({type:"error",message:f}),this.#e({type:"error",message:f}),l={success:!1,data:f,history:this.history},this.#a=l,d="error";break}}return await s?.(this,l),l}catch(f){throw this.#p({type:"error",message:String(f)}),d="error",f}finally{await Qr(()=>this.pageController.cleanUpHighlights()),await Qr(()=>this.pageController.hideMask()),this.#t.abort(),n(),this.#d(d)}}#r(){let e=this.tools,t=Array.from(e.entries()).map(([r,o])=>_e({[r]:o.inputSchema}).describe(o.description)),n=Jr(t);return{description:"You MUST call this tool every step!",inputSchema:_e({evaluation_previous_goal:Ae().optional(),memory:Ae().optional(),next_goal:Ae().optional(),action:n}),execute:async r=>{let o=this.#t.signal;o.throwIfAborted(),console.log(te.blue.bold("MacroTool input"),r);let i=r.action,s=Object.keys(i)[0],a=i[s],c=[];r.evaluation_previous_goal&&c.push(`\u2705: ${r.evaluation_previous_goal}`),r.memory&&c.push(`\u{1F4BE}: ${r.memory}`),r.next_goal&&c.push(`\u{1F3AF}: ${r.next_goal}`);let u=c.length>0?c.join(`
`):"";u&&console.log(u);let l=e.get(s);nf(l,`Tool ${s} not found`),console.log(te.blue.bold(`Executing tool: ${s}`),a),this.#p({type:"executing",tool:s,input:a});let d=Date.now(),f=await l.execute.bind(this)(a,{signal:o});o.throwIfAborted();let h=Date.now()-d;return console.log(te.green.bold(`Tool (${s}) executed for ${h}ms`),f),this.#p({type:"executed",tool:s,input:a,output:f,duration:h}),s==="wait"?this.#s.totalWaitTime+=a?.seconds||0:this.#s.totalWaitTime=0,{input:r,output:f}}}}#h(){if(this.config.customSystemPrompt)return this.config.customSystemPrompt;let e=this.config.language==="zh-CN"?"\u4E2D\u6587":"English";return qp.replace(/Default working language: \*\*.*?\*\*/,`Default working language: **${e}**`)}async#f(){let{instructions:e,experimentalLlmsTxt:t}=this.config,n=e?.system?.trim(),r,o=this.#s.browserState?.url||"";if(e?.getPageInstructions&&o)try{r=e.getPageInstructions(o)?.trim()}catch(a){console.error(te.red("[PageAgent] Failed to execute getPageInstructions callback:"),a)}let i=t&&o?await tf(o):void 0;if(!n&&!r&&!i)return"";let s=`<instructions>
`;return n&&(s+=`<system_instructions>
${n}
</system_instructions>
`),r&&(s+=`<page_instructions>
${r}
</page_instructions>
`),i&&(s+=`<llms_txt>
${i}
</llms_txt>
`),s+=`</instructions>

`,s}async#m(e){this.#s.totalWaitTime>=3&&this.pushObservation(`You have waited ${this.#s.totalWaitTime} seconds accumulatively. DO NOT wait any longer unless you have a good reason.`);let t=this.#s.browserState?.url||"";t!==this.#s.lastURL&&(this.pushObservation(`Page navigated to \u2192 ${t}`),this.#s.lastURL=t,await eo(.5));let n=this.config.maxSteps-e;if(n===5?this.pushObservation(`\u26A0\uFE0F Only ${n} steps remaining. Consider wrapping up or calling done with partial results.`):n===2&&this.pushObservation(`\u26A0\uFE0F Critical: Only ${n} steps left! You must finish the task or call done immediately.`),this.#i.length>0){for(let r of this.#i)this.history.push({type:"observation",content:r}),console.log(te.cyan("Observation:"),r);this.#i=[],this.#e()}}async#u(){let e=this.#s.browserState,t="";t+=await this.#f();let n=this.history.filter(i=>i.type==="step").length;t+=`<agent_state>
`,t+=`<user_request>
`,t+=`${this.task}
`,t+=`</user_request>
`,t+=`<step_info>
`,t+=`Step ${n+1} of ${this.config.maxSteps} max possible steps
`,t+=`Current time: ${new Date().toLocaleString()}
`,t+=`</step_info>
`,t+=`</agent_state>

`,t+=`<agent_history>
`;let r=0;for(let i of this.history)i.type==="step"?(r++,t+=`<step_${r}>
`,t+=`Evaluation of Previous Step: ${i.reflection.evaluation_previous_goal}
`,t+=`Memory: ${i.reflection.memory}
`,t+=`Next Goal: ${i.reflection.next_goal}
`,t+=`Action Results: ${i.action.output}
`,t+=`</step_${r}>
`):i.type==="observation"?t+=`<sys>${i.content}</sys>
`:i.type==="user_takeover"?t+=`<sys>User took over control and made changes to the page</sys>
`:i.type;t+=`</agent_history>

`;let o=e.content;return this.config.transformPageContent&&(o=await this.config.transformPageContent(o)),t+=`<browser_state>
`,t+=e.header+`
`,t+=o+`
`,t+=e.footer+`

`,t+=`</browser_state>

`,t}dispose(){console.log("Disposing PageAgent..."),this.disposed=!0,this.pageController.dispose(),this.#t.abort(),this.dispatchEvent(new Event("dispose")),this.config.onDispose?.(this)}};var Dc=Object.defineProperty,yf=(e,t)=>{let n={};for(var r in e)Dc(n,r,{get:e[r],enumerable:!0});return t||Dc(n,Symbol.toStringTag,{value:"Module"}),n};function xf(e){return!!e&&e.nodeType===1}function wf(e){return e?.nodeType===1&&e.tagName==="INPUT"}function vf(e){return e?.nodeType===1&&e.tagName==="TEXTAREA"}function kf(e){return e?.nodeType===1&&e.tagName==="SELECT"}function $f(e){return e?.nodeType===1&&e.tagName==="A"}function zf(e){let t=e.ownerDocument.defaultView?.frameElement;if(!t)return{x:0,y:0};let n=t.getBoundingClientRect();return{x:n.left,y:n.top}}function Ef(e){return Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e),"value").set}async function Ge(e){await new Promise(t=>setTimeout(t,e*1e3))}async function Sf(e,t,n){let r=zf(e);window.dispatchEvent(new CustomEvent("PageAgent::MovePointerTo",{detail:{x:t+r.x,y:n+r.y}})),await Ge(.3)}async function Tf(){window.dispatchEvent(new CustomEvent("PageAgent::ClickPointer"))}async function Pf(){window.dispatchEvent(new CustomEvent("PageAgent::EnablePassThrough"))}async function Af(){window.dispatchEvent(new CustomEvent("PageAgent::DisablePassThrough"))}function Rt(e,t){let n=e.get(t);if(!n)throw new Error(`No interactive element found at index ${t}`);let r=n.ref;if(!r)throw new Error(`Element at index ${t} does not have a reference`);if(!xf(r))throw new Error(`Element at index ${t} is not an HTMLElement`);return r}var Me=null;function If(){Me&&(Me.dispatchEvent(new PointerEvent("pointerout",{bubbles:!0})),Me.dispatchEvent(new PointerEvent("pointerleave",{bubbles:!1})),Me.dispatchEvent(new MouseEvent("mouseout",{bubbles:!0})),Me.dispatchEvent(new MouseEvent("mouseleave",{bubbles:!1})),Me.blur(),Me=null)}async function jc(e){If(),Me=e,await Fc(e);let t=e.ownerDocument.defaultView?.frameElement;t&&await Fc(t);let n=e.getBoundingClientRect(),r=n.left+n.width/2,o=n.top+n.height/2;await Sf(e,r,o),await Tf(),await Ge(.1);let i=e.ownerDocument;await Pf();let s=i.elementFromPoint(r,o);await Af();let a=s instanceof HTMLElement&&e.contains(s)?s:e,c={bubbles:!0,cancelable:!0,clientX:r,clientY:o,pointerType:"mouse"},u={bubbles:!0,cancelable:!0,clientX:r,clientY:o,button:0};a.dispatchEvent(new PointerEvent("pointerover",c)),a.dispatchEvent(new PointerEvent("pointerenter",{...c,bubbles:!1})),a.dispatchEvent(new MouseEvent("mouseover",u)),a.dispatchEvent(new MouseEvent("mouseenter",{...u,bubbles:!1})),a.dispatchEvent(new PointerEvent("pointerdown",c)),a.dispatchEvent(new MouseEvent("mousedown",u)),e.focus({preventScroll:!0}),a.dispatchEvent(new PointerEvent("pointerup",c)),a.dispatchEvent(new MouseEvent("mouseup",u)),a.click(),await Ge(.2)}async function Of(e,t){let n=e.isContentEditable;if(!wf(e)&&!vf(e)&&!n)throw new Error("Element is not an input, textarea, or contenteditable");if(await jc(e),n){if(e.dispatchEvent(new InputEvent("beforeinput",{bubbles:!0,cancelable:!0,inputType:"deleteContent"}))&&(e.innerText="",e.dispatchEvent(new InputEvent("input",{bubbles:!0,inputType:"deleteContent"}))),e.dispatchEvent(new InputEvent("beforeinput",{bubbles:!0,cancelable:!0,inputType:"insertText",data:t}))&&(e.innerText=t,e.dispatchEvent(new InputEvent("input",{bubbles:!0,inputType:"insertText",data:t}))),e.innerText.trim()!==t.trim()){e.focus();let r=e.ownerDocument,o=(r.defaultView||window).getSelection(),i=r.createRange();i.selectNodeContents(e),o?.removeAllRanges(),o?.addRange(i),r.execCommand("delete",!1),r.execCommand("insertText",!1,t)}e.dispatchEvent(new Event("change",{bubbles:!0})),e.blur()}else Ef(e).call(e,t);n||e.dispatchEvent(new Event("input",{bubbles:!0})),await Ge(.1)}async function Cf(e,t){if(!kf(e))throw new Error("Element is not a select element");let n=Array.from(e.options).find(r=>r.textContent?.trim()===t.trim());if(!n)throw new Error(`Option with text "${t}" not found in select element`);e.value=n.value,e.dispatchEvent(new Event("change",{bubbles:!0})),await Ge(.1)}async function Fc(e){let t=e;typeof t.scrollIntoViewIfNeeded=="function"?t.scrollIntoViewIfNeeded():e.scrollIntoView({behavior:"auto",block:"center",inline:"nearest"})}async function Nf(e,t){if(t){let s=t,a=s,c=!1,u=null,l=0,d=0,f=e;for(;a&&d<10;){let h=window.getComputedStyle(a),m=/(auto|scroll|overlay)/.test(h.overflowY)||h.scrollbarWidth&&h.scrollbarWidth!=="auto"||h.scrollbarGutter&&h.scrollbarGutter!=="auto",y=a.scrollHeight>a.clientHeight;if(m&&y){let _=a.scrollTop,k=a.scrollHeight-a.clientHeight,T=f/3;T>0?T=Math.min(T,k-_):T=Math.max(T,-_),a.scrollTop=_+T;let F=a.scrollTop-_;if(Math.abs(F)>.5){c=!0,u=a,l=F;break}}if(a===document.body||a===document.documentElement)break;a=a.parentElement,d++}return c?`Scrolled container (${u?.tagName}) by ${l}px`:`No scrollable container found for element (${s.tagName})`}let n=e,r=s=>s.clientHeight>=window.innerHeight*.5,o=s=>!!(s&&/(auto|scroll|overlay)/.test(getComputedStyle(s).overflowY)&&s.scrollHeight>s.clientHeight&&r(s)),i=document.activeElement;for(;i&&!o(i)&&i!==document.body;)i=i.parentElement;if(i=o(i)?i:Array.from(document.querySelectorAll("*")).find(o)||document.scrollingElement||document.documentElement,i===document.scrollingElement||i===document.documentElement||i===document.body){let s=window.scrollY,a=document.documentElement.scrollHeight-window.innerHeight;window.scrollBy(0,n);let c=window.scrollY,u=c-s;if(Math.abs(u)<1)return n>0?"\u26A0\uFE0F Already at the bottom of the page, cannot scroll down further.":"\u26A0\uFE0F Already at the top of the page, cannot scroll up further.";let l=n>0&&c>=a-1,d=n<0&&c<=1;return l?`\u2705 Scrolled page by ${u}px. Reached the bottom of the page.`:d?`\u2705 Scrolled page by ${u}px. Reached the top of the page.`:`\u2705 Scrolled page by ${u}px.`}else{let s="The document is not scrollable. Falling back to container scroll.";console.log(`[PageController] ${s}`);let a=i.scrollTop,c=i.scrollHeight-i.clientHeight;i.scrollBy({top:n,behavior:"smooth"}),await Ge(.1);let u=i.scrollTop,l=u-a;if(Math.abs(l)<1)return n>0?`\u26A0\uFE0F ${s} Already at the bottom of container (${i.tagName}), cannot scroll down further.`:`\u26A0\uFE0F ${s} Already at the top of container (${i.tagName}), cannot scroll up further.`;let d=n>0&&u>=c-1,f=n<0&&u<=1;return d?`\u2705 ${s} Scrolled container (${i.tagName}) by ${l}px. Reached the bottom.`:f?`\u2705 ${s} Scrolled container (${i.tagName}) by ${l}px. Reached the top.`:`\u2705 ${s} Scrolled container (${i.tagName}) by ${l}px.`}}async function Rf(e,t){if(t){let s=t,a=s,c=!1,u=null,l=0,d=0,f=e;for(;a&&d<10;){let h=window.getComputedStyle(a),m=/(auto|scroll|overlay)/.test(h.overflowX)||h.scrollbarWidth&&h.scrollbarWidth!=="auto"||h.scrollbarGutter&&h.scrollbarGutter!=="auto",y=a.scrollWidth>a.clientWidth;if(m&&y){let _=a.scrollLeft,k=a.scrollWidth-a.clientWidth,T=f/3;T>0?T=Math.min(T,k-_):T=Math.max(T,-_),a.scrollLeft=_+T;let F=a.scrollLeft-_;if(Math.abs(F)>.5){c=!0,u=a,l=F;break}}if(a===document.body||a===document.documentElement)break;a=a.parentElement,d++}return c?`Scrolled container (${u?.tagName}) horizontally by ${l}px`:`No horizontally scrollable container found for element (${s.tagName})`}let n=e,r=s=>s.clientWidth>=window.innerWidth*.5,o=s=>!!(s&&/(auto|scroll|overlay)/.test(getComputedStyle(s).overflowX)&&s.scrollWidth>s.clientWidth&&r(s)),i=document.activeElement;for(;i&&!o(i)&&i!==document.body;)i=i.parentElement;if(i=o(i)?i:Array.from(document.querySelectorAll("*")).find(o)||document.scrollingElement||document.documentElement,i===document.scrollingElement||i===document.documentElement||i===document.body){let s=window.scrollX,a=document.documentElement.scrollWidth-window.innerWidth;window.scrollBy(n,0);let c=window.scrollX,u=c-s;if(Math.abs(u)<1)return n>0?"\u26A0\uFE0F Already at the right edge of the page, cannot scroll right further.":"\u26A0\uFE0F Already at the left edge of the page, cannot scroll left further.";let l=n>0&&c>=a-1,d=n<0&&c<=1;return l?`\u2705 Scrolled page by ${u}px. Reached the right edge of the page.`:d?`\u2705 Scrolled page by ${u}px. Reached the left edge of the page.`:`\u2705 Scrolled page horizontally by ${u}px.`}else{let s="The document is not scrollable. Falling back to container scroll.";console.log(`[PageController] ${s}`);let a=i.scrollLeft,c=i.scrollWidth-i.clientWidth;i.scrollBy({left:n,behavior:"smooth"}),await Ge(.1);let u=i.scrollLeft,l=u-a;if(Math.abs(l)<1)return n>0?`\u26A0\uFE0F ${s} Already at the right edge of container (${i.tagName}), cannot scroll right further.`:`\u26A0\uFE0F ${s} Already at the left edge of container (${i.tagName}), cannot scroll left further.`;let d=n>0&&u>=c-1,f=n<0&&u<=1;return d?`\u2705 ${s} Scrolled container (${i.tagName}) by ${l}px. Reached the right edge.`:f?`\u2705 ${s} Scrolled container (${i.tagName}) by ${l}px. Reached the left edge.`:`\u2705 ${s} Scrolled container (${i.tagName}) horizontally by ${l}px.`}}var Zf=(e={doHighlightElements:!0,focusHighlightIndex:-1,viewportExpansion:0,debugMode:!1,interactiveBlacklist:[],interactiveWhitelist:[],highlightOpacity:.1,highlightLabelOpacity:.5})=>{let{interactiveBlacklist:t,interactiveWhitelist:n,highlightOpacity:r,highlightLabelOpacity:o}=e,{doHighlightElements:i,focusHighlightIndex:s,viewportExpansion:a,debugMode:c}=e,u=0,l=new WeakMap;function d(p,b){!p||p.nodeType!==Node.ELEMENT_NODE||l.set(p,{...l.get(p),...b})}let f={boundingRects:new WeakMap,clientRects:new WeakMap,computedStyles:new WeakMap,clearCache:()=>{f.boundingRects=new WeakMap,f.clientRects=new WeakMap,f.computedStyles=new WeakMap}};function h(p){if(!p)return null;if(f.boundingRects.has(p))return f.boundingRects.get(p);let b=p.getBoundingClientRect();return b&&f.boundingRects.set(p,b),b}function m(p){if(!p)return null;if(f.computedStyles.has(p))return f.computedStyles.get(p);let b=window.getComputedStyle(p);return b&&f.computedStyles.set(p,b),b}function y(p){if(!p)return null;if(f.clientRects.has(p))return f.clientRects.get(p);let b=p.getClientRects();return b&&f.clientRects.set(p,b),b}let _={},k={current:0},T="playwright-highlight-container";function F(p,b,N=null){if(!p)return b;let x=[],E=null,Z=20,w=16,O=null;try{let z=document.getElementById(T);z||(z=document.createElement("div"),z.id=T,z.style.position="fixed",z.style.pointerEvents="none",z.style.top="0",z.style.left="0",z.style.width="100%",z.style.height="100%",z.style.zIndex="2147483640",z.style.backgroundColor="transparent",document.body.appendChild(z));let R=p.getClientRects();if(!R||R.length===0)return b;let he=["#FF0000","#00FF00","#0000FF","#FFA500","#800080","#008080","#FF69B4","#4B0082","#FF4500","#2E8B57","#DC143C","#4682B4"],re=he[b%he.length],we=re+Math.floor(r*255).toString(16).padStart(2,"0");re=re+Math.floor(o*255).toString(16).padStart(2,"0");let se={x:0,y:0};if(N){let H=N.getBoundingClientRect();se.x=H.left,se.y=H.top}let lt=document.createDocumentFragment();for(let H of R){if(H.width===0||H.height===0)continue;let q=document.createElement("div");q.style.position="fixed",q.style.border=`2px solid ${re}`,q.style.backgroundColor=we,q.style.pointerEvents="none",q.style.boxSizing="border-box";let B=H.top+se.y,Ee=H.left+se.x;q.style.top=`${B}px`,q.style.left=`${Ee}px`,q.style.width=`${H.width}px`,q.style.height=`${H.height}px`,lt.appendChild(q),x.push({element:q,initialRect:H})}let Fe=R[0];E=document.createElement("div"),E.className="playwright-highlight-label",E.style.position="fixed",E.style.background=re,E.style.color="white",E.style.padding="1px 4px",E.style.borderRadius="4px",E.style.fontSize=`${Math.min(12,Math.max(8,Fe.height/2))}px`,E.textContent=b.toString(),Z=E.offsetWidth>0?E.offsetWidth:Z,w=E.offsetHeight>0?E.offsetHeight:w;let ao=Fe.top+se.y,$n=Fe.left+se.x,Zt=ao+2,Je=$n+Fe.width-Z-2;(Fe.width<Z+4||Fe.height<w+4)&&(Zt=ao-w-2,Je=$n+Fe.width-Z,Je<se.x&&(Je=$n)),Zt=Math.max(0,Math.min(Zt,window.innerHeight-w)),Je=Math.max(0,Math.min(Je,window.innerWidth-Z)),E.style.top=`${Zt}px`,E.style.left=`${Je}px`,lt.appendChild(E);let Lt=((H,q)=>{let B=0;return(...Ee)=>{let le=performance.now();if(!(le-B<q))return B=le,H(...Ee)}})(()=>{let H=p.getClientRects(),q={x:0,y:0};if(N){let B=N.getBoundingClientRect();q.x=B.left,q.y=B.top}if(x.forEach((B,Ee)=>{if(Ee<H.length){let le=H[Ee],He=le.top+q.y,Oe=le.left+q.x;B.element.style.top=`${He}px`,B.element.style.left=`${Oe}px`,B.element.style.width=`${le.width}px`,B.element.style.height=`${le.height}px`,B.element.style.display=le.width===0||le.height===0?"none":"block"}else B.element.style.display="none"}),H.length<x.length)for(let B=H.length;B<x.length;B++)x[B].element.style.display="none";if(E&&H.length>0){let B=H[0],Ee=B.top+q.y,le=B.left+q.x,He=Ee+2,Oe=le+B.width-Z-2;(B.width<Z+4||B.height<w+4)&&(He=Ee-w-2,Oe=le+B.width-Z,Oe<q.x&&(Oe=le)),He=Math.max(0,Math.min(He,window.innerHeight-w)),Oe=Math.max(0,Math.min(Oe,window.innerWidth-Z)),E.style.top=`${He}px`,E.style.left=`${Oe}px`,E.style.display="block"}else E&&(E.style.display="none")},16);return window.addEventListener("scroll",Lt,!0),window.addEventListener("resize",Lt),O=()=>{window.removeEventListener("scroll",Lt,!0),window.removeEventListener("resize",Lt),x.forEach(H=>H.element.remove()),E&&E.remove()},z.appendChild(lt),b+1}finally{O&&(window._highlightCleanupFunctions=window._highlightCleanupFunctions||[]).push(O)}}function v(p){if(!p||p.nodeType!==Node.ELEMENT_NODE)return null;let b=m(p);if(!b)return null;let N=b.display;if(N==="inline"||N==="inline-block")return null;let x=b.overflowX,E=b.overflowY,Z=b.scrollbarWidth&&b.scrollbarWidth!=="auto"||b.scrollbarGutter&&b.scrollbarGutter!=="auto",w=x==="auto"||x==="scroll",O=E==="auto"||E==="scroll";if(!w&&!O&&!Z)return null;let z=p.scrollWidth-p.clientWidth,R=p.scrollHeight-p.clientHeight,he=4;if(z<he&&R<he||!O&&!Z&&z<he||!w&&!Z&&R<he)return null;let re=p.scrollTop,we=p.scrollLeft,se={top:re,right:p.scrollWidth-p.clientWidth-p.scrollLeft,bottom:p.scrollHeight-p.clientHeight-p.scrollTop,left:we};return d(p,{scrollable:!0,scrollData:se}),se}function $(p){try{if(a===-1){let w=p.parentElement;if(!w)return!1;try{return w.checkVisibility({checkOpacity:!0,checkVisibilityCSS:!0})}catch{let z=window.getComputedStyle(w);return z.display!=="none"&&z.visibility!=="hidden"&&z.opacity!=="0"}}let b=document.createRange();b.selectNodeContents(p);let N=b.getClientRects();if(!N||N.length===0)return!1;let x=!1,E=!1;for(let w of N)if(w.width>0&&w.height>0&&(x=!0,!(w.bottom<-a||w.top>window.innerHeight+a||w.right<-a||w.left>window.innerWidth+a))){E=!0;break}if(!x||!E)return!1;let Z=p.parentElement;if(!Z)return!1;try{return Z.checkVisibility({checkOpacity:!0,checkVisibilityCSS:!0})}catch{let O=window.getComputedStyle(Z);return O.display!=="none"&&O.visibility!=="hidden"&&O.opacity!=="0"}}catch(b){return console.warn("Error checking text node visibility:",b),!1}}function A(p){if(!p||!p.tagName)return!1;let b=new Set(["body","div","main","article","section","nav","header","footer"]),N=p.tagName.toLowerCase();return b.has(N)?!0:!new Set(["svg","script","style","link","meta","noscript","template"]).has(N)}function C(p){let b=m(p);return p.offsetWidth>0&&p.offsetHeight>0&&b?.visibility!=="hidden"&&b?.display!=="none"}function ue(p){if(!p||p.nodeType!==Node.ELEMENT_NODE||t.includes(p))return!1;if(n.includes(p))return!0;let b=p.tagName.toLowerCase(),N=m(p),x=new Set(["pointer","move","text","grab","grabbing","cell","copy","alias","all-scroll","col-resize","context-menu","crosshair","e-resize","ew-resize","help","n-resize","ne-resize","nesw-resize","ns-resize","nw-resize","nwse-resize","row-resize","s-resize","se-resize","sw-resize","vertical-text","w-resize","zoom-in","zoom-out"]),E=new Set(["not-allowed","no-drop","wait","progress","initial","inherit"]);function Z(re){return re.tagName.toLowerCase()==="html"?!1:!!(N?.cursor&&x.has(N.cursor))}if(Z(p))return!0;let w=new Set(["a","button","input","select","textarea","details","summary","label","option","optgroup","fieldset","legend"]),O=new Set(["disabled","readonly"]);if(w.has(b)){if(N?.cursor&&E.has(N.cursor))return!1;for(let re of O)if(p.hasAttribute(re)||p.getAttribute(re)==="true"||p.getAttribute(re)==="")return!1;return!(p.disabled||p.readOnly||p.inert)}let z=p.getAttribute("role"),R=p.getAttribute("aria-role");if(p.getAttribute("contenteditable")==="true"||p.isContentEditable||p.classList&&(p.classList.contains("button")||p.classList.contains("dropdown-toggle")||p.getAttribute("data-index")||p.getAttribute("data-toggle")==="dropdown"||p.getAttribute("aria-haspopup")==="true"))return!0;let he=new Set(["button","menu","menubar","menuitem","menuitemradio","menuitemcheckbox","radio","checkbox","tab","switch","slider","spinbutton","combobox","searchbox","textbox","listbox","option","scrollbar"]);if(w.has(b)||z&&he.has(z)||R&&he.has(R))return!0;try{if(typeof getEventListeners=="function"){let we=getEventListeners(p);for(let se of["click","mousedown","mouseup","dblclick"])if(we[se]&&we[se].length>0)return!0}let re=p?.ownerDocument?.defaultView?.getEventListenersForNode||window.getEventListenersForNode;if(typeof re=="function"){let we=re(p);for(let se of["click","mousedown","mouseup","keydown","keyup","submit","change","input","focus","blur"])for(let lt of we)if(lt.type===se)return!0}for(let we of["onclick","onmousedown","onmouseup","ondblclick"])if(p.hasAttribute(we)||typeof p[we]=="function")return!0}catch{}return!!v(p)}function ne(p){if(a===-1)return!0;let b=y(p);if(!b||b.length===0)return!1;let N=!1;for(let w of b)if(w.width>0&&w.height>0&&!(w.bottom<-a||w.top>window.innerHeight+a||w.right<-a||w.left>window.innerWidth+a)){N=!0;break}if(!N)return!1;if(p.ownerDocument!==window.document)return!0;let x=Array.from(b).find(w=>w.width>0&&w.height>0);if(!x)return!1;let E=p.getRootNode();if(E instanceof ShadowRoot){let w=x.left+x.width/2,O=x.top+x.height/2;try{let z=E.elementFromPoint(w,O);if(!z)return!1;let R=z;for(;R&&R!==E;){if(R===p)return!0;R=R.parentElement}return!1}catch{return!0}}let Z=5;return[{x:x.left+x.width/2,y:x.top+x.height/2},{x:x.left+Z,y:x.top+Z},{x:x.right-Z,y:x.bottom-Z}].some(({x:w,y:O})=>{try{let z=document.elementFromPoint(w,O);if(!z)return!1;let R=z;for(;R&&R!==document.documentElement;){if(R===p)return!0;R=R.parentElement}return!1}catch{return!0}})}function X(p,b){if(b===-1)return!0;let N=p.getClientRects();if(!N||N.length===0){let x=h(p);return!x||x.width===0||x.height===0?!1:!(x.bottom<-b||x.top>window.innerHeight+b||x.right<-b||x.left>window.innerWidth+b)}for(let x of N)if(!(x.width===0||x.height===0)&&!(x.bottom<-b||x.top>window.innerHeight+b||x.right<-b||x.left>window.innerWidth+b))return!0;return!1}let J=["aria-expanded","aria-checked","aria-selected","aria-pressed","aria-haspopup","aria-controls","aria-owns","aria-activedescendant","aria-valuenow","aria-valuetext","aria-valuemax","aria-valuemin","aria-autocomplete"];function Q(p){for(let b=0;b<J.length;b++)if(p.hasAttribute(J[b]))return!0;return!1}function De(p){if(!p||p.nodeType!==Node.ELEMENT_NODE)return!1;let b=p.tagName.toLowerCase();return new Set(["a","button","input","select","textarea","details","summary","label"]).has(b)?!0:p.hasAttribute("onclick")||p.hasAttribute("role")||p.hasAttribute("tabindex")||Q(p)||p.hasAttribute("data-action")||p.getAttribute("contenteditable")==="true"}let ye=new Set(["a","button","input","select","textarea","summary","details","label","option","li"]),at=new Set(["button","link","menuitem","menuitemradio","menuitemcheckbox","radio","checkbox","tab","switch","slider","spinbutton","combobox","searchbox","textbox","listbox","listitem","treeitem","row","option","scrollbar"]);function ct(p){if(!p||p.nodeType!==Node.ELEMENT_NODE||!C(p))return!1;let b=p.hasAttribute("role")||p.hasAttribute("tabindex")||p.hasAttribute("onclick")||typeof p.onclick=="function",N=/\b(btn|clickable|menu|item|entry|link)\b/i.test(p.className||""),x=!!p.closest('button,a,[role="button"],.menu,.dropdown,.list,.toolbar'),E=[...p.children].some(C),Z=p.parentElement&&p.parentElement.isSameNode(document.body);return(ue(p)||b||N)&&E&&x&&!Z}function ut(p){if(!p||p.nodeType!==Node.ELEMENT_NODE)return!1;let b=p.tagName.toLowerCase(),N=p.getAttribute("role");if(b==="iframe"||ye.has(b)||N&&at.has(N)||p.isContentEditable||p.getAttribute("contenteditable")==="true"||p.hasAttribute("data-testid")||p.hasAttribute("data-cy")||p.hasAttribute("data-test")||p.hasAttribute("onclick")||typeof p.onclick=="function"||Q(p))return!0;try{let x=p?.ownerDocument?.defaultView?.getEventListenersForNode||window.getEventListenersForNode;if(typeof x=="function"){let E=x(p);for(let Z of["click","mousedown","mouseup","keydown","keyup","submit","change","input","focus","blur"])for(let w of E)if(w.type===Z)return!0}if(["onmousedown","onmouseup","onkeydown","onkeyup","onsubmit","onchange","oninput","onfocus","onblur"].some(E=>p.hasAttribute(E)))return!0}catch{}return!!(ct(p)||l.get(p)?.scrollable)}function xe(p,b,N,x){if(!p.isInteractive)return!1;let E=!1;return x?ut(b)?E=!0:E=!1:E=!0,E&&(p.isInViewport=X(b,a),(p.isInViewport||a===-1)&&(p.highlightIndex=u++,i))?(s>=0?s===p.highlightIndex&&F(b,p.highlightIndex,N):F(b,p.highlightIndex,N),!0):!1}function ie(p,b=null,N=!1){if(!p||p.id===T||p.nodeType!==Node.ELEMENT_NODE&&p.nodeType!==Node.TEXT_NODE||!p||p.id===T||p.dataset?.browserUseIgnore==="true"||p.dataset?.pageAgentIgnore==="true"||p.getAttribute&&p.getAttribute("aria-hidden")==="true")return null;if(p===document.body){let w={tagName:"body",attributes:{},xpath:"/body",children:[]};for(let z of p.childNodes){let R=ie(z,b,!1);R&&w.children.push(R)}let O=`${k.current++}`;return _[O]=w,O}if(p.nodeType!==Node.ELEMENT_NODE&&p.nodeType!==Node.TEXT_NODE)return null;if(p.nodeType===Node.TEXT_NODE){let w=p.textContent?.trim();if(!w)return null;let O=p.parentElement;if(!O||O.tagName.toLowerCase()==="script")return null;let z=`${k.current++}`;return _[z]={type:"TEXT_NODE",text:w,isVisible:$(p)},z}if(p.nodeType===Node.ELEMENT_NODE&&!A(p))return null;if(a!==-1&&!p.shadowRoot){let w=h(p),O=m(p),z=O&&(O.position==="fixed"||O.position==="sticky"),R=p.offsetWidth>0||p.offsetHeight>0;if(!w||!z&&!R&&(w.bottom<-a||w.top>window.innerHeight+a||w.right<-a||w.left>window.innerWidth+a))return null}let x={tagName:p.tagName.toLowerCase(),attributes:{},children:[]};if(De(p)||p.tagName.toLowerCase()==="iframe"||p.tagName.toLowerCase()==="body"){let w=p.getAttributeNames?.()||[];for(let O of w){let z=p.getAttribute(O);x.attributes[O]=z}p.tagName.toLowerCase()==="input"&&(p.type==="checkbox"||p.type==="radio")&&(x.attributes.checked=p.checked?"true":"false")}let E=!1;if(p.nodeType===Node.ELEMENT_NODE&&(x.isVisible=C(p),x.isVisible)){x.isTopElement=ne(p);let w=p.getAttribute("role"),O=w==="menu"||w==="menubar"||w==="listbox";if((x.isTopElement||O)&&(x.isInteractive=ue(p),E=xe(x,p,b,N),x.ref=p,x.isInteractive&&Object.keys(x.attributes).length===0)){let z=p.getAttributeNames?.()||[];for(let R of z){let he=p.getAttribute(R);x.attributes[R]=he}}}if(p.tagName){let w=p.tagName.toLowerCase();if(w==="iframe")try{let O=p.contentDocument||p.contentWindow?.document;if(O)for(let z of O.childNodes){let R=ie(z,p,!1);R&&x.children.push(R)}}catch(O){console.warn("Unable to access iframe:",O)}else if(p.isContentEditable||p.getAttribute("contenteditable")==="true"||p.id==="tinymce"||p.classList.contains("mce-content-body")||w==="body"&&p.getAttribute("data-id")?.startsWith("mce_"))for(let O of p.childNodes){let z=ie(O,b,E);z&&x.children.push(z)}else{if(p.shadowRoot){x.shadowRoot=!0;for(let O of p.shadowRoot.childNodes){let z=ie(O,b,E);z&&x.children.push(z)}}for(let O of p.childNodes){let z=ie(O,b,E||N);z&&x.children.push(z)}}}if(x.tagName==="a"&&x.children.length===0&&!x.attributes.href){let w=h(p);if(!(w&&w.width>0&&w.height>0||p.offsetWidth>0||p.offsetHeight>0))return null}x.extra=l.get(p)||null;let Z=`${k.current++}`;return _[Z]=x,Z}let kn=ie(document.body);return f.clearCache(),{rootId:kn,map:_}},Jm=yf({cleanUpHighlights:()=>Ie,flatTreeToString:()=>Vc,getAllTextTillNextClickableElement:()=>Gc,getElementTextMap:()=>Hc,getFlatTree:()=>Wc,getSelectorMap:()=>Jc,resolveViewportExpansion:()=>so}),Lf=-1;function so(e){return e??Lf}var Mf=new Set(["nav","menu","header","footer","aside","dialog"]),Uc=new WeakMap;function Wc(e){let t=so(e.viewportExpansion),n=[];for(let s of e.interactiveBlacklist||[])typeof s=="function"?n.push(s()):n.push(s);let r=[];for(let s of e.interactiveWhitelist||[])typeof s=="function"?r.push(s()):r.push(s);let o=Zf({doHighlightElements:!0,debugMode:!0,focusHighlightIndex:-1,viewportExpansion:t,interactiveBlacklist:n,interactiveWhitelist:r,highlightOpacity:e.highlightOpacity??0,highlightLabelOpacity:e.highlightLabelOpacity??.1}),i=window.location.href;for(let s in o.map){let a=o.map[s];if(a.isInteractive&&a.ref){let c=a.ref;Uc.has(c)||(Uc.set(c,i),a.isNew=!0)}}return o}var Bc=new Map;function Df(e){let t=Bc.get(e);if(!t){let n=e.replace(/[.+^${}()|[\]\\]/g,"\\$&");t=new RegExp(`^${n.replace(/\*/g,".*")}$`),Bc.set(e,t)}return t}function Ff(e,t){let n={};for(let r of t)if(r.includes("*")){let o=Df(r);for(let i of Object.keys(e))o.test(i)&&e[i].trim()&&(n[i]=e[i].trim())}else{let o=e[r];o&&o.trim()&&(n[r]=o.trim())}return n}function Vc(e,t=[],n=!1){let r=["title","type","checked","name","role","value","placeholder","data-date-format","alt","aria-label","aria-expanded","data-state","aria-checked","id","for","target","aria-haspopup","aria-controls","aria-owns","contenteditable"],o=[...t,...r],i=(f,h)=>f.length>h?f.substring(0,h)+"...":f,s=f=>{let h=e.map[f];if(!h)return null;if(h.type==="TEXT_NODE"){let m=h;return{type:"text",text:m.text,isVisible:m.isVisible,parent:null,children:[]}}else{let m=h,y=[];if(m.children)for(let _ of m.children){let k=s(_);k&&(k.parent=null,y.push(k))}return{type:"element",tagName:m.tagName,attributes:m.attributes??{},isVisible:m.isVisible??!1,isInteractive:m.isInteractive??!1,isTopElement:m.isTopElement??!1,isNew:m.isNew??!1,highlightIndex:m.highlightIndex,parent:null,children:y,extra:m.extra??{}}}},a=(f,h=null)=>{f.parent=h;for(let m of f.children)a(m,f)},c=s(e.rootId);if(!c)return"";a(c);let u=f=>{let h=f.parent;for(;h;){if(h.type==="element"&&h.highlightIndex!==void 0)return!0;h=h.parent}return!1},l=(f,h,m)=>{let y=h,_="	".repeat(h);if(f.type==="element"){let k=n&&f.tagName&&Mf.has(f.tagName);if(f.highlightIndex!==void 0){y+=1;let v=Gc(f),$="";if(o.length>0&&f.attributes){let C=Ff(f.attributes,o),ue=Object.keys(C);if(ue.length>1){let ne=new Set,X={};for(let J of ue){let Q=C[J];Q.length>5&&(Q in X?ne.add(J):X[Q]=J)}for(let J of ne)delete C[J]}C.role===f.tagName&&delete C.role;for(let ne of["aria-label","placeholder","title"])C[ne]&&C[ne].toLowerCase().trim()===v.toLowerCase().trim()&&delete C[ne];Object.keys(C).length>0&&($=Object.entries(C).map(([ne,X])=>`${ne}=${i(X,20)}`).join(" "))}let A=`${_}${f.isNew?`*[${f.highlightIndex}]`:`[${f.highlightIndex}]`}<${f.tagName??""}`;if($&&(A+=` ${$}`),f.extra&&f.extra.scrollable){let C="";f.extra.scrollData?.left&&(C+=`left=${f.extra.scrollData.left}, `),f.extra.scrollData?.top&&(C+=`top=${f.extra.scrollData.top}, `),f.extra.scrollData?.right&&(C+=`right=${f.extra.scrollData.right}, `),f.extra.scrollData?.bottom&&(C+=`bottom=${f.extra.scrollData.bottom}`),A+=` data-scrollable="${C}"`}if(v){let C=v.trim();$||(A+=" "),A+=`>${C}`}else $||(A+=" ");A+=" />",m.push(A)}let T=k&&f.highlightIndex===void 0,F=T?m.length:-1;T&&(m.push(`${_}<${f.tagName}>`),y+=1);for(let v of f.children)l(v,y,m);T&&(m.length===F+1?m.pop():m.push(`${_}</${f.tagName}>`))}else if(f.type==="text"){if(u(f))return;f.parent&&f.parent.type==="element"&&f.parent.isVisible&&f.parent.isTopElement&&m.push(`${_}${f.text??""}`)}},d=[];return l(c,0,d),d.join(`
`)}var Gc=(e,t=-1)=>{let n=[],r=(o,i)=>{if(!(t!==-1&&i>t)&&!(o.type==="element"&&o!==e&&o.highlightIndex!==void 0)){if(o.type==="text"&&o.text)n.push(o.text);else if(o.type==="element")for(let s of o.children)r(s,i+1)}};return r(e,0),n.join(`
`).trim()};function Jc(e){let t=new Map,n=Object.keys(e.map);for(let r of n){let o=e.map[r];o.isInteractive&&typeof o.highlightIndex=="number"&&t.set(o.highlightIndex,o)}return t}function Hc(e){let t=e.split(`
`).map(r=>r.trim()).filter(r=>r.length>0),n=new Map;for(let r of t){let o=/^\[(\d+)\]<[^>]+>([^<]*)/.exec(r);if(o){let i=parseInt(o[1],10);n.set(i,r)}}return n}function Ie(){let e=window._highlightCleanupFunctions||[];for(let t of e)typeof t=="function"&&t();window._highlightCleanupFunctions=[]}window.addEventListener("popstate",()=>{Ie()});window.addEventListener("hashchange",()=>{Ie()});window.addEventListener("beforeunload",()=>{Ie()});var io=window.navigation;if(io&&typeof io.addEventListener=="function")io.addEventListener("navigate",()=>{Ie()});else{let e=window.location.href;setInterval(()=>{window.location.href!==e&&(e=window.location.href,Ie())},500)}function Uf(){let e=window.innerWidth,t=window.innerHeight,n=Math.max(document.documentElement.scrollWidth,document.body.scrollWidth||0),r=Math.max(document.documentElement.scrollHeight,document.body.scrollHeight||0),o=window.scrollX||window.pageXOffset||document.documentElement.scrollLeft||0,i=window.scrollY||window.pageYOffset||document.documentElement.scrollTop||0,s=Math.max(0,r-(window.innerHeight+i)),a=Math.max(0,n-(window.innerWidth+o));return{viewport_width:e,viewport_height:t,page_width:n,page_height:r,scroll_x:o,scroll_y:i,pixels_above:i,pixels_below:s,pages_above:t>0?i/t:0,pages_below:t>0?s/t:0,total_pages:t>0?r/t:0,current_page_position:i/Math.max(1,r-t),pixels_left:o,pixels_right:a}}function Bf(e){let t=document.querySelectorAll('[data-reactroot], [data-reactid], [data-react-checksum], #root, #app, [id^="root-"], [id^="app-"], #adex-wrapper, #adex-root');for(let n of t)n.setAttribute("data-page-agent-not-interactive","true")}var qc=class extends EventTarget{config;flatTree=null;selectorMap=new Map;elementTextMap=new Map;simplifiedHTML="<EMPTY>";lastTimeUpdate=0;isIndexed=!1;mask=null;maskReady=null;constructor(e={}){super(),this.config=e,Bf(this),e.enableMask&&this.initMask()}initMask(){this.maskReady===null&&(this.maskReady=(async()=>{let{SimulatorMask:e}=await Promise.resolve().then(()=>(Mc(),Lc));this.mask=new e})())}async getCurrentUrl(){return window.location.href}async getLastUpdateTime(){return this.lastTimeUpdate}async getBrowserState(){let e=window.location.href,t=document.title,n=Uf(),r=so(this.config.viewportExpansion);await this.updateTree();let o=this.simplifiedHTML;return{url:e,title:t,header:`${`Current Page: [${t}](${e})`}
${`Page info: ${n.viewport_width}x${n.viewport_height}px viewport, ${n.page_width}x${n.page_height}px total page size, ${n.pages_above.toFixed(1)} pages above, ${n.pages_below.toFixed(1)} pages below, ${n.total_pages.toFixed(1)} total pages, at ${(n.current_page_position*100).toFixed(0)}% of page`}

${r===-1?"Interactive elements from top layer of the current page (full page):":"Interactive elements from top layer of the current page inside the viewport:"}

${n.pixels_above>4&&r!==-1?`... ${n.pixels_above} pixels above (${n.pages_above.toFixed(1)} pages) - scroll to see more ...`:"[Start of page]"}`,content:o,footer:n.pixels_below>4&&r!==-1?`... ${n.pixels_below} pixels below (${n.pages_below.toFixed(1)} pages) - scroll to see more ...`:"[End of page]"}}async updateTree(){this.dispatchEvent(new Event("beforeUpdate")),this.lastTimeUpdate=Date.now(),this.mask&&(this.mask.wrapper.style.pointerEvents="none"),Ie();let e=[...this.config.interactiveBlacklist||[],...Array.from(document.querySelectorAll("[data-page-agent-not-interactive]"))];return this.flatTree=Wc({...this.config,interactiveBlacklist:e}),this.simplifiedHTML=Vc(this.flatTree,this.config.includeAttributes,this.config.keepSemanticTags),this.selectorMap.clear(),this.selectorMap=Jc(this.flatTree),this.elementTextMap.clear(),this.elementTextMap=Hc(this.simplifiedHTML),this.isIndexed=!0,this.mask&&(this.mask.wrapper.style.pointerEvents="auto"),this.dispatchEvent(new Event("afterUpdate")),this.simplifiedHTML}async cleanUpHighlights(){console.log("[PageController] cleanUpHighlights"),Ie()}assertIndexed(){if(!this.isIndexed)throw new Error("DOM tree not indexed yet. Can not perform actions on elements.")}async clickElement(e){try{this.assertIndexed();let t=Rt(this.selectorMap,e),n=this.elementTextMap.get(e);return await jc(t),$f(t)&&t.target==="_blank"?{success:!0,message:`\u2705 Clicked element (${n??e}). \u26A0\uFE0F Link opened in a new tab.`}:{success:!0,message:`\u2705 Clicked element (${n??e}).`}}catch(t){return{success:!1,message:`\u274C Failed to click element: ${t}`}}}async inputText(e,t){try{this.assertIndexed();let n=Rt(this.selectorMap,e),r=this.elementTextMap.get(e);return await Of(n,t),{success:!0,message:`\u2705 Input text (${t}) into element (${r??e}).`}}catch(n){return{success:!1,message:`\u274C Failed to input text: ${n}`}}}async selectOption(e,t){try{this.assertIndexed();let n=Rt(this.selectorMap,e),r=this.elementTextMap.get(e);return await Cf(n,t),{success:!0,message:`\u2705 Selected option (${t}) in element (${r??e}).`}}catch(n){return{success:!1,message:`\u274C Failed to select option: ${n}`}}}async scroll(e){try{let{down:t,numPages:n,pixels:r,index:o}=e;return this.assertIndexed(),{success:!0,message:await Nf((r??n*window.innerHeight)*(t?1:-1),o!==void 0?Rt(this.selectorMap,o):null)}}catch(t){return{success:!1,message:`\u274C Failed to scroll: ${t}`}}}async scrollHorizontally(e){try{let{right:t,pixels:n,index:r}=e;return this.assertIndexed(),{success:!0,message:await Rf(n*(t?1:-1),r!==void 0?Rt(this.selectorMap,r):null)}}catch(t){return{success:!1,message:`\u274C Failed to scroll horizontally: ${t}`}}}async executeJavascript(script,signal){try{let asyncFunction=eval(`(async (signal) => { ${script} })`),result=await asyncFunction(signal);return{success:!0,message:`\u2705 Executed JavaScript. Result: ${result}`}}catch(e){return{success:!1,message:`\u274C Error executing JavaScript: ${e}`}}}async showMask(){await this.maskReady,this.mask?.show()}async hideMask(){await this.maskReady,this.mask?.hide()}dispose(){Ie(),this.flatTree=null,this.selectorMap.clear(),this.elementTextMap.clear(),this.simplifiedHTML="<EMPTY>",this.isIndexed=!1,this.mask?.dispose(),this.mask=null}};(function(){try{if(typeof document<"u"){var e=document.createElement("style");e.appendChild(document.createTextNode(`._wrapper_1tu05_1 {
	position: fixed;
	bottom: 100px;
	left: 50%;
	transform: translateX(-50%) translateY(20px);
	opacity: 0;
	z-index: 2147483642; /* \u6BD4 SimulatorMask \u9AD8\u4E00\u5C42 */
	box-sizing: border-box;

	overflow: visible;

	* {
		box-sizing: border-box;
	}

	--width: 360px;
	--height: 40px;
	--border-radius: 12px;

	--side-space: 12px; /* \u63A7\u5236\u680F\u4E24\u4FA7\u7684\u95F4\u8DDD */
	--history-width: calc(var(--width) - var(--side-space) * 2);

	--color-1: rgb(57, 182, 255);
	--color-2: rgb(189, 69, 251);
	--color-3: rgb(255, 87, 51);
	--color-4: rgb(255, 214, 0);

	width: var(--width);
	height: var(--height);

	transition: all 0.3s ease-in-out;

	/* \u54CD\u5E94\u5F0F\u8BBE\u8BA1 */
	@media (max-width: 480px) {
		width: calc(100vw - 40px);
		--width: calc(100vw - 40px);
	}

	._background_1tu05_39 {
		position: absolute;
		inset: -2px -8px;
		border-radius: calc(var(--border-radius) + 4px);
		filter: blur(16px);
		overflow: hidden;
		/* mix-blend-mode: lighten; */
		/* display: none; */

		&::before {
			content: '';
			z-index: -1;
			pointer-events: none;
			position: absolute;
			width: 100%;
			height: 100%;
			/* left: -100%; */
			left: 0;
			top: 0;

			background-image: linear-gradient(
				to bottom left,
				var(--color-1),
				var(--color-2),
				var(--color-1)
			);
			animation: _mask-running_1tu05_1 2s linear infinite;
		}
		&::after {
			content: '';
			z-index: -1;
			pointer-events: none;
			position: absolute;
			width: 100%;
			height: 100%;
			left: 0;
			top: 0;

			background-image: linear-gradient(
				to bottom left,
				var(--color-2),
				var(--color-1),
				var(--color-2)
			);
			animation: _mask-running_1tu05_1 2s linear infinite;
			animation-delay: 1s;
		}
	}
}

@keyframes _mask-running_1tu05_1 {
	from {
		transform: translateX(-100%);
	}
	to {
		transform: translateX(100%);
	}
}

/* \u63A7\u5236\u680F */
._header_1tu05_99 {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 8px 12px;
	user-select: none;

	position: absolute;
	inset: 0;

	cursor: pointer;
	flex-shrink: 0; /* \u9632\u6B62 header \u88AB\u538B\u7F29 */

	background: rgba(0, 0, 0, 0.5);
	backdrop-filter: blur(10px);
	border-radius: var(--border-radius);
	background-clip: padding-box;

	box-shadow:
		0 0 0px 2px rgba(255, 255, 255, 0.4),
		0 0 5px 1px rgba(255, 255, 255, 0.3);

	._statusSection_1tu05_121 {
		display: flex;
		align-items: center;
		gap: 8px;
		flex: 1;
		min-height: 24px; /* \u786E\u4FDD\u5782\u76F4\u5C45\u4E2D */

		._indicator_1tu05_128 {
			width: 6px;
			height: 6px;
			border-radius: 50%;
			background: rgba(255, 255, 255, 0.5);
			flex-shrink: 0;
			animation: none; /* \u9ED8\u8BA4\u65E0\u52A8\u753B */

			/* \u8FD0\u884C\u72B6\u6001 - \u6709\u52A8\u753B */
			&._thinking_1tu05_137 {
				background: rgb(57, 182, 255);
				animation: _pulse_1tu05_1 0.8s ease-in-out infinite;
			}

			&._tool_executing_1tu05_142 {
				background: rgb(189, 69, 251);
				animation: _pulse_1tu05_1 0.6s ease-in-out infinite;
			}

			&._retry_1tu05_147 {
				background: rgb(255, 214, 0);
				animation: _retryPulse_1tu05_1 1s ease-in-out infinite;
			}

			/* \u9759\u6B62\u72B6\u6001 - \u65E0\u52A8\u753B */
			&._completed_1tu05_153,
			&._input_1tu05_154,
			&._output_1tu05_155 {
				background: rgb(34, 197, 94);
				animation: none;
			}

			&._error_1tu05_160 {
				background: rgb(239, 68, 68);
				animation: none;
			}
		}

		._statusText_1tu05_166 {
			color: white;
			font-size: 12px;
			line-height: 1;
			font-weight: 500;
			transition: all 0.3s ease-in-out;
			position: relative;
			overflow: hidden;
			display: flex;
			align-items: center;
			min-height: 24px; /* \u786E\u4FDD\u5782\u76F4\u5C45\u4E2D */

			&._fadeOut_1tu05_178 {
				animation: _statusTextFadeOut_1tu05_1 0.3s ease forwards;
			}

			&._fadeIn_1tu05_182 {
				animation: _statusTextFadeIn_1tu05_1 0.3s ease forwards;
			}
		}
	}

	._controls_1tu05_188 {
		display: flex;
		align-items: center;
		gap: 4px;

		._controlButton_1tu05_193 {
			width: 24px;
			height: 24px;
			border: none;
			border-radius: 4px;
			background: rgba(255, 255, 255, 0.1);
			color: white;
			cursor: pointer;
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: 12px;
			line-height: 1;

			&:hover {
				background: rgba(255, 255, 255, 0.2);
			}
		}

		._stopButton_1tu05_212 {
			background: rgba(239, 68, 68, 0.2);
			color: rgb(255, 41, 41);
			font-weight: 600;

			&:hover {
				background: rgba(239, 68, 68, 0.3);
			}
		}
	}
}

@keyframes _statusTextFadeIn_1tu05_1 {
	0% {
		opacity: 0;
		transform: translateY(5px);
	}
	100% {
		opacity: 1;
		transform: translateY(0);
	}
}

@keyframes _statusTextFadeOut_1tu05_1 {
	0% {
		opacity: 1;
		transform: translateY(0);
	}
	100% {
		opacity: 0;
		transform: translateY(-5px);
	}
}

._historySectionWrapper_1tu05_246 {
	position: absolute;
	width: var(--history-width);
	bottom: var(--height);
	left: var(--side-space);
	z-index: -2;

	padding-top: 0px;
	visibility: collapse;
	overflow: hidden;

	transition: all 0.2s;

	background: rgba(2, 0, 20, 0.5);
	/* background: rgba(186, 186, 186, 0.2); */
	backdrop-filter: blur(10px);

	text-shadow: 0 0 1px rgba(0, 0, 0, 0.2);

	border-top-left-radius: calc(var(--border-radius) + 4px);
	border-top-right-radius: calc(var(--border-radius) + 4px);

	/* border: 2px solid rgba(255, 255, 255, 0.8); */
	border: 2px solid rgba(255, 255, 255, 0.4);
	box-shadow: 0 4px 16px rgba(0, 0, 0, 0.6);

	/* @media (prefers-color-scheme: dark) {
		box-shadow:
			0 8px 32px 0 rgba(0, 0, 0, 0.85),
			0 2px 12px 0 rgba(57, 182, 255, 0.1);
	} */

	._expanded_1tu05_278 & {
		padding-top: 8px;
		visibility: visible;
	}

	._historySection_1tu05_246 {
		position: relative;
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: none;
		max-height: 0;
		padding-inline: 8px;

		transition: max-height 0.2s;

		._expanded_1tu05_278 & {
			max-height: min(500px, calc(100vh - 200px - var(--height)));
		}

		._historyItem_1tu05_297 {
			/* backdrop-filter: blur(10px); */
			padding: 8px 10px;
			margin-bottom: 6px;
			background: linear-gradient(135deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.03));
			border-radius: 8px;
			border-left: 2px solid rgba(57, 182, 255, 0.5);
			font-size: 12px;
			color: white;
			/* color: black; */
			line-height: 1.3;
			position: relative;
			overflow: hidden;

			/* \u5FAE\u5999\u7684\u5185\u9634\u5F71 */
			box-shadow:
				inset 0 1px 0 rgba(255, 255, 255, 0.1),
				0 1px 3px rgba(0, 0, 0, 0.1);

			&::before {
				content: '';
				position: absolute;
				top: 0;
				left: 0;
				right: 0;
				height: 1px;
				background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
			}

			&:hover {
				background: linear-gradient(135deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.06));
				/* transform: translateY(-1px); */
				box-shadow:
					inset 0 1px 0 rgba(255, 255, 255, 0.15),
					0 2px 4px rgba(0, 0, 0, 0.15);
			}

			&:last-child {
				margin-bottom: 10px;
			}

			&._completed_1tu05_153,
			&._input_1tu05_154,
			&._output_1tu05_155 {
				border-left-color: rgb(34, 197, 94);
				background: linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(34, 197, 94, 0.05));
			}

			&._error_1tu05_160 {
				border-left-color: rgb(239, 68, 68);
				background: linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(239, 68, 68, 0.05));
			}

			&._retry_1tu05_147 {
				border-left-color: rgb(255, 214, 0);
				background: linear-gradient(135deg, rgba(255, 214, 0, 0.1), rgba(255, 214, 0, 0.05));
			}

			&._observation_1tu05_355 {
				border-left-color: rgb(147, 51, 234);
				background: linear-gradient(135deg, rgba(147, 51, 234, 0.1), rgba(147, 51, 234, 0.05));
			}

			&._question_1tu05_360 {
				border-left-color: rgb(255, 159, 67);
				background: linear-gradient(135deg, rgba(255, 159, 67, 0.15), rgba(255, 159, 67, 0.08));
			}

			/* \u7A81\u51FA\u663E\u793A done \u6210\u529F\u7ED3\u679C */
			&._doneSuccess_1tu05_366 {
				background: linear-gradient(
					135deg,
					rgba(34, 197, 94, 0.25),
					rgba(34, 197, 94, 0.15),
					rgba(34, 197, 94, 0.08)
				);
				border: none;
				border-left: 4px solid rgb(34, 197, 94);
				box-shadow:
					0 4px 12px rgba(34, 197, 94, 0.3),
					inset 0 1px 0 rgba(255, 255, 255, 0.2),
					0 0 20px rgba(34, 197, 94, 0.1);
				font-weight: 600;
				color: rgb(220, 252, 231);
				padding: 10px 12px;
				margin-bottom: 8px;
				border-radius: 8px;
				position: relative;
				overflow: hidden;

				&::before {
					background: linear-gradient(90deg, transparent, rgba(34, 197, 94, 0.4), transparent);
				}

				&::after {
					content: '';
					position: absolute;
					top: 0;
					left: -100%;
					width: 100%;
					height: 100%;
					background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
					animation: _shimmer_1tu05_1 2s ease-in-out infinite;
				}

				._historyContent_1tu05_402 {
					._statusIcon_1tu05_403 {
						font-size: 16px;
						animation: _celebrate_1tu05_1 0.8s ease-in-out;
						filter: drop-shadow(0 2px 4px rgba(34, 197, 94, 0.5));
					}
				}
			}

			/* \u7A81\u51FA\u663E\u793A done \u5931\u8D25\u7ED3\u679C */
			&._doneError_1tu05_412 {
				background: linear-gradient(
					135deg,
					rgba(239, 68, 68, 0.25),
					rgba(239, 68, 68, 0.15),
					rgba(239, 68, 68, 0.08)
				);
				border: none;
				border-left: 4px solid rgb(239, 68, 68);
				box-shadow:
					0 4px 12px rgba(239, 68, 68, 0.3),
					inset 0 1px 0 rgba(255, 255, 255, 0.2),
					0 0 20px rgba(239, 68, 68, 0.1);
				font-weight: 600;
				color: rgb(254, 226, 226);
				padding: 10px 12px;
				margin-bottom: 8px;
				border-radius: 8px;
				position: relative;
				overflow: hidden;

				&::before {
					background: linear-gradient(90deg, transparent, rgba(239, 68, 68, 0.4), transparent);
				}

				._historyContent_1tu05_402 {
					._statusIcon_1tu05_403 {
						font-size: 16px;
						filter: drop-shadow(0 2px 4px rgba(239, 68, 68, 0.5));
					}
				}
			}

			._historyContent_1tu05_402 {
				display: flex;
				align-items: flex-start;
				gap: 8px;

				word-break: break-all;
				white-space: pre-wrap;

				/* overflow-x: auto; */

				._statusIcon_1tu05_403 {
					font-size: 12px;
					flex-shrink: 0;
					line-height: 1;
					transition: all 0.3s ease;
				}

				._reflectionLines_1tu05_462 {
					display: flex;
					flex-direction: column;
					gap: 4px;
				}
			}

			._historyMeta_1tu05_469 {
				font-size: 10px;
				color: rgba(255, 255, 255, 0.6);
				/* color: rgb(61, 61, 61); */
				margin-top: 8px;
				line-height: 1;
			}
		}
	}
}

/* \u52A8\u753B\u5173\u952E\u5E27 - \u66F4\u5FEB\u7684\u95EA\u70C1 */
@keyframes _pulse_1tu05_1 {
	0%,
	100% {
		opacity: 1;
		transform: scale(1);
	}
	50% {
		opacity: 0.4;
		transform: scale(1.3);
	}
}

/* \u91CD\u8BD5\u52A8\u753B - \u65CB\u8F6C\u8109\u51B2 */
@keyframes _retryPulse_1tu05_1 {
	0%,
	100% {
		opacity: 1;
		transform: scale(1) rotate(0deg);
	}
	25% {
		opacity: 0.6;
		transform: scale(1.2) rotate(90deg);
	}
	50% {
		opacity: 0.8;
		transform: scale(1.1) rotate(180deg);
	}
	75% {
		opacity: 0.6;
		transform: scale(1.2) rotate(270deg);
	}
}

/* \u5E86\u795D\u52A8\u753B */
@keyframes _celebrate_1tu05_1 {
	0%,
	100% {
		transform: scale(1);
	}
	25% {
		transform: scale(1.2) rotate(-5deg);
	}
	75% {
		transform: scale(1.2) rotate(5deg);
	}
}

/* done \u5361\u7247\u7684\u5149\u6CFD\u6548\u679C */
@keyframes _shimmer_1tu05_1 {
	0% {
		left: -100%;
	}
	100% {
		left: 100%;
	}
}

/* \u8F93\u5165\u533A\u57DF\u6837\u5F0F */
._inputSectionWrapper_1tu05_539 {
	position: absolute;
	width: var(--history-width);
	top: var(--height);
	left: var(--side-space);
	z-index: -1;

	visibility: visible;
	overflow: hidden;

	height: 48px;

	transition: all 0.2s;

	background: rgba(186, 186, 186, 0.2);
	backdrop-filter: blur(10px);

	border-bottom-left-radius: calc(var(--border-radius) + 4px);
	border-bottom-right-radius: calc(var(--border-radius) + 4px);

	border: 2px solid rgba(255, 255, 255, 0.3);
	box-shadow: 0 1px 16px rgba(0, 0, 0, 0.4);

	&._hidden_1tu05_562 {
		visibility: collapse;
		height: 0;
	}

	._inputSection_1tu05_539 {
		display: flex;
		align-items: center;
		gap: 4px;
		padding: 8px 8px;

		._taskInput_1tu05_573 {
			flex: 1;
			background: rgba(255, 255, 255, 0.4);
			border: 1px solid rgba(255, 255, 255, 0.3);
			border-radius: 10px;
			padding-inline: 10px;
			color: rgb(20, 20, 20);
			font-size: 12px;
			height: 28px;
			line-height: 1;
			outline: none;
			transition: all 0.2s ease;

			/* text-shadow: 0 0 2px rgba(255, 255, 255, 0.8); */

			/* border-color: rgba(57, 182, 255, 0.3); */

			&::placeholder {
				color: rgb(53, 53, 53);
			}

			&:focus {
				background: rgba(255, 255, 255, 0.8);
				border-color: rgba(57, 182, 255, 0.6);
				box-shadow: 0 0 0 2px rgba(57, 182, 255, 0.2);
			}
		}
	}
}`)),document.head.appendChild(e)}}catch(t){console.error("vite-plugin-css-injected-by-js",t)}})();var Kc={"en-US":{ui:{panel:{ready:"Ready",thinking:"Thinking...",taskInput:"Enter new task, describe steps in detail, press Enter to submit",userAnswerPrompt:"Please answer the question above, press Enter to submit",taskTerminated:"Task terminated",taskCompleted:"Task completed",userAnswer:"User answer: {{input}}",question:"Question: {{question}}",waitingPlaceholder:"Waiting for task to start...",stop:"Stop",close:"Close",expand:"Expand history",collapse:"Collapse history",step:"Step {{number}}"},tools:{clicking:"Clicking element [{{index}}]...",inputting:"Inputting text to element [{{index}}]...",selecting:'Selecting option "{{text}}"...',scrolling:"Scrolling page...",waiting:"Waiting {{seconds}} seconds...",askingUser:"Asking user...",done:"Task done",clicked:"\u{1F5B1}\uFE0F Clicked element [{{index}}]",inputted:'\u2328\uFE0F Inputted text "{{text}}"',selected:'\u2611\uFE0F Selected option "{{text}}"',scrolled:"\u{1F6DE} Page scrolled",waited:"\u231B\uFE0F Wait completed",executing:"Executing {{toolName}}...",resultSuccess:"success",resultFailure:"failed",resultError:"error"},errors:{elementNotFound:"No interactive element found at index {{index}}",taskRequired:"Task description is required",executionFailed:"Task execution failed",notInputElement:"Element is not an input or textarea",notSelectElement:"Element is not a select element",optionNotFound:'Option "{{text}}" not found'}}},"zh-CN":{ui:{panel:{ready:"\u51C6\u5907\u5C31\u7EEA",thinking:"\u6B63\u5728\u601D\u8003...",taskInput:"\u8F93\u5165\u65B0\u4EFB\u52A1\uFF0C\u8BE6\u7EC6\u63CF\u8FF0\u6B65\u9AA4\uFF0C\u56DE\u8F66\u63D0\u4EA4",userAnswerPrompt:"\u8BF7\u56DE\u7B54\u4E0A\u9762\u95EE\u9898\uFF0C\u56DE\u8F66\u63D0\u4EA4",taskTerminated:"\u4EFB\u52A1\u5DF2\u7EC8\u6B62",taskCompleted:"\u4EFB\u52A1\u7ED3\u675F",userAnswer:"\u7528\u6237\u56DE\u7B54: {{input}}",question:"\u8BE2\u95EE: {{question}}",waitingPlaceholder:"\u7B49\u5F85\u4EFB\u52A1\u5F00\u59CB...",stop:"\u7EC8\u6B62",close:"\u5173\u95ED",expand:"\u5C55\u5F00\u5386\u53F2",collapse:"\u6536\u8D77\u5386\u53F2",step:"\u6B65\u9AA4 {{number}}"},tools:{clicking:"\u6B63\u5728\u70B9\u51FB\u5143\u7D20 [{{index}}]...",inputting:"\u6B63\u5728\u8F93\u5165\u6587\u672C\u5230\u5143\u7D20 [{{index}}]...",selecting:'\u6B63\u5728\u9009\u62E9\u9009\u9879 "{{text}}"...',scrolling:"\u6B63\u5728\u6EDA\u52A8\u9875\u9762...",waiting:"\u7B49\u5F85 {{seconds}} \u79D2...",askingUser:"\u6B63\u5728\u8BE2\u95EE\u7528\u6237...",done:"\u7ED3\u675F\u4EFB\u52A1",clicked:"\u{1F5B1}\uFE0F \u5DF2\u70B9\u51FB\u5143\u7D20 [{{index}}]",inputted:'\u2328\uFE0F \u5DF2\u8F93\u5165\u6587\u672C "{{text}}"',selected:'\u2611\uFE0F \u5DF2\u9009\u62E9\u9009\u9879 "{{text}}"',scrolled:"\u{1F6DE} \u9875\u9762\u6EDA\u52A8\u5B8C\u6210",waited:"\u231B\uFE0F \u7B49\u5F85\u5B8C\u6210",executing:"\u6B63\u5728\u6267\u884C {{toolName}}...",resultSuccess:"\u6210\u529F",resultFailure:"\u5931\u8D25",resultError:"\u9519\u8BEF"},errors:{elementNotFound:"\u672A\u627E\u5230\u7D22\u5F15\u4E3A {{index}} \u7684\u4EA4\u4E92\u5143\u7D20",taskRequired:"\u4EFB\u52A1\u63CF\u8FF0\u4E0D\u80FD\u4E3A\u7A7A",executionFailed:"\u4EFB\u52A1\u6267\u884C\u5931\u8D25",notInputElement:"\u5143\u7D20\u4E0D\u662F\u8F93\u5165\u6846\u6216\u6587\u672C\u57DF",notSelectElement:"\u5143\u7D20\u4E0D\u662F\u9009\u62E9\u6846",optionNotFound:'\u672A\u627E\u5230\u9009\u9879 "{{text}}"'}}}},jf=class{language;translations;constructor(e="en-US"){this.language=e in Kc?e:"en-US",this.translations=Kc[this.language]}t(e,t){let n=this.getNestedValue(this.translations,e);return n?t?this.interpolate(n,t):n:(console.warn(`Translation key "${e}" not found for language "${this.language}"`),e)}getNestedValue(e,t){return t.split(".").reduce((n,r)=>n?.[r],e)}interpolate(e,t){return e.replace(/\{\{(\w+)\}\}/g,(n,r)=>t[r]!=null?t[r].toString():n)}getLanguage(){return this.language}};function Yc(e,t){return e.length>t?e.substring(0,t)+"...":e}function Xc(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;")}var P={wrapper:"_wrapper_1tu05_1","mask-running":"_mask-running_1tu05_1",background:"_background_1tu05_39",header:"_header_1tu05_99",pulse:"_pulse_1tu05_1",retryPulse:"_retryPulse_1tu05_1",statusTextFadeOut:"_statusTextFadeOut_1tu05_1",statusTextFadeIn:"_statusTextFadeIn_1tu05_1",statusSection:"_statusSection_1tu05_121",indicator:"_indicator_1tu05_128",thinking:"_thinking_1tu05_137",tool_executing:"_tool_executing_1tu05_142",retry:"_retry_1tu05_147",completed:"_completed_1tu05_153",input:"_input_1tu05_154",output:"_output_1tu05_155",error:"_error_1tu05_160",statusText:"_statusText_1tu05_166",fadeOut:"_fadeOut_1tu05_178",fadeIn:"_fadeIn_1tu05_182",controls:"_controls_1tu05_188",controlButton:"_controlButton_1tu05_193",stopButton:"_stopButton_1tu05_212",historySectionWrapper:"_historySectionWrapper_1tu05_246",shimmer:"_shimmer_1tu05_1",celebrate:"_celebrate_1tu05_1",expanded:"_expanded_1tu05_278",historySection:"_historySection_1tu05_246",historyItem:"_historyItem_1tu05_297",observation:"_observation_1tu05_355",question:"_question_1tu05_360",doneSuccess:"_doneSuccess_1tu05_366",historyContent:"_historyContent_1tu05_402",statusIcon:"_statusIcon_1tu05_403",doneError:"_doneError_1tu05_412",reflectionLines:"_reflectionLines_1tu05_462",historyMeta:"_historyMeta_1tu05_469",inputSectionWrapper:"_inputSectionWrapper_1tu05_539",hidden:"_hidden_1tu05_562",inputSection:"_inputSection_1tu05_539",taskInput:"_taskInput_1tu05_573"};function be({icon:e,content:t,meta:n,type:r}){let o=r?P[r]:"",i=Array.isArray(t)?`<div class="${P.reflectionLines}">${t.map(s=>`<span>${Xc(s)}</span>`).join("")}</div>`:`<span>${Xc(t)}</span>`;return`
		<div class="${P.historyItem} ${o}">
			<div class="${P.historyContent}">
				<span class="${P.statusIcon}">${e}</span>
				${i}
			</div>
			${n?`<div class="${P.historyMeta}">${n}</div>`:""}
		</div>
	`}function Wf(e){let t=[];return e.evaluation_previous_goal&&t.push(`\u{1F50D} ${e.evaluation_previous_goal}`),e.memory&&t.push(`\u{1F4BE} ${e.memory}`),e.next_goal&&t.push(`\u{1F3AF} ${e.next_goal}`),t}var Qc=class{#n;#o;#t;#i;#c;#a;#s;#l;#e;#p;#d=!1;#r;#h=null;#f=!1;#m=null;#u=null;#y=!1;#w=()=>this.#I();#v=()=>this.#O();#k=e=>this.#C(e.detail);#$=()=>this.dispose();get wrapper(){return this.#n}constructor(e,t={}){this.#e=e,this.#p=t,this.#r=new jf(t.language??"en-US"),this.#e.onAskUser=(n,r)=>this.#N(n,r?.signal),this.#n=this.#D(),this.#o=this.#n.querySelector(`.${P.indicator}`),this.#t=this.#n.querySelector(`.${P.statusText}`),this.#i=this.#n.querySelector(`.${P.historySection}`),this.#c=this.#n.querySelector(`.${P.expandButton}`),this.#a=this.#n.querySelector(`.${P.stopButton}`),this.#s=this.#n.querySelector(`.${P.inputSectionWrapper}`),this.#l=this.#n.querySelector(`.${P.taskInput}`),this.#e.addEventListener("statuschange",this.#w),this.#e.addEventListener("historychange",this.#v),this.#e.addEventListener("activity",this.#k),this.#e.addEventListener("dispose",this.#$),this.#F(),this.#U(),this.#_(),this.hide()}#I(){let e=this.#e.status,t=e==="completed"&&this.#e.lastResult?.success===!1;this.#g(t?"error":e),e==="running"?(this.#a.textContent="\u25A0",this.#a.title=this.#r.t("ui.panel.stop")):(this.#a.textContent="X",this.#a.title=this.#r.t("ui.panel.close")),e==="running"&&(this.show(),this.#S()),(e==="completed"||e==="error"||e==="stopped")&&(this.#d||this.#b(),this.#M()&&this.#_())}#O(){this.#A()}#C(e){switch(e.type){case"thinking":this.#u=this.#r.t("ui.panel.thinking"),this.#g("thinking");break;case"executing":this.#u=this.#E(e.tool,e.input),this.#g("executing");break;case"executed":this.#u=Yc(e.output,50);break;case"retrying":this.#u=`Retrying (${e.attempt}/${e.maxAttempts})`,this.#g("retrying");break;case"error":this.#u=Yc(e.message,50),this.#g("error")}}#N(e,t){return new Promise((n,r)=>{this.#f=!0,this.#h=n,this.#d||this.#b();let o=document.createElement("div");o.innerHTML=be({icon:"\u2753",content:`Question: ${e}`,type:"question"});let i=o.firstElementChild;i.setAttribute("data-temp-card","true"),this.#i.appendChild(i),this.#P(),this.#_(this.#r.t("ui.panel.userAnswerPrompt")),t?.addEventListener("abort",()=>{this.#z(),this.#f=!1,this.#h=null,r(t.reason)},{once:!0})})}#z(){Array.from(this.#i.children).forEach(e=>{e.getAttribute("data-temp-card")==="true"&&e.remove()})}show(){this.wrapper.style.display="block",this.wrapper.getBoundingClientRect(),this.wrapper.style.opacity="1",this.wrapper.style.transform="translateX(-50%) translateY(0)"}hide(){this.wrapper.style.opacity="0",this.wrapper.style.transform="translateX(-50%) translateY(20px)",this.wrapper.style.display="none"}reset(){this.#t.textContent=this.#r.t("ui.panel.ready"),this.#g("thinking"),this.#A(),this.#x(),this.#f=!1,this.#h=null,this.#_()}expand(){this.#b()}collapse(){this.#x()}dispose(){this.#e.removeEventListener("statuschange",this.#w),this.#e.removeEventListener("historychange",this.#v),this.#e.removeEventListener("activity",this.#k),this.#e.removeEventListener("dispose",this.#$),this.#f=!1,this.#B(),this.wrapper.remove()}#E(e,t){let n=t;switch(e){case"click_element_by_index":return this.#r.t("ui.tools.clicking",{index:n.index});case"input_text":return this.#r.t("ui.tools.inputting",{index:n.index});case"select_dropdown_option":return this.#r.t("ui.tools.selecting",{text:n.text});case"scroll":return this.#r.t("ui.tools.scrolling");case"wait":return this.#r.t("ui.tools.waiting",{seconds:n.seconds});case"ask_user":return this.#r.t("ui.tools.askingUser");case"done":return this.#r.t("ui.tools.done");default:return this.#r.t("ui.tools.executing",{toolName:e})}}#R(){this.#e.status==="running"?this.#e.stop():this.#e.dispose()}#Z(){let e=this.#l.value.trim();e&&(this.#S(),this.#f?this.#L(e):this.#e.execute(e))}#L(e){this.#z(),this.#f=!1,this.#h&&(this.#h(e),this.#h=null)}#_(e){this.#l.value="",this.#l.placeholder=e||this.#r.t("ui.panel.taskInput"),this.#s.classList.remove(P.hidden),setTimeout(()=>{this.#l.focus()},100)}#S(){this.#s.classList.add(P.hidden)}#M(){if(this.#f||this.#e.history.length===0)return!0;let e=this.#e.status;return e==="completed"||e==="error"||e==="stopped"?this.#p.promptForNextTask??!0:!1}#D(){let t=document.createElement("div");return t.id="page-agent-runtime_agent-panel",t.className=P.wrapper,t.setAttribute("data-browser-use-ignore","true"),t.setAttribute("data-page-agent-ignore","true"),t.innerHTML=`
			<div class="${P.background}"></div>
			<div class="${P.historySectionWrapper}">
				<div class="${P.historySection}">
					<div class="${P.historyItem}">
						<div class="${P.historyContent}">
							<span class="${P.statusIcon}">\u{1F9E0}</span>
							<span>${this.#r.t("ui.panel.waitingPlaceholder")}</span>
						</div>
					</div>
				</div>
			</div>
			<div class="${P.header}">
				<div class="${P.statusSection}">
					<div class="${P.indicator} ${P.thinking}"></div>
					<div class="${P.statusText}">${this.#r.t("ui.panel.ready")}</div>
				</div>
				<div class="${P.controls}">
					<button class="${P.controlButton} ${P.expandButton}" title="${this.#r.t("ui.panel.expand")}">
						\u25BC
					</button>
					<button class="${P.controlButton} ${P.stopButton}" title="${this.#r.t("ui.panel.close")}">
						X
					</button>
				</div>
			</div>
			<div class="${P.inputSectionWrapper} ${P.hidden}">
				<div class="${P.inputSection}">
					<input 
						type="text" 
						class="${P.taskInput}" 
						maxlength="1000"
					/>
				</div>
			</div>
		`,document.body.appendChild(t),t}#F(){this.wrapper.querySelector(`.${P.header}`).addEventListener("click",e=>{e.target.closest(`.${P.controlButton}`)||this.#T()}),this.#c.addEventListener("click",e=>{e.stopPropagation(),this.#T()}),this.#a.addEventListener("click",e=>{e.stopPropagation(),this.#R()}),this.#l.addEventListener("keydown",e=>{e.isComposing||e.key==="Enter"&&(e.preventDefault(),this.#Z())}),this.#s.addEventListener("click",e=>{e.stopPropagation()})}#T(){this.#d?this.#x():this.#b()}#b(){this.#d=!0,this.wrapper.classList.add(P.expanded),this.#c.textContent="\u25B2"}#x(){this.#d=!1,this.wrapper.classList.remove(P.expanded),this.#c.textContent="\u25BC"}#U(){this.#m=setInterval(()=>{this.#j()},450)}#B(){this.#m&&(clearInterval(this.#m),this.#m=null)}#j(){if(!this.#u||this.#y)return;if(this.#t.textContent===this.#u){this.#u=null;return}let e=this.#u;this.#u=null,this.#W(e)}#W(e){this.#y=!0,this.#t.classList.add(P.fadeOut),setTimeout(()=>{this.#t.textContent=e,this.#t.classList.remove(P.fadeOut),this.#t.classList.add(P.fadeIn),setTimeout(()=>{this.#t.classList.remove(P.fadeIn),this.#y=!1},300)},150)}#g(e){let t=e==="running"?"thinking":e;this.#o.className=P.indicator,t!=="idle"&&t!=="stopped"&&this.#o.classList.add(P[t])}#P(){setTimeout(()=>{this.#i.scrollTop=this.#i.scrollHeight},0)}#A(){let e=[],t=this.#e.task;t&&e.push(this.#V(t));let n=this.#e.history;for(let r of n)e.push(...this.#G(r));this.#i.innerHTML=e.join(""),this.#P()}#V(e){return be({icon:"\u{1F3AF}",content:e,type:"input"})}#G(e){let t=[],n=e.type==="step"&&e.stepIndex!==void 0?this.#r.t("ui.panel.step",{number:(e.stepIndex+1).toString()}):void 0;if(e.type==="step"){if(e.reflection){let o=Wf(e.reflection);o.length>0&&t.push(be({icon:"\u{1F9E0}",content:o,meta:n}))}let r=e.action;r&&t.push(...this.#J(r,n))}else if(e.type==="observation")t.push(be({icon:"\u{1F441}\uFE0F",content:e.content||"",meta:n,type:"observation"}));else if(e.type==="user_takeover")t.push(be({icon:"\u{1F464}",content:"User takeover",meta:n,type:"input"}));else if(e.type==="retry"){let r=`${e.message||"Retrying"} (${e.attempt}/${e.maxAttempts})`;t.push(be({icon:"\u{1F504}",content:r,meta:n,type:"observation"}))}else e.type==="error"&&t.push(be({icon:"\u274C",content:e.message||"Error",meta:n,type:"observation"}));return t}#J(e,t){let n=[];if(e.name==="done"){let r=e.input.text||e.output||"";r&&n.push(be({icon:"\u{1F916}",content:r,meta:t,type:"output"}))}else if(e.name==="ask_user"){let r=e.input,o=e.output.replace(/^User answered:\s*/i,"");n.push(be({icon:"\u2753",content:`Question: ${r.question||""}`,meta:t,type:"question"})),n.push(be({icon:"\u{1F4AC}",content:`Answer: ${o}`,meta:t,type:"input"}))}else{let r=this.#E(e.name,e.input);n.push(be({icon:"\u{1F528}",content:r,meta:t})),e.output?.length>0&&n.push(be({icon:"\u{1F528}",content:e.output,meta:t,type:"output"}))}return n}};var Vf=class extends no{panel;constructor(e){let t=new qc({...e,enableMask:e.enableMask??!0});super({...e,pageController:t}),this.panel=new Qc(this,{language:e.language,promptForNextTask:e.promptForNextTask})}};return ou(Gf);})();
/*! Bundled license information:

ai-motion/build/Motion.js:
  (**
   * AI Motion - WebGL2 animated border with AI-style glow effects
   *
   * @author Simon<gaomeng1900@gmail.com>
   * @license MIT
   * @repository https://github.com/gaomeng1900/ai-motion
   *)
*/
