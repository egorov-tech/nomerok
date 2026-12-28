// «Сто мест» без движка: один вызов отрисовки на сто пластин, кадры рисуются только пока что-то движется.
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;
uniform mat4 V;uniform vec2 R,O;uniform vec4 P;uniform float W,K,X;
out vec3 vw,vn;out vec2 uv,at;flat out vec3 st;
float h(vec2 c){vec2 d=c-P.xy;float w=dot(c,vec2(.62,.5))-W;return P.z*exp(-dot(d,d)*.42)+.5*exp(-w*w*.55);}
void main(){int i=gl_InstanceID;vec2 g=vec2(i%10,i/10),c=(g-4.5)*vec2(1.56,1.16);float on=float(i)<K-.5?1.:0.,nx=float(i)==K?1.:0.,e=.02,y=h(c);
vec2 s=vec2(h(c+vec2(e,0))-y,h(c+vec2(0,e))-y)/e*.42;vec3 q=vec3(c.x+p.x,p.y+y+on*.34+nx*.62+dot(s,p.xz),c.y+p.z),m=normalize(n-vec3(s.x,0,s.y)*n.y);
q=vec3(R.x*q.x+R.y*q.z+O.x,q.y,R.x*q.z-R.y*q.x+O.y);m=vec3(R.x*m.x+R.y*m.z,m.y,R.x*m.z-R.y*m.x);
vw=q;vn=m;uv=p.xz;at=(g+vec2(p.x/1.4+.5,p.z/1.+.5))/10.;st=vec3(on,nx,float(i));gl_Position=V*vec4(q,1);}`;
const FS=`#version 300 es
precision highp float;in vec3 vw,vn;in vec2 uv,at;flat in vec3 st;uniform sampler2D T;uniform vec3 E;uniform vec4 L;out vec4 o;
float r1(float x){return fract(sin(x*91.7)*4373.3);}
float box(vec3 d,vec3 a,float s){return smoothstep(1.-s,1.-s*.35,dot(d,normalize(a)));}
vec3 env(vec3 d){float u=d.y*.5+.5;vec3 c=mix(vec3(.02,.025,.035),vec3(.30,.32,.36),u*u);c+=vec3(2.6,2.3,1.9)*box(d,vec3(-.62,.42,-.66),.05);c+=vec3(.85,.82,.8)*box(d,vec3(.5,.34,-.8),.045);c+=vec3(.5,.55,.65)*box(d,vec3(.1,.8,.6),.3);return c;}
void main(){float flatn=smoothstep(.9,.99,normalize(vn).y),on=st.x,nx=st.y;vec3 N=normalize(vn),D=normalize(E-vw);
float line=(r1(floor(uv.y*150.)+st.z*7.)-.5);N=normalize(N+vec3(0,0,line*.05)*flatn);
float dg=texture(T,at).r*flatn,sh=(texture(T,at+vec2(0,.0011)).r-texture(T,at-vec2(0,.0011)).r)*flatn;
float hd=length(uv-vec2(0,-.32)),hole=1.-smoothstep(.052,.062,hd),ring=smoothstep(.085,.066,hd)*(1.-hole);hole*=flatn;ring*=flatn;
vec3 brass=vec3(.72,.315,.075),steel=vec3(.040,.050,.066);vec3 base=mix(steel,brass,on);base=mix(base,mix(vec3(.30,.36,.43),vec3(.05,.026,.008),on),dg);
base=mix(base,brass*1.25,nx*max(dg,1.-flatn));
vec3 R=reflect(-D,N);float fr=pow(1.-max(dot(N,D),0.),5.);vec3 F=mix(mix(vec3(.05),base,max(on,nx*(1.-flatn))),vec3(1),fr*.12);
vec3 c=env(R)*F*mix(1.,1.75,on)+base*(.5+.5*N.y)*mix(.62,.34,on);
vec3 l=L.xyz-vw;float a=L.w/(1.+dot(l,l)*.16);l=normalize(l);vec3 H=normalize(l+D);c+=a*vec3(1.,.82,.58)*(base*max(dot(N,l),0.)*1.5+F*pow(max(dot(N,H),0.),46.)*2.2);
c+=sh*mix(.05,.22,on);c+=ring*F*.8;c=mix(c,vec3(.006),hole);
c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));
o=vec4(mix(c,vec3(.0627,.0784,.102),smoothstep(17.,34.,length(E-vw))),1);}`;
function plate(){const w=.66,h=.46,r=.15,dp=.07,b=.026,S=7,o=[];for(let k=0;k<4;k++)for(let i=0;i<=S;i++){const a=(k+i/S)*Math.PI/2,x=(k===0||k===3?1:-1)*(w-r),z=(k<2?1:-1)*(h-r);o.push([x+Math.cos(a)*r,z+Math.sin(a)*r,Math.cos(a),Math.sin(a)])}
const v=[0,dp,0,0,1,0],ix=[],n=o.length;const ring=(d,y,s,c)=>o.forEach(q=>v.push(q[0]+q[2]*d,y,q[1]+q[3]*d,q[2]*s,c,q[3]*s));
ring(-b,dp,0,1);for(let i=0;i<=3;i++){const a=i/3*Math.PI/2;ring(-b+b*Math.sin(a),dp-b+b*Math.cos(a),Math.sin(a),Math.cos(a))}ring(0,-dp,1,0);
for(let i=0;i<n;i++){const j=(i+1)%n;ix.push(0,1+j,1+i);for(let k=0;k<5;k++){const A=1+k*n+i,B=1+k*n+j;ix.push(A,B,A+n,B,B+n,A+n)}}return[new Float32Array(v),new Uint16Array(ix)]}
function atlas(){const c=document.createElement('canvas');c.width=1680;c.height=1200;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1680,1200);x.fillStyle='#fff';x.font='600 58px Onest';x.textAlign='center';x.textBaseline='middle';for(let i=0;i<100;i++)x.fillText(i+1,(i%10)*168+84,Math.floor(i/10)*120+70);return c}
const sub=(a,b)=>a.map((v,i)=>v-b[i]),nrm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
let lost=0;
export async function start(hero){
await document.fonts.load('600 58px Onest','0123456789');
const cv=hero.querySelector('canvas'),still=location.hash==='#still',g=cv.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power',failIfMajorPerformanceCaveat:!still&&location.hash!=='#gl'});if(!g)throw 0;
const ri=g.getExtension('WEBGL_debug_renderer_info'),rn=ri?g.getParameter(ri.UNMASKED_RENDERER_WEBGL):'';if(!location.hash&&/swiftshader|llvmpipe|softpipe|basic render|software/i.test(rn)){g.getExtension('WEBGL_lose_context')?.loseContext();throw 0}
const pr=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,FS]]){const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);g.attachShader(pr,x)}g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error(g.getProgramInfoLog(pr)||'gl');g.useProgram(pr);
const U=n=>g.getUniformLocation(pr,n),u={};for(const n of'V R O P W K E L'.split(' '))u[n]=U(n);
const[vb,ib]=plate();g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,vb,g.STATIC_DRAW);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,ib,g.STATIC_DRAW);
for(const i of[0,1]){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,3,g.FLOAT,false,24,i*12)}
g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.R8,g.RED,g.UNSIGNED_BYTE,atlas());g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);const an=g.getExtension('EXT_texture_filter_anisotropic');if(an)g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);
g.enable(g.DEPTH_TEST);g.clearColor(.0627,.0784,.102,1);
const ac=new AbortController(),on={signal:ac.signal},soft={signal:ac.signal,passive:true};
const K=+hero.dataset.taken,C=Math.cos(-.5),Sn=Math.sin(-.5);g.uniform2f(u.R,C,Sn);g.uniform1f(u.K,K);
let cap=2,E,X,Y,Z,tf,asp,O;
function fit(){const m=innerWidth<=820,W=cv.clientWidth,H=cv.clientHeight;if(!W)return;const d=Math.min(devicePixelRatio,still?2:cap,m?2:1.6);cv.width=W*d;cv.height=H*d;g.viewport(0,0,cv.width,cv.height);asp=W/H;tf=Math.tan((m?44:30)*Math.PI/360);
E=m?[0,12.5,17]:[0,12,12];const at=m?[0,2.9,0]:[0,.75,0];O=m?[.2,.9]:[6.1,-.35];Z=nrm(sub(E,at));X=nrm(cross([0,1,0],Z));Y=cross(Z,X);
const n=1,f=60,a=1/(tf*asp),b=1/tf,c=(f+n)/(n-f),e=2*f*n/(n-f),t=[-dot(X,E),-dot(Y,E),-dot(Z,E)];
g.uniformMatrix4fv(u.V,false,[a*X[0],b*Y[0],c*Z[0],-Z[0],a*X[1],b*Y[1],c*Z[1],-Z[1],a*X[2],b*Y[2],c*Z[2],-Z[2],a*t[0],b*t[1],c*t[2]+e,-t[2]]);g.uniform3f(u.E,...E);g.uniform2f(u.O,...O);wake()}
const N=document.querySelector('[data-n]'),D=document.querySelector('[data-d]'),n0=N.textContent,d0=D.textContent;
let rx=(K%10-4.5)*1.56,rz=(Math.floor(K/10)-4.5)*1.16+.5,goal={x:rx,z:rz,k:0},cur={x:rx,z:rz,k:0},lit={x:rx,z:rz},cell=-1,wave=still?99:-9,raf=0,last=0,seen=true,slow=0,cnt=0,first;const ready=new Promise(f=>first=f);
function aim(e){const b=cv.getBoundingClientRect(),px=((e.clientX-b.left)/b.width*2-1)*tf*asp,py=(1-(e.clientY-b.top)/b.height*2)*tf,d=[0,1,2].map(i=>X[i]*px+Y[i]*py-Z[i]),t=(.4-E[1])/d[1],wx=E[0]+d[0]*t-O[0],wz=E[2]+d[2]*t-O[1],x=C*wx-Sn*wz,z=C*wz+Sn*wx;
const gx=Math.round(x/1.56+4.5),gz=Math.round(z/1.16+4.5),inn=t>0&&gx>=0&&gx<10&&gz>=0&&gz<10;if(cur.k<.02&&inn){cur.x=x;cur.z=z}if(inn){goal.x=x;goal.z=z}goal.k=inn?1:0;say(inn?gz*10+gx:-1);wake()}
function say(i){if(i===cell)return;cell=i;N.textContent=i<0?n0:`Место № ${i+1}`;D.textContent=i<0?d0:i<K?'Уже занято':i===K?'Достанется следующему':`Свободно, на очереди № ${K+1}`}
function frame(t){raf=0;if(!seen)return;const dt=last?Math.min(t-last,50):16;if(last&&!still){slow+=t-last;if(++cnt===20){if(slow/20>34){if(cap>1){cap=1;fit()}else{hero.classList.remove('live');return}}slow=cnt=0}}last=t;
const s=1-Math.exp(-dt/110);let mv=0;const back=goal.k===0;for(const[k,v]of[['x',back?rx:goal.x],['z',back?rz:goal.z]]){const q=(v-lit[k])*s*.8;lit[k]+=q;mv+=Math.abs(q)}for(const k of['x','z','k']){const q=(goal[k]-cur[k])*s;cur[k]+=q;mv+=Math.abs(q)}if(wave<12)wave+=dt*.0105;
const lx=C*lit.x+Sn*lit.z+O[0],lz=C*lit.z-Sn*lit.x+O[1];g.uniform4f(u.P,cur.x,cur.z,cur.k*.62,0);g.uniform1f(u.W,wave);g.uniform4f(u.L,lx,2.3,lz,1.15+cur.k*.5);
g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.drawElementsInstanced(g.TRIANGLES,ib.length,g.UNSIGNED_SHORT,0,100);first();
if(mv>.0008||wave<12)raf=requestAnimationFrame(frame);else{last=0;slow=cnt=0}}
function wake(){if(!raf&&seen)raf=requestAnimationFrame(frame)}
hero.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')aim(e)},soft);hero.addEventListener('pointerdown',aim,soft);hero.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){goal.k=0;say(-1);wake()}},on);
// Браузер выгружает кадр из видеопамяти, если страница долго открыта: перерисовываем при возврате и раз в 5 секунд, а потерянный контекст собираем заново
const fresh=()=>{if(!document.hidden)wake()},beat=setInterval(fresh,5000);
document.addEventListener('visibilitychange',fresh,on);addEventListener('focus',fresh,on);addEventListener('pageshow',fresh,on);
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(fit,120)},on);const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting;last=0;if(seen)wake()});io.observe(hero);
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();hero.classList.remove('live');say(-1);ac.abort();io.disconnect();clearInterval(beat);cancelAnimationFrame(raf);seen=false;if(still||++lost>3)return;
const back=()=>{if(document.hidden)return;document.removeEventListener('visibilitychange',back);const next=cv.cloneNode();cv.replaceWith(next);start(hero).then(()=>hero.classList.add('live')).catch(()=>{})};
document.addEventListener('visibilitychange',back);setTimeout(back,1500)},on);
fit();return ready}
