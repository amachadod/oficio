// Daylight: bands with a hard edge, a different shape for each app. Drawn on the graphics card and paused when nobody can see it.
const FS = `#extension GL_OES_standard_derivatives:enable
precision highp float;uniform vec2 R,P;uniform float T,B;uniform int M;uniform vec3 a,b,c;
float sc(vec2 p){float v=0.,e=fwidth(p.x)*1.2;for(int j=0;j<3;j++){float row=floor(p.y)+1.-float(j);float x=fract(p.x+mod(row,2.)*.5)-.5;float d=length(vec2(x,p.y-row));v=mix(fract(d*2.6),v,smoothstep(.72-e,.72+e,d));}return 1.-v;}
void main(){vec2 F=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);float k=B>.5?R.x*.40:min(R.x,R.y*1.5)*.62;vec2 p=(F-R*(B>.5?vec2(.56,.46):vec2(.76,.32)))/k+P;float r=length(p)+1e-4,A=atan(p.y,p.x)/6.28318530718,f=0.,al=1.;
if(B>.5){float w=.92*(1.+.075*sin(3.*A*6.2832+T*.5)+.05*sin(5.*A*6.2832-T*.35));vec2 q=(F-R*vec2(.56,.46))/k;float d=length(q);float g=atan(q.y,q.x);w=.92*(1.+.075*sin(3.*g+T*.5)+.05*sin(5.*g-T*.35));float e=fwidth(d);al=1.-smoothstep(w-e,w+e,d);if(al<=0.){gl_FragColor=vec4(0.);return;}}
if(M==0)f=r*3.2-T*.22;if(M==1)f=A*12.+T*.12;if(M==2)f=p.x*3.2+T*.12;if(M==3)f=(p.x-abs(p.y)*.9)*2.2-T*.18;if(M==4)f=(p.y-abs(p.x)*.55)*2.8-T*.16;if(M==5)f=min(length(p-vec2(-.25,0.))*3.6,length(p-vec2(.55,.45))*3.6)-T*.2;if(M==6){float col=floor(p.x*4.);f=p.y*1.1+sin(col*2.1+T*.4)*.35+.3;}if(M==7)f=p.y*3.6+.32*sin(p.x*4.+T*.5)-T*.1;
float s,w=fwidth(f);if(M==1)w=min(w,fwidth(12.*fract(A)));if(M==6)w=1.1/k;if(M==8){s=1.-sc(p*2.6+vec2(0.,T*.06));w=0.;}else{s=fract(f);s=mix(s,0.,smoothstep(1.-w*1.4,1.,s));}
vec3 col=mix(a,b,pow(s,1.25)*.92);col=mix(col,c,.35*(1.-s));if(B<.5){float n=F.x/R.x;col=mix(col,mix(a,c,.45),.52*(1.-smoothstep(.30,.78,n)));}gl_FragColor=vec4(col*al,al);}`;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export function day(cv, blob) {
  const g = cv.getContext("webgl", { antialias: false, powerPreference: "low-power" }); let mode = 0, C = ["#ffb08a", "#ff4a24", "#ffd9bd"], ok = g && g.getExtension("OES_standard_derivatives"), p;
  if (ok) { p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, "attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}"], [g.FRAGMENT_SHADER, FS]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(h)); ok = false; } else g.attachShader(p, h); } }
  if (!ok) return { set: (m, c) => { cv.style.background = blob ? "none" : `radial-gradient(circle at 76% 32%,${c[1]},${c[0]})`; } };
  g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const l = g.getAttribLocation(p, "q"); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
  const u = {}; for (const n of ["R", "P", "T", "B", "M", "a", "b", "c"]) u[n] = g.getUniformLocation(p, n); const still = matchMedia("(prefers-reduced-motion:reduce)"); let seen = true, last = 0, m = [0, 0], to = [0, 0];
  const draw = (ms) => { m = [m[0] + (to[0] - m[0]) * 0.07, m[1] + (to[1] - m[1]) * 0.07]; g.uniform2f(u.R, cv.width, cv.height); g.uniform2f(u.P, m[0], m[1]); g.uniform1f(u.T, ms / 1000); g.uniform1f(u.B, blob ? 1 : 0); g.uniform1i(u.M, mode); ["a", "b", "c"].forEach((n, i) => g.uniform3fv(u[n], rgb(C[i]))); g.drawArrays(g.TRIANGLES, 0, 3); };
  const size = () => { const z = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.max(1, Math.round(cv.clientWidth * z)); cv.height = Math.max(1, Math.round(cv.clientHeight * z)); g.viewport(0, 0, cv.width, cv.height); draw(3000 + last); }, loop = (ms) => { if (seen && !document.hidden && !still.matches && ms - last > 30) { last = ms; draw(ms + 3000); } requestAnimationFrame(loop); };
  new ResizeObserver(size).observe(cv); new IntersectionObserver((e) => (seen = e[0].isIntersecting)).observe(cv); if (matchMedia("(hover:hover)").matches) addEventListener("pointermove", (e) => (to = [(0.5 - e.clientX / innerWidth) * 0.16, (0.5 - e.clientY / innerHeight) * 0.16])); requestAnimationFrame(loop);
  return { set: (k, c) => { mode = k; C = c; draw(3000 + last); } };
}
