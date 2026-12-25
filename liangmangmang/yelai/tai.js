{
// paper. he is ink, the other is the page left bare in his arms: only an outline of him makes the other visible. fish and lotus, the red brush, the nights apart, the red night, the bridge whose round eye is a ring
const cv=document.getElementById('c'), gl=cv.getContext('webgl2',{alpha:false,antialias:false});
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const V=`#version 300 es
in vec2 a; uniform vec4 r; uniform mat3 m,view; uniform vec4 sw,bd,fl; uniform float t,wind; out vec2 uv,wp,lp;
void main(){ uv=a; lp=r.xy+a*r.zw; vec2 p=r.xy+a*r.zw;
 if(sw.x>0.){ float k=pow(clamp((p.y+30.)/sw.z,0.,1.3),1.7); p.x+=sw.x*k*(sin(t*.8+sw.y+p.y*.0035)*(.5+wind)+wind*.8*sin(t*2.3+sw.y*2.+p.y*.006)); }
 if(bd.w>0.){ float k=clamp((bd.y-p.y)/bd.w,0.,1.2); p.x+=bd.z*k*k*bd.w*.5; }   // a petal bends along its own length
 if(fl.z>0.){ float d=distance(p,fl.xy)/420., k=fl.z*pow(d,1.6); p+=k*vec2(sin(t*1.05+p.y*.007),.6*cos(t*.85+p.x*.009+1.)); }
 p=(m*vec3(p,1.)).xy; wp=p; vec3 c=view*vec3(p,1.); gl_Position=vec4(c.xy,0.,1.); }`;
const F=`#version 300 es
precision highp float; in vec2 uv,wp,lp; out vec4 o; uniform sampler2D s; uniform float al,bias,mixs,gh,rip,t,cut,dis; uniform vec4 swp,rv; uniform vec3 cc; uniform vec3 shade;
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
void main(){ if((cut>0.&&wp.y<cut)||(cut<0.&&wp.y>-cut))discard; vec2 u=uv; if(rip>0.){ float d=max(wp.y-930.,0.)/300.; u.x+=rip*(.25+d)*(sin(wp.y*.085-t*1.25)+.6*sin(wp.y*.21+t*1.8+wp.x*.012)); } vec4 c=texture(s,u,bias); if(gh>0.)c*=1.-gh*smoothstep(760.,500.,wp.y); c.rgb=mix(c.rgb,shade*c.a,mixs); if(dis>0.){float q=vn(lp/30.)*.42+vn(lp/7.+9.)*.33+vn(lp/3.)*.25,e=dis*1.2-.18;c*=smoothstep(e,e+.13,clamp((q-.12)*1.32,0.,1.));} if(cc.z>0.)c*=1.-smoothstep(cc.z-1.2,cc.z+1.2,distance(wp,cc.xy)); if(swp.w>0.){vec2 d=lp-vec2(450.,640.);float q=mod(swp.y*(degrees(atan(d.x,-d.y))-swp.x),360.);c*=1.-smoothstep(swp.z-swp.w,swp.z,q+(vn(lp/14.)-.5)*9.);} if(rv.w>0.){vec2 e=mat2(.8,.6,-.6,.8)*lp;float d=distance(lp,rv.xy)+((vn(lp/92.)-.5)*110.+(vn(e/47.+7.)-.5)*52.)*smoothstep(40.,420.,rv.z);c*=1.-smoothstep(rv.z-rv.w,rv.z,d);} o=c*al; }`;
const G=`#version 300 es
precision highp float; in vec2 uv,wp; out vec4 o; uniform sampler2D s; uniform vec3 c1,c2; uniform vec4 band; uniform float t,al;
float n(vec2 p){return texture(s,p).r;}
void main(){ vec2 p=wp/900.; float a=n(p*vec2(.16,.42)+vec2(t*.006,t*.001)), b=n(p*vec2(.37,.9)+vec2(-t*.011,a*.12)), c=n(p*vec2(.9,1.9)+vec2(t*.017,b*.2));
 float f=smoothstep(.26,.8,a*.55+b*.33+c*.2), g=exp(-pow((wp.y-band.x)/band.y,2.))*band.z+band.w, k=clamp(f*g*1.5,0.,.95)*al; o=vec4(mix(c1,c2,smoothstep(.3,.75,b)),1.)*k; }`;
const Q=`#version 300 es
in vec2 a; out vec2 uv; void main(){uv=a;gl_Position=vec4(a*2.-1.,0.,1.);}`;
const BL=`#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D s; uniform vec2 d;
void main(){ vec4 c=texture(s,uv)*.2; for(int i=1;i<5;i++){ float w=.2*exp(-float(i*i)/8.); c+=(texture(s,uv+d*float(i))+texture(s,uv-d*float(i)))*w; } o=c/.98; }`;
const mk=(v,f)=>{const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const q=gl.createShader(k);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(q));gl.attachShader(p,q)}gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);
 const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}};
const P=mk(V,F),PG=mk(V,G),PB=mk(Q,BL);
const NY=30,NX=1,vb=[],ib=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++)vb.push(i/NX,j/NY);
for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*(NX+1)+i;ib.push(k,k+1,k+NX+1,k+1,k+NX+2,k+NX+1)}
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vb),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ib),gl.STATIC_DRAW);
const draw=()=>gl.drawElements(gl.TRIANGLES,ib.length,gl.UNSIGNED_SHORT,0);
const tex=(src,mip,wrap)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!(src instanceof ImageBitmap));gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);if(mip)gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,wrap?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE);return x};
const can=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const nc=can(256,256),nx=nc.getContext('2d');{let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;nx.imageSmoothingQuality='high';for(const[n,al]of[[5,1],[10,.5],[22,.34],[48,.2]]){const k=can(n,n),q=k.getContext('2d'),d=q.createImageData(n,n);for(let i=0;i<n*n;i++){const v=rnd()*255;d.data.set([v,v,v,255],i*4)}q.putImageData(d,0,0);nx.globalAlpha=al;nx.drawImage(k,.5,.5,n-1,n-1,0,0,256,256)}}
const NT=tex(nc,true,true);
const mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
const tr=(x,y)=>[1,0,0,1,x,y],sc=(x,y)=>[x,0,0,y,0,0],rt=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,-s,c,0,0]},I=[1,0,0,1,0,0],m3=m=>[m[0],m[1],0,m[2],m[3],0,m[4],m[5],1];
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},L=(a,b,k)=>a+(b-a)*k,R=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)};
let S=null,view,W,H,DP=1,fbo={},T=0,wind=0,down=false,OX=0,OY=0,VX=1;
const target=(w,h)=>{const x=tex(can(w,h)),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0);return{x,f,w,h}};
const film=FILM(gl,{mk,tex,target,draw,NT,dark:false});
// only what is solid takes the light along its outline
const cover=k=>gl.colorMask(true,true,true,!!k);
const size=()=>{const b=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2.2);W=Math.max(8,Math.round(b.width*d));H=Math.max(8,Math.round(b.height*d));DP=d;cv.width=W;cv.height=H;
 for(const k in fbo){gl.deleteTexture(fbo[k].x);gl.deleteFramebuffer(fbo[k].f)}fbo={a:target(W,H),b:target(W>>2,H>>2),c:target(W>>2,H>>2)};film.size(W,H);
 const s=Math.max(b.width/900,b.height/1600);VX=s;OX=(b.width-900*s)/2;OY=(b.height-1600*s)/2;view=[2*s/b.width,0,0,0,-2*s/b.height,0,2*OX/b.width-1,1-2*OY/b.height,1]};
const lay=(l,m=I,o={})=>{gl.useProgram(P.p);const u=P.u;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,l.t);gl.uniform1i(u.s,0);gl.uniform4f(u.r,l.x,l.y,l.w,l.h);gl.uniformMatrix3fv(u.m,false,m3(m));gl.uniformMatrix3fv(u.view,false,view);
 gl.uniform4f(u.sw,o.amp||0,o.ph||0,o.len||1,0);gl.uniform4f(u.bd,l.ox||0,l.oy||0,o.bend||0,o.bend?l.len:0);const fv=o.fl||[0,0,0];gl.uniform4f(u.fl,fv[0],fv[1],fv[2],0);gl.uniform1f(u.gh,o.gh||0);gl.uniform1f(u.dis,o.dis||0);{const d=o.cc||[0,0,0];gl.uniform3f(u.cc,d[0],d[1],d[2]);const a=o.swp||[0,0,0,0],b=o.rv||[0,0,0,0];gl.uniform4f(u.swp,a[0],a[1],a[2],a[3]);gl.uniform4f(u.rv,b[0],b[1],b[2],b[3])}gl.uniform1f(u.rip,(o.rip||0)*900/l.w);gl.uniform1f(u.cut,o.cut||0);gl.uniform1f(u.t,T);gl.uniform1f(u.wind,wind);gl.uniform1f(u.al,o.al??1);gl.uniform1f(u.bias,o.bias||0);gl.uniform1f(u.mixs,o.mix||0);gl.uniform3fv(u.shade,o.shade||[.13,.17,.16]);draw()};
const fog=(y,h,z,w,al)=>{gl.useProgram(PG.p);const u=PG.u;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,NT);gl.uniform1i(u.s,0);gl.uniform4f(u.r,-60,-60,1020,1720);gl.uniformMatrix3fv(u.m,false,m3(I));gl.uniformMatrix3fv(u.view,false,view);gl.uniform4f(u.sw,0,0,1,0);gl.uniform4f(u.bd,0,0,0,0);gl.uniform4f(u.fl,0,0,0,0);gl.uniform4f(u.band,y,h,z,w);gl.uniform1f(u.t,T);gl.uniform1f(u.al,al);gl.uniform3fv(u.c1,hex(S.fog));gl.uniform3fv(u.c2,hex(S.fog2));draw()};
const CX=450,CY=640,RR=330,X0=450,Y0=690,DS=.86,LOOP=50.8,TAU=Math.PI*2;
const u2=(x,y)=>[CX+RR*x,CY+RR*y], about=(x,y,a,kx=1,ky=kx)=>mul(mul(tr(x,y),mul(rt(a),sc(kx,ky))),tr(-x,-y)), abu=(x,y,a,k=1)=>{const p=u2(x,y);return about(p[0],p[1],a,k)}, ap=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
const put=(l,x,y,a,zx,zy,o)=>lay(l,mul(mul(tr(x,y),mul(rt(a),sc(zx,zy??zx))),tr(-450,-800)),o);
const win=(a,b,c,d,x=t)=>sm(a,b,x)*(1-sm(c,d,x)), key=(K,x)=>{let i=0;while(i<K.length-2&&x>K[i+1][0])i++;return L(K[i][1],K[i+1][1],sm(K[i][0],K[i+1][0],x))};
const T0=18.8,T1=41.0; // the flower breaks open; the red night ends. the first falls on the same second as the eclipse of the other poster
let t=0,A=0,c=-1,c2=-1,s=0,beat=0,b1=0,b2=0,tense=0,pop=0,MA=I,MG=I,HM=I,GM=I,wheel=0,rain=1,gk=0,D=I,sep=0,red=0,pal=0,dusk=0,gone=0;
const story=x=>{ t=x; A=t+.8; c=t>=T0&&t<T0+6?t-T0:-1; c2=t>=T1&&t<T1+6?t-T1:-1; rain=1-sm(9.0,10.6,t)+win(44.2,45.4,47.6,49.4); gk=win(7.2,8.9,41.7,43.3);
 const u=Math.max(0,A-14.6), env=sm(14.8,17,A)*(1-sm(T0-.75,T0-.5,t)); b1=env*Math.sin(TAU*(.42*u+.105*u*u)); const v=Math.max(0,t-37); b2=sm(37.4,38.6,t)*(1-sm(T1-.35,T1,t))*Math.sin(TAU*(.40*v+.055*v*v)); beat=b1+b2;
 const turn=w=>w*w*w*(w*(6*w-15)+10); wheel=TAU*(turn(Math.min(1,Math.max(0,(A-14.6)/6.2)))-turn(Math.min(1,Math.max(0,(t-37.0)/5.0))));
 s=c>=0?1-sm(.9,3.6,c):t>T0?0:sm(15.2,19.6,A); s=Math.max(0,Math.min(1,s+.13*b1*Math.sqrt(s)*(1-.55*s))); tense=win(T0-.7,T0-.35,T0,T0+.07)+win(T1-.6,T1-.3,T1,T1+.07); pop=c>=0?1-Math.exp(-c*6):0;
 sep=key([[29.7,0],[31.0,1],[33.0,1],[34.3,0],[99,0]],t); dusk=win(29.9,31.1,32.9,34.2); red=sm(34.1,35.7,t)*(1-sm(41.1,42.6,t)); gone=sm(43.0,44.5,t);
 pal=key([[22.6,0],[23.1,.18],[23.7,.18],[24.2,.34],[24.8,.34],[25.3,.48],[30,.48],[33,.62],[34.4,.60],[35.8,.10],[41,.10],[42.8,.74],[99,.74]],t);
 const br=Math.sin(T*1.05),k=DS*(1+.005*br+.016*beat-.022*tense+(c>=0?.03*Math.exp(-c*2.2)*Math.cos(c*7):0)+(c2>=0?.03*Math.exp(-c2*2.2)*Math.cos(c2*7):0)); D=mul(mul(tr(X0,Y0),mul(rt(wheel+.012*Math.sin(T*.5)),sc(k,k))),tr(-CX,-CY));
 const hit=Math.exp(-Math.pow((t-6.0)/.16,2))+Math.exp(-Math.pow((t-7.12)/.16,2)); HM=tr((-.50*sep+.014*hit+.05*win(27.2,28.0,29.0,29.7))*RR,(.10*sep)*RR); GM=tr(.50*sep*RR,-.10*sep*RR) };
const wpt=(x,y)=>ap(D,...u2(x,y)), him=(x,y)=>ap(mul(D,HM),...u2(x,y)), her=(x,y)=>ap(mul(D,GM),...u2(x,y));
// the lotus that opens in him, twice. each petal is hinged at its foot: folded over the heart when shut, laid out when open. t here is the flower's own time, 19.6 is when it breaks
const LR=[[8,34,190,1.0],[12,46,300,1.0],[16,58,410,1.02]], FC=[.02,.50];
const lotus=(part,t,c,beat,o={})=>{ if(t<14.2||t>24.8)return; const TO=19.6,pop=c>=0?1-Math.exp(-c*6):0,sz=o.size||1,[X,Y]=wpt(...FC),tw=wheel+.012*Math.sin(T*.5),g0=sm(14.2,15.4,t)*.30+.70*sm(15.2,TO-.6,t), g=sz*((g0+.075*beat*Math.sqrt(g0))*(1-.07*tense)+.13*pop*(1-.4*sm(0,3,Math.max(c,0)))), D2=Math.PI/180;
 const br=Math.max(0,c), op=c>=0?1:0, shut=o.fish===false?0:1, PH=[L(168,34,sm(15.9,16.9,t))+shut*118*sm(17.25,17.85,t)*(1-op*(1-Math.exp(-br*9)))+13*beat*sm(17.6,18,t)-24*op*(1-Math.exp(-br*6)), L(168,16,sm(15.5,16.9,t))+9*beat+24*tense-8*op, L(170,4,sm(15.0,16.6,t))+7*beat+20*tense];
 for(let k=LR.length-1;k>=0;k--){const[n,rho,len,wd]=LR[k],f=Math.cos(PH[k]*D2),front=f<.05;if((part=='front')!==front)continue;
  for(let q=0;q<n;q++){const i=(q*2+(q*2>=n?1:0))%n,a=(i+.5+(k%2?.25:0))/n*TAU,left=Math.sin(a)<0,p=S.by[left?'lr':'lb'],wv=.03*Math.sin(T*.9+i*1.3+k),fl=c>0?sm(.9+k*.3-(o.early||0),3+k*.3-(o.early||0),c+R(i+k*9)*.8):0,fi=Math.cos((PH[k]+5*Math.sin(T*.8+i*2.1+k))*D2),ln=len*g/300*fi*(left?1:1.06);
   const ro=a+tw,dn=1-.62*fl,wt=(o.white||0);lay(p,mul(mul(mul(tr(X+fl*(150*Math.sin(ro)+(R(i+k*5)-.5)*120),Y-fl*70*Math.cos(ro)+330*fl*fl*(o.up?-1:1)),rt(ro+wv*.4+fl*(R(i+4)-.5)*2.2)),mul(tr(0,-rho*g*dn),sc(wd*len*g/300*(left?1:1.12)*(1-.12*Math.abs(fi))*dn,ln*dn))),tr(-p.ox,-p.oy)),{al:sm(14.2,14.7,t)*(1-sm(.12,.72,fl))*.97,bend:(wv+.05*beat*(left?-1:1))*.8,mix:wt>0?wt:front?.10:0,shade:wt>0?(left?[.965,.845,.80]:[.83,.905,.905]):left?[.66,.34,.31]:[.25,.46,.52]}) } }
 if(part=='back'&&!wtHide(o))put(S.by.pod,X,Y,tw,.78*Math.min(1,.4+g)*g0*(1+.05*beat),undefined,{al:sm(14.4,15.2,t)*(1-sm(1.4,3,c>=0?c:0))}) };
const wtHide=o=>o.white!==undefined;
// the ink fish is him. it slips out of his back with the red on its brow, goes down the arm and the thread, plays east, south, west and north of the lotus, and goes in
const FP=(()=>{const P=[[-.40,-.62],[-.22,-.735],[.0,-.66],[.03,-.50],[-.12,-.36],[-.20,-.18],[-.06,.01],[.14,.155],[.33,.17],[.445,.235],[.465,.36],[.385,.475]];for(let a=18;a<=5400;a+=18){const q=a/360,r=a<=450?.36-.02*Math.sin(q*TAU)-.0*q-.215*Math.pow(q/1.25,2.4):.125;P.push([FC[0]+r*Math.cos(a*Math.PI/180),FC[1]+r*Math.sin(a*Math.PI/180)])}
 const Q=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c_=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let k=0;k<6;k++){const x=k/6;Q.push([0,1].map(j=>.5*(2*b[j]+(c_[j]-a[j])*x+(2*a[j]-5*b[j]+4*c_[j]-d[j])*x*x+(3*b[j]-a[j]-3*c_[j]+d[j])*x*x*x)))}}let u=0;Q[0].push(0);for(let i=1;i<Q.length;i++){u+=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);Q[i].push(u)}return{Q,s0:Q[14][2],s1:Q[(11+25)*6][2]}})();
const fpt=s_=>{const Q=FP.Q;let a=0,b=Q.length-1;s_=Math.max(0,Math.min(Q[b][2]-.001,s_));while(b-a>1){const m=(a+b)>>1;Q[m][2]>s_?b=m:a=m}const k=(s_-Q[a][2])/(Q[b][2]-Q[a][2]);return[L(Q[a][0],Q[b][0],k),L(Q[a][1],Q[b][1],k)]};
const FI=(()=>{const p=mk(`#version 300 es
in vec2 a; in vec2 b; uniform mat3 view; out vec2 q; void main(){ q=b; vec3 c=view*vec3(a,1.); gl_Position=vec4(c.xy,0.,1.); }`,`#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform float al,md,pal,red;
void main(){ float u=q.x,v=q.y,e=abs(v),aa=fwidth(e)*1.2; vec3 pa=vec3(.925,.90,.835),ik=mix(vec3(.11,.12,.13),vec3(.60,.585,.54),pal); float in_=1.-smoothstep(.86-aa,.86+aa,e),a=1.-smoothstep(1.-aa*1.5,1.,e); vec3 c=ik;
 if(md<.5){ float row=(u-.29)*13.,r=fract(row),odd=mod(floor(row),2.),x=fract(v*1.25+odd*.5)-.5,arc=abs(length(vec2(x*1.15,(r-.1)*.9))-.50),sc_=(1.-smoothstep(.035,.085,arc))*smoothstep(.29,.32,u)*(1.-smoothstep(.62,.68,u))*(1.-smoothstep(.52,.66,e)); float tl=smoothstep(.76,.80,u)*(1.-smoothstep(.10,.22,abs(fract(v*2.5+.5)-.5)))*smoothstep(.80,.92,u); float ey=1.-smoothstep(.55,.95,length(vec2((u-.115)*26.,(e-.62)*7.))); c=mix(c,pa,max(max(sc_,tl*.9),ey)); float br=length(vec2((u-.165)*13.,v*1.35)); c=mix(c,vec3(.76,.18,.12),red*(1.-smoothstep(.66,.74,br))); }
 else if(md<1.5){ float st=1.-smoothstep(.08,.2,abs(fract(v*2.+.5)-.5)); c=mix(c,pa,st*smoothstep(.2,.5,u)*.9); }
 if(md>1.5){ o=vec4(pa,1.)*in_*al; return; } c=mix(pa,c,in_); o=vec4(c,1.)*a*al; }`);const va=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,b);for(const[n,o]of[['a',0],['b',8]]){const l=gl.getAttribLocation(p.p,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,16,o)}gl.bindVertexArray(null);return{...p,va,b}})();
const strip=(V,md,al,pal,red)=>{gl.useProgram(FI.p);gl.bindVertexArray(FI.va);gl.bindBuffer(gl.ARRAY_BUFFER,FI.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.DYNAMIC_DRAW);const U=FI.u;gl.uniformMatrix3fv(U.view,false,view);gl.uniform1f(U.md,md);gl.uniform1f(U.al,al);gl.uniform1f(U.pal,pal);gl.uniform1f(U.red,red);gl.drawArrays(gl.TRIANGLE_STRIP,0,V.length/4);gl.bindVertexArray(null)};
const WP=[[0,.0],[.02,.34],[.06,.62],[.12,.84],[.20,.98],[.30,1],[.42,.90],[.55,.68],[.68,.42],[.77,.27],[.82,.34],[.88,.66],[.94,1.0],[1,1.22]], wat=u=>{let i=0;while(i<WP.length-2&&u>WP[i+1][0])i++;const k=(u-WP[i][0])/(WP[i+1][0]-WP[i][0]);return L(WP[i][1],WP[i+1][1],k*k*(3-2*k))};
const koi=(s_,o={})=>{ const gz=o.gz??1,LEN=L(.42,.66,gz),B=L(.056,.088,gz)*RR*DS,N=44,P=[],wg=o.still?0:1;for(let i=0;i<=N;i++){const u=i/N,p=fpt(s_-u*LEN),q=wpt(p[0]+(o.dx||0),p[1]+(o.dy||0));P.push(q)}const Nn=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(N,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]}), C=P.map((p,i)=>{const u=i/N,w=wg*7*u*u*Math.sin(T*6.5-u*5);return[p[0]+Nn[i][0]*w,p[1]+Nn[i][1]*w]}), V=[];
 for(let i=0;i<=N;i++){const u=i/N,h=B*wat(u)*(o.big||1);V.push(C[i][0]-Nn[i][0]*h,C[i][1]-Nn[i][1]*h,u,-1,C[i][0]+Nn[i][0]*h,C[i][1]+Nn[i][1]*h,u,1)}
 const al=o.al??1,pal=o.pal||0;if(!o.hole)for(const sd of[-1,1]){const i=Math.round(.27*N),n=Nn[i],b=C[i],d=[C[i+6][0]-b[0],C[i+6][1]-b[1]],l=Math.hypot(...d)||1,ax=[d[0]/l,d[1]/l],fa=.75+.22*Math.sin(T*5+sd),F=[];for(let k=0;k<=8;k++){const u=k/8,r=B*(.7+1.5*u),x=b[0]+sd*n[0]*r*fa+ax[0]*r*1.0*u*1.2,y=b[1]+sd*n[1]*r*fa+ax[1]*r*1.0*u*1.2,w=B*(.18+.50*Math.sin(Math.PI*Math.min(1,u*.62+.1)))*(1-.25*u);F.push(x-ax[0]*w,y-ax[1]*w,u,-1,x+ax[0]*w,y+ax[1]*w,u,1)}strip(F,1,al,pal,0)}
 strip(V,o.hole?2:0,al,pal,o.hole?0:1) };
const FT=13.9,FE=17.3, fs=()=>{const t=A,x=Math.min(1,Math.max(0,(t-FT)/(FE-FT))),e=(1-(1-x)*(1-x))*Math.pow(x,.62),d=Math.max(0,t-FE),v=.62*(FP.s1-FP.s0)/(FE-FT);return FP.s0+(FP.s1-FP.s0)*e+v*(1-Math.exp(-d*1.5))/1.5+.11*d+.07*b1*sm(FE,FE+.6,t)};
const fish=where=>{ if(A<FT-.5||t>24.4)return; const inn=A>15.05;if((where=='in')!==inn)return; const al=sm(FT-.4,FT+.1,A)*(1-sm(23.0,24.2,t));if(al>0)koi(fs(),{al,gz:sm(FT+.2,FT+1.7,A),pal:.8*sm(T0+.4,23.6,t)}) };
const hollow=()=>{ const al=sm(FT+.1,FT+1,A)*(1-sm(42.6,43.8,t));if(al>0)koi(FP.s0,{al:al*.97,hole:1,still:1,gz:0,dx:-.50*sep,dy:.10*sep}) };
// the two. sep pulls the circle apart into the nights when one does not dare to come in and the other does not dare to sleep
const MK=[.66,.36], MEM=[[-.690,-.375],[-.845,.045],[.075,-.835],[-.615,.615]];
const pair=()=>{ const g=S.by,br=Math.sin(T*1.05),q=(l,m,o={})=>lay(l,mul(D,m||I),{bias:-.6,...o}),man=1,fade={mix:pal,shade:[.74,.72,.66]},sk=1,x=gone>0?{dis:gone}:{},lv=sm(41.5,43.1,t),bump=.55*Math.max(Math.exp(-Math.pow((t-5.98)/.22,2)),Math.exp(-Math.pow((t-7.10)/.22,2))),
  hv=sm(7.8,9.1,t),ak=Math.max(sm(8.3,9.5,t),bump),adis=sm(42.3,43.3,t),bow=sm(8.2,9.8,t),hold=sm(8.9,10.1,t)*(1-sm(42.6,43.6,t)),wipe=win(27.2,28.0,29.0,29.7),rub=wipe*.055*Math.sin((t-28)*TAU*1.05);
 MG=mul(GM,mul(tr(.40*sep*RR,.05*sep*RR),abu(-.05,.12,.016*br+.035*(1-hold)+.028*beat+.30*sep)));MA=mul(HM,abu(-.24,-.34,.014*br-.05*(1-bow)+.03*beat+.25*wipe+rub-.16*sep));
 if(gk>0&&sep<.5)q(g.gdisc,I,{al:gk*(1-sm(0,.10,sep))}); if(sep>0||(t>25&&t<30))q(g.gfig,GM,{al:Math.max(sm(0,.06,sep),0)});
 // the colours of him: they come with the flower, go cold where the brush has been, thin out while they are apart
 const w=sm(15.6,19.9,A),cold=sm(25.9,27.4,t)*(1-sm(28.1,29.5,t)),wa=.95*(1-lv)*(1-.58*cold)*(1-.42*sep)*(1-.42*sm(34.4,35.6,t)*(1-sm(37.6,39.6,t))),wp=u2(...FC),wo=w>0?{al:wa,...(w<1||lv>0?{rv:[wp[0],wp[1],lv>0?L(900,120,lv):20+w*w*840+14*b1,150]}:{})}:null; if(wo){q(g.washR,GM,wo);q(g.washB,GM,wo)}
 const mk=u2(...MK),cr={mix:1,shade:[.60,.69,.72],al:.62*(1-sm(28.1,29.5,t)),rv:[...mk,30+sm(25.9,27.4,t)*620,170]}; if(cold>0)q(g.gfig,GM,cr);
 lotus('back',A,c,b1);fish('in');lotus('front',A,c,b1);
 if(t>37){const lt=14.2+(t-37.0)*1.35,o={white:.62*red,fish:false,size:.92,early:.5,up:true};lotus('back',lt,c2,b2,o);lotus('front',lt,c2,b2,o)}
 if(gk>0)q(g.gline,GM,{al:hv*(1-lv)});
 if(man>0&&gone<1){q(g.body,HM,{...fade,...x,...(man<1?{rv:[...u2(-.42,-.34),man*man*690+20*man,46]}:{})});for(let i=0;i<4;i++){const a=sm(9.5+i*.32,9.9+i*.32,t);if(a>0)q(g['m'+i],mul(HM,abu(...MEM[i],0,.7+.3*a)),{al:a*(1-sm(42.6,43.6,t))*(i==0?1-sm(42.4,42.8,t):1)})}}
 if(ak>0&&adis<1){q(g.grip,HM,{al:.95*sm(8.9,9.8,t)*(1-adis)*(1-sm(0,.25,sep))});const ad=ak<1?{al:ak}:adis>0?{dis:adis}:{};q(g.garm,MG,ad);if(wo)q(g.garmW,MG,{...wo,...(adis>0?{dis:adis}:{})});if(cold>0)q(g.garm,MG,{mix:1,shade:[.60,.69,.72],al:.40*cold})}
 if(hv>0&&lv<1){const m=mul(GM,mul(tr(-2*beat,3*beat),abu(.2,-.02,-.014*br-.05*(1-bow)-.03*beat+.05*sep))),gd=hv<1?{al:hv}:lv>0?{dis:lv}:{};q(g.ghead,m,gd);if(wo)q(g.gheadW,m,{...wo,...(lv>0?{dis:lv}:{})});if(cold>0)q(g.ghead,m,{mix:1,shade:[.60,.69,.72],al:.34*cold});
  // the red cloth comes down, waits, and is lifted off
  if(t>34.7&&t<38.4){const d=sm(34.8,35.9,t),e=sm(36.9,38.2,t);q(g.veil,mul(m,mul(tr(-30*(1-d)+150*e*e,-300*(1-d)*(1-d)-330*e*e),abu(.2,-.45,.12*(1-d)*Math.sin(T*2)+.95*e+.012*br))),{al:sm(34.8,35.2,t)*(1-sm(37.7,38.3,t)),fl:[...u2(.2,-.45),7+10*(1-d)+16*e],bias:-.5})}}
 // the mark of the red brush. he covers it with his hand and rubs it until it is only pink
 if(t>25.7&&t<29.4){const a=sm(25.8,26.4,t),z=sm(28.0,29.1,t);q(g.mark,GM,{al:.96*(1-z),mix:.75*sm(27.9,28.6,t),shade:[.90,.62,.57],...(a<1?{rv:[...u2(.56,.21),a*170+6,30]}:{}),...(z>0?{dis:z*.8}:{})})}
 if(sk>0&&gone<1){const kd=sk<1?{rv:[...u2(-.24,-.34),sk*460,46]}:x;
  q(g.head,mul(HM,mul(tr(0,1.5*br),abu(.25,-.76,-.13*(1-bow)+.018*br+.04*beat+.05*wipe-.06*win(36.4,37.2,37.8,38.6)))),{...fade,...kd});q(g.sleeve,MA,{...fade,...kd});q(g.hand,mul(MA,abu(.41,.15,.03*br-.10*(1-hold)+.05*beat+.10*wipe)),{...fade,...kd})}
 // one small red flower on all that white
 if(t>38.2&&t<43){const[X,Y]=wpt(...FC),a=sm(38.3,39.3,t);put(g.hong,X,Y,wheel*.5+.03*br,(.34+.26*a)*(1+.07*b2),undefined,{al:a*(1-sm(41.6,42.8,t))})} };
const PT_=(()=>{const p=mk(`#version 300 es
in vec2 a; in vec2 b; uniform mat3 view; uniform vec2 off; out vec2 q; void main(){ q=b; vec3 c=view*vec3(a+off,1.); gl_Position=vec4(c.xy,0.,1.); }`,`#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform float al,sh; uniform vec3 pl;
void main(){ float v=q.y,a=smoothstep(1.,.62,abs(v)),w=.5+.5*sin(q.x*.62+v*1.9),g=pl.z*pow(.5+.5*cos(q.x*.0262-pl.x),14.)*step(q.x,pl.y); vec3 c=mix(vec3(.56,.10,.075),vec3(.83,.21,.15),w*(1.-.35*v*v)); c=mix(c,vec3(1.,.62,.42),g); o=mix(vec4(c,1.),vec4(.10,.11,.11,1.)*.22,sh)*a*al; }`);const va=gl.createVertexArray(),vbf=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vbf);const la=gl.getAttribLocation(p.p,'a'),lb=gl.getAttribLocation(p.p,'b');for(const[l,o]of[[la,0],[lb,8]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,16,o)}gl.bindVertexArray(null);return{...p,va,vbf}})();
const cord=(P,w,o={})=>{ const V=[],n=P.length,m=o.n||12,pu=o.pulse||[0,0,0]; let u=0,px=null; const Q=[]; for(let i=0;i<n-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c_=P[i+1],d=P[Math.min(n-1,i+2)];for(let k=0;k<m;k++){const x=k/m,f=j=>.5*(2*b[j]+(c_[j]-a[j])*x+(2*a[j]-5*b[j]+4*c_[j]-d[j])*x*x+(3*b[j]-a[j]-3*c_[j]+d[j])*x*x*x);Q.push([f(0),f(1)])}}Q.push(P[n-1]);
 for(let i=0;i<Q.length;i++){const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;if(px)u+=Math.hypot(Q[i][0]-px[0],Q[i][1]-px[1]);px=Q[i];const g=pu[2]*Math.pow(.5+.5*Math.cos(u*.0262-pu[0]),14)*(u<pu[1]?1:0),h=w*(1+1.5*g);V.push(Q[i][0]-dy/l*h,Q[i][1]+dx/l*h,u,-1,Q[i][0]+dy/l*h,Q[i][1]-dx/l*h,u,1)}
 gl.useProgram(PT_.p);gl.bindVertexArray(PT_.va);gl.bindBuffer(gl.ARRAY_BUFFER,PT_.vbf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.DYNAMIC_DRAW);const U=PT_.u;gl.uniformMatrix3fv(U.view,false,view);gl.uniform3f(U.pl,...pu);for(const sh of o.flat?[0]:[1,0]){gl.uniform1f(U.sh,sh);gl.uniform1f(U.al,o.al??1);gl.uniform2f(U.off,sh?3:0,sh?5:0);gl.drawArrays(gl.TRIANGLE_STRIP,0,V.length/4)}gl.bindVertexArray(null) };
const mix2=(a,b,k)=>[L(a[0],b[0],k),L(a[1],b[1],k)];
const wrap=(m,x,y,a,len,k)=>{ if(k<=0)return; const d=[Math.cos(a),Math.sin(a)],n=[-d[1],d[0]];for(let i=-1;i<2;i++){const f=(s_,b)=>ap(m,x+d[0]*(i*6.2+b)+n[0]*s_*len/2,y+d[1]*(i*6.2+b)+n[1]*s_*len/2);cord([f(-1,-1),f(-.4,2.4),f(.4,2.4),f(1,-1)],2.7,{al:k,n:5,flat:1})} };
// the next life: under the bridge, half of the ring is stone and half of it is water
const RS=()=>1+.16*sm(43.4,45.6,t), RY=()=>Y0+14*sm(43.4,45.6,t), WY=()=>RY()+5, UMZ=.74, UMX=()=>X0+16-165*(1-sm(44.2,47.4,t)), stp=()=>1-sm(46.9,47.7,t), hands=()=>[UMX()-42*UMZ,WY()-(128+3*Math.abs(Math.sin(T*3.4))*stp())*UMZ];
const C_=[[.47,.31],[.36,.475],[.19,.525],[.02,.50],[-.18,.42],[-.39,.25],[-.565,.02]];
const thread=()=>{ if(t<.25)return; const mb=mul(D,MA),mg=mul(D,MG),b0=u2(.425,.152),g0=u2(-.532,-.172),BW=ap(mb,...b0),WW=ap(mg,...g0),um=UMB,tip=ap(um,450,616),hd=hands(),wt=[hd[0]+6*Math.sin(T*1.3),2*WY()-hd[1]];
 const k0=tq<0?0:1,kc=sm(7.4,9.3,t),kd=sm(42.5,45.0,t),top=(q_=>[q_[0]+130*Math.sin(Math.PI*k0),q_[1]])(mix2([tip[0]-30,-90],BW,k0)),E=mix2(top,hd,kd),B=mix2(mix2(tip,WW,kc),wt,kd),P=[E],tt=sep;
 for(let i=0;i<7;i++){const u=(i+1)/8,sl=Math.sin(Math.PI*u),hang=[L(top[0],tip[0],u)+sl*(46*Math.sin(u*5.2+T*.55)+16*Math.sin(T*.9+u*3)),L(top[1],tip[1],u)+26*sl],sw=(1-.7*tense)*(5+16*win(41.6,42.6,44,45.4)),cc_=wpt(...C_[i]),lo=[cc_[0]+sw*sl*Math.sin(T*1.2+u*5),cc_[1]+sw*sl*Math.cos(T*1.05+u*4)+4*beat*sl],st=[L(BW[0],WW[0],u)+2.4*sl*Math.sin(T*7+u*8),L(BW[1],WW[1],u)+sl*(16+2.4*Math.sin(T*6.3+u*9))],en=[L(hd[0],wt[0],u)+sl*(16*Math.sin(u*7.4+T*1.1)),L(hd[1],wt[1],u)];P.push(mix2(mix2(hang,mix2(lo,st,tt),kc),en,kd))}
 P.push(B); const pa=sm(15.3,16.2,A)*(1-sm(T0-.1,T0+.5,t))+win(37.6,38.4,40.6,41),dr=win(22.0,22.5,25.2,25.8),u=Math.max(0,A-14.6),v=Math.max(0,t-37),ph=dr>0?TAU*(t-22)*1.0:t>30?TAU*(.40*v+.055*v*v):TAU*(.42*u+.105*u*u);if(tl()<1)for(let i=0;i<P.length;i++)P[i]=mix2(bez(tend(),[tend()[0]-72,tend()[1]+52],[tip[0]-150,tip[1]+176],tip,i/(P.length-1)),P[i],tl());cord(P,3.1,{pulse:[ph,dr>0?3000:330*DS,Math.max(pa,dr)],al:1-.45*sm(47.4,48.6,t)*0});
 wrap(mb,...b0,-.30,27,sm(3.5,4,t)*(1-sm(42.8,43.8,t)));wrap(mg,...g0,-1.18,25,sm(8.9,9.6,t)*(1-sm(42.2,43,t)));
 const kh=sm(45.2,46,t);if(kh>0)wrap(I,hd[0],hd[1],1.45,26,kh) };
let UMB=I;
// the warmth waiting in his back
const dot=()=>{ const on=win(9.6,10.6,FT-.9,FT-.5);if(on>0){const p=wpt(...fpt(FP.s0-.066));put(S.by.dot,p[0],p[1],0,.40*DS*on*(1+.07*Math.sin(T*2.1)))} };
// the officer's brush draws one red circle round them: a sentence, and a ring. later it comes back for one stroke more
const RA=()=>sm(10.1,13.2,t), rim=th=>{const a=(((th-34)%360)+360)%360,r=RR*DS*(1.115+.012*Math.sin((a*.5+30)*Math.PI/180)+.02*a/360),q=th*Math.PI/180;return[X0+r*Math.sin(q),Y0-r*Math.cos(q)]};
const RM_=()=>mul(mul(tr(X0,RY()),sc(DS*RS()*(1+.004*Math.sin(T*.8)),DS*RS()*(1+.004*Math.sin(T*.8)))),tr(-CX,-CY));
const ring=()=>{ if(t<10.1)return; const k=RA(),m=RM_(),bk=sm(46.6,48.8,t);if(bk<1)lay(S.by.ring,m,{bias:-.5,al:1-.0*sep,mix:.92*red,shade:[.93,.77,.50],...(k<1?{swp:[32,1,k*372+2,9]}:bk>0?{swp:[34,-1,(1-bk)*372,8]}:{})});if(bk>0)lay(S.by.bring,m,{bias:-.6,...(bk<1?{swp:[34,1,bk*372+2,6]}:{})}) };
const slvAt=(p,rot,k,z=.60)=>{ const lift=1-k,m=mul(mul(tr(p[0]+430*lift,p[1]-360*lift),mul(rt(rot+.04*Math.sin(T*1.3)),sc(z,z))),tr(-452,-540)),o={bias:-.4,rv:[640,440,335,190]};lay(S.by.slv,m,{...o,al:sm(0,.25,k),fl:[620,440,10]});lay(S.by.brs,m,{bias:-.6,al:sm(0,.2,k)}) };
const officer=()=>{ const k=win(9.0,10.1,13.1,14.4);if(k>0)slvAt(rim(34+356*RA()),(-21+356*RA())*Math.PI/180,k);
 const j=win(24.9,25.7,26.5,27.3);if(j>0){const a=sm(25.8,26.4,t),p=a<.5?mix2([.56,.215],[.592,.475],a*2):mix2([.592,.475],[.85,.16],a*2-1);slvAt(her(...p),.62,j)} };
// rain in thin ink. in the end it falls on the bridge and not on them
const deck=x=>RY()-329*(.62+.80*Math.exp(-Math.pow((x-450)/329,2)));
const wet=()=>{ if(rain<.01)return; const g=S.by,cu=t>43;for(let i=0;i<210;i++){const z=.35+.95*R(i+2)*R(i+3),v=1500+900*z,q=(T*v/2100+R(i+7))%1,n=Math.floor(T*v/2100+R(i+7)),y=-240+q*2100,x=R(i*2.3+n*1.7)*1060-60-y*.05,len=110*z*1.5;if(y>1180+R(i*1.3+n)*300*z)continue;if(cu&&y+len>deck(x)-44&&sm(44,45,t)>.5)continue;put(g.drop,x,y,.05,.8+z*.7,z*1.5,{al:rain*(.20+.42*z)})}
 for(let i=0;i<26;i++){const l=.8+.5*R(i+5),q=(T/l+R(i))%1,n=Math.floor(T/l+R(i)),d=R(i*3+n*7.1),y=1130+d*330,z=(.25+.7*d)*(.25+.9*q);put(g.ripple,R(i*5+n*3.3)*900,y,0,z,z,{al:rain*.5*(1-q)*sm(0,.1,q)})} };
// his umbrella, half rose and half blue, one corner trodden flat
const UY=1262,UX=636; const yellow=()=>{const ty=Math.max(t,el>0?Math.min(4.4,S0+el):0); if(ty>6.6)return; const g=S.by,k=sm(4.5,6.2,ty),q=Math.min(1,Math.max(0,(ty-.25)/1.25)),dn=q<1?q*q:1,bo=q<1?0:Math.exp(-(ty-1.5)*3.2)*Math.abs(Math.sin((ty-1.5)*8))*22,y=L(-220,UY,dn)-bo,a=L(-1.5,-.34,sm(0,1,q))+(q<1?.25*Math.sin(ty*5):.02*Math.sin(T*.9)),x=UX+90*(1-dn);
 if(q>=1){put(g.ripple,UX+6,UY+16,0,1.25,.7,{al:.75*(1-k)});for(let i=0;i<3;i++){const e=(ty-1.5-i*.22)/1.5;if(e>0&&e<1)put(g.ripple,UX+6,UY+16,0,.8+3.6*e,.6+2*e,{al:.8*(1-e)})}}
 UMB=mul(mul(tr(x,y),mul(rt(a),sc(.52,.52))),tr(-450,-800));lay(g.umY,UMB,{cut:q>=1?-(UY+20):0,bias:-.6,...(k>0?{dis:k}:{})}) };
const ptl=(i,x,y,a,z,al,b=-.6)=>lay(S.by[i%2?'lb':'lr'],mul(mul(tr(x,y),rt(a)),mul(sc(z*(i%2?1.3:1.2),z*(.45+.55*Math.abs(Math.sin(T*1.1+i)))),tr(-450,-1030))),{al,bias:b});
const GP=[[.80,-.30],[.86,.08],[.76,.48],[.50,.80],[.10,.80],[-.30,.55],[.20,-.20],[.30,.36],[-.30,.10],[-.55,-.22],[.62,-.60],[.52,.0],[-.1,.6],[.3,.7]];
// he throws himself at the dream: thrown back twice, let in the third time
const SW=[[4.5,0],[5.95,.93],[6.5,.50],[7.08,.95],[7.6,.58],[8.9,1],[60,1]];
const carry=()=>{ if(t>4.4&&t<10){for(let i=0;i<130;i++){const lag=R(i+2)*.42,e=key(SW,t-lag),a0=sm(4.5+lag,4.9+lag,t)*(1-sm(8.7+lag,9.5+lag,t));if(a0<=0)continue;const p=wpt(...GP[i%14]),far=(1-e)*(.35+.9*R(i+4)),an=4+R(i)*3+t*.5,r=330*far*Math.min(1,e*2.2);ptl(i,L(UX+(R(i+8)-.5)*90,p[0],e)+r*Math.cos(an)+(R(i+21)-.5)*46,L(UY-20,p[1],e)-r*.6*Math.sin(an)+(R(i+22)-.5)*46,an*2+i,.055+.065*R(i+6),a0)}
  for(const h of[5.98,7.10]){const o=him(-.05,.05);for(let j=0;j<3;j++){const q=(t-h-j*.10)/.95;if(q>0&&q<1)lay(S.by.wave,mul(mul(tr(...o),sc(.35+1.05*q,.35+1.05*q)),tr(-450,-800)),{al:.75*(1-q)*(1-q)})}}}
 if(t>41.3&&t<46.6)for(let i=0;i<170;i++){const q=(t-41.3-R(i+2)*1.8)/2.9;if(q<=0||q>=1)continue;const p=wpt(...GP[i%14]),e=q*q;ptl(i,p[0]+(R(i+8)-.5)*90+e*(120+R(i)*380)+24*Math.sin(q*6+i),p[1]+(R(i+9)-.5)*70-e*(320+R(i+4)*520)-16*q,i+q*(3+3*R(i+1)),(.05+.085*R(i+6))*(1+.5*e),sm(0,.1,q)*(1-sm(.62,1,q)),e>.4&&i%6==0?1:-.6)} };
// it breaks: rings of water from the heart of the flower, drops, petals
const burst=()=>{ const g=S.by,o=wpt(...FC); if(c2>=0)for(let i=0;i<6;i++){const q=(c2-i*.17)/2.3;if(q>0&&q<1)lay(g.wave,mul(mul(tr(o[0],o[1]),sc(.25+3.9*q,.25+3.9*q)),tr(-450,-800)),{al:.75*(1-q)*(1-q),mix:1,shade:[.95,.83,.62]})}
 if(c<0)return; for(let i=0;i<8;i++){const q=(c-i*.17)/2.3;if(q>0&&q<1)lay(g.wave,mul(mul(tr(o[0],o[1]),sc(.25+3.9*q,.25+3.9*q)),tr(-450,-800)),{al:.75*(1-q)*(1-q),mix:i%2?1:0,shade:[.30,.52,.57]})}
 if(c<3)for(let i=0;i<54;i++){const q=(c-R(i)*.55)/(1.1+R(i+9)*.9);if(q<=0||q>=1)continue;const a=R(i+3)*TAU,vx=Math.cos(a)*(240+R(i+7)*420),vy=Math.sin(a)*(240+R(i+7)*420)-120,x=o[0]+vx*q,y=o[1]+vy*q+520*q*q,z=.10+.20*R(i+11)*R(i+12);put(g.rain,x,y,Math.atan2(vy+1040*q,vx)-Math.PI/2,z,z*1.25,{al:sm(0,.08,q)*(1-sm(.7,1,q)),mix:.75,shade:[.42,.60,.64]})}
 if(c<4)for(let i=0;i<60;i++){const q=(c-R(i)*.9)/(1.8+R(i+9)*1.3);if(q<=0||q>=1)continue;const e=1-Math.pow(1-q,2.4),a=R(i+3)*TAU+e*.9*(R(i+5)>.5?1:-1),r=250+e*(260+R(i+7)*560);ptl(i,X0+r*Math.cos(a)*.86,Y0+r*Math.sin(a)+60*e*e,i+q*4,.05+.10*R(i+6),sm(0,.12,q)*(1-sm(.6,1,q)))}
 if(c>1)for(let i=0;i<40;i++){const q=(c-1-R(i+1)*1.2)/2.6;if(q<=0||q>=1)continue;ptl(i+3,X0+(R(i+21)-.5)*820+60*Math.sin(q*5+i),200+R(i+31)*500+q*900,i+Math.sin(q*7+i),.06+.10*R(i+51),sm(0,.1,q)*(1-sm(.75,1,q)))} };
// two backs under one black umbrella. in the water the thread is still tied
const next=()=>{ if(t<43.4)return; const g=S.by,bk=sm(43.5,45.7,t),m=RM_(),mir=mul(tr(0,2*WY()),sc(1,-1));
 lay(g.brg,m,{al:.96,bias:-.6,...(bk<1?{rv:[450,210,bk*820,120]}:{})});lay(g.brg,mul(mir,m),{al:.17*sm(44.6,46,t),rip:.004,cut:WY(),bias:0});lay(g.water,m,{al:.9*sm(44.4,45.8,t)});
 const k=1-sm(44.4,45.8,t),w=stp(),st=T*3.4,x=UMX(),o=k>0?{rv:[430,1140,(1-k)*400,50]}:{},q=(l,dy,a,px,py)=>{const f=mul(mul(tr(x,WY()+dy),sc(UMZ,UMZ)),mul(tr(-450,-1270),about(px,py,a)));lay(l,f,{bias:-.7,...o});lay(l,mul(mir,f),{bias:-.2,...o,al:.34*(1-k),rip:.007,cut:WY()+2})};
 q(g.p_he,-3*Math.abs(Math.sin(st))*w,.010*Math.sin(st)*w,478,1270);q(g.p_her,-3*Math.abs(Math.cos(st))*w,.014*Math.cos(st)*w+.012,366,1270);q(g.p_hair,-3*Math.abs(Math.cos(st))*w,.014*Math.cos(st)*w+.05*sm(46.4,47.6,t),366,1180);q(g.p_um,-2*Math.abs(Math.sin(st))*w,.010*Math.sin(st*.5)-.03,440,1150) };
// the little dog made of beads leaves his back and goes with them
const dog=()=>{ if(t<42.4||t>47.2)return; const l=S.by.m0,a=wpt(...MEM[0]),h=hands(),q=sm(42.6,45.6,t),e=q*q*(3-2*q),x=L(a[0],h[0]+20,e)-70*Math.sin(Math.PI*e),y=L(a[1],h[1]+2,e)-60*Math.sin(Math.PI*e),z=DS*L(1,.30,e),o=u2(...MEM[0]);lay(l,mul(mul(tr(x,y),mul(rt(.5*Math.sin(Math.PI*e)),sc(z,z))),tr(-o[0],-o[1])),{al:sm(42.4,42.7,t)*(1-sm(46.2,47,t)),bias:-.6,mix:sm(42.5,43.2,t),shade:[.14,.155,.165]}) };
// the title: tq is its own time
let tq=99,el=0,TAIL=[0,0];const S0=1.5,WR=3.2,CYC=S0+WR+3.7+LOOP-S0,tl=()=>tq<0?1-sm(-WR-.1,-WR+1.1,tq):sm(5.0,6.8,tq),titled=()=>tq>-WR&&tq<6.2,tend=()=>flow(TAIL[0],TAIL[1],0),bez=(a,b,c,d,u)=>{const v=1-u,f=i=>v*v*v*a[i]+3*v*v*u*b[i]+3*v*u*u*c[i]+u*u*u*d[i];return[f(0),f(1)]};
// the title is one line of ink. it hangs and drifts; then it is drawn out through its own tail and becomes the thread
let LN=null,LT=null;
const pull=()=>{if(tq<0){const k=Math.min(1,Math.max(0,(tq+WR-.7)/(WR-.8)));return 1-k*k*(3-2*k)}const k=Math.min(1,Math.max(0,(tq-2.4)/2.9));return k*k*(3-2*k)}, loose=()=>1+.9*sm(2.4,3.8,tq);
const flow=(x,y,f)=>{const A=loose();return[x+A*(4.2*Math.sin(y*.0085+T*.95)+2.2*Math.sin(y*.021-T*.7+x*.006)+f*(9*Math.sin(T*1.15+y*.013+x*.02)+4*Math.sin(T*.8+x*.05))),y+A*(2.6*Math.sin(x*.0105+T*.75)+f*3*Math.sin(T*.9+x*.017))]};
const LP=(()=>{const p=mk(`#version 300 es
in vec2 a; in vec3 b; out vec3 q; void main(){ q=b; gl_Position=vec4(a.x/450.-1.,a.y/750.-1.,0.,1.); }`,`#version 300 es
precision highp float; in vec3 q; out vec4 o; void main(){ float e=abs(q.x),w=max(fwidth(q.x),1e-4),c=clamp((1.-e)/w+.5,0.,1.)*q.z; o=vec4(c,c*q.y,0.,1.); }`);const va=gl.createVertexArray(),vb_=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vb_);for(const[n,k,o]of[['a',2,0],['b',3,8]]){const l=gl.getAttribLocation(p.p,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,k,gl.FLOAT,false,20,o)}gl.bindVertexArray(null);return{...p,va,vb:vb_}})();
let LV=null;
const inkline=()=>{ const TS=Math.min(1.5,1.3*W/900),w0=Math.round(900*TS),h0=Math.round(1500*TS);if(!LT||LT.w!==w0){if(LT){gl.deleteTexture(LT.x);gl.deleteFramebuffer(LT.f)}LT=target(w0,h0);gl.bindTexture(gl.TEXTURE_2D,LT.x);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}
 const n_=LN.s.reduce((s_,s)=>s_+s.p.length+2,0);LV=LV||new Float32Array(n_*10);let k=0;const V=LV,p=pull(),tp=.10,e0=-tp+p*(1+tp),mn=.5/TS;
 const pt=(x,y,nx,ny,h,rd,al)=>{for(const s of[-1,1]){V[k++]=x+nx*h*s;V[k++]=y+ny*h*s;V[k++]=s;V[k++]=rd;V[k++]=al}};
 for(const s of LN.s){const P=s.p,n=P.length,X=s.x||(s.x=new Float32Array(n)),Y=s.y||(s.y=new Float32Array(n));for(let i=0;i<n;i++){const u=i/(n-1),v=flow(P[i][0],P[i][1],s.f[0]*Math.pow(1-u,2.2)+s.f[1]*Math.pow(u,2.2));X[i]=v[0];Y[i]=v[1]}
  for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1),dx=X[b]-X[a],dy=Y[b]-Y[a],l=Math.hypot(dx,dy)||1,w=P[i][2]*(e0<=-tp?1:sm(e0,e0+tp,P[i][3])),h=Math.max(mn,w)+.25/TS,al=Math.min(1,w/mn),rd=s.red?sm(s.red[0],s.red[1],i/(n-1)):0,nx=-dy/l,ny=dx/l;if(i==0)pt(X[0],Y[0],nx,ny,0,rd,0);pt(X[i],Y[i],nx,ny,h,rd,al);if(i==n-1)pt(X[i],Y[i],nx,ny,0,rd,0)}}
 gl.bindFramebuffer(gl.FRAMEBUFFER,LT.f);gl.viewport(0,0,w0,h0);gl.colorMask(true,true,true,true);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.blendEquation(gl.MAX);gl.useProgram(LP.p);gl.bindVertexArray(LP.va);gl.bindBuffer(gl.ARRAY_BUFFER,LP.vb);gl.bufferData(gl.ARRAY_BUFFER,V,gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLE_STRIP,0,k/5);gl.bindVertexArray(null);gl.blendEquation(gl.FUNC_ADD);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,LT.x);gl.generateMipmap(gl.TEXTURE_2D);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo.a.f);gl.viewport(0,0,W,H);cover(0) };
const PL=(()=>{const p=mk(`#version 300 es
in vec2 a; uniform mat3 view; out vec2 q; void main(){ q=a; vec3 c=view*vec3(a,1.); gl_Position=vec4(c.xy,0.,1.); }`,`#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform sampler2D s; uniform vec4 dc,lt; uniform vec3 ink,pap,red; uniform float md,al,px;
void main(){ vec2 uv=q/vec2(900.,1500.); vec4 c=textureLod(s,uv,0.); if(uv.y>1.||(md>2.5&&textureLod(s,uv,3.).r<.001)||(md>3.5&&length(q-dc.xy)>dc.z+6.)||(md<2.5&&length(q-dc.xy)>dc.z+6.))discard; vec2 b=vec2(0.); float w=0.; for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float g=exp(-.5*float(i*i+j*j)/.9);b+=g*textureLod(s,uv+vec2(float(i),float(j))*2.1/vec2(900.,1500.),1.).rg;w+=g;} b/=w;
 float m=uv.y>1.?0.:max(c.r,smoothstep(.44,.60,b.r)),rd=clamp(b.g/max(b.r,.02),0.,1.); vec2 d=q-dc.xy; float th=atan(d.y,d.x),R=dc.z+dc.w*(sin(th*7.+1.)*.5+sin(th*17.+2.6)*.35+sin(th*41.)*.22),D=smoothstep(px,-px,length(d)-R); vec2 e=q-lt.xy; float te=atan(e.y,e.x); D*=1.-smoothstep(px,-px,length(e)-lt.z-dc.w*(sin(te*23.)*.5+sin(te*51.+1.)*.3))*step(1.,lt.z);
 vec4 k; if(md<.5)k=vec4(0.,0.,0.,D*m); else if(md<1.5)k=(vec4(ink,1.)*(1.-m)+vec4(mix(pap,red,rd),1.)*m)*D; else if(md<2.5)k=vec4(pap,1.)*D*m*(1.-rd); else if(md<3.5)k=vec4(mix(pap,red,rd),1.)*m*(1.-D); else if(md<4.5)k=vec4(mix(ink,red,rd),1.)*m*D; else k=vec4(red,1.)*m*D*rd; o=k*al; }`);const va=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-200,-200,1100,-200,-200,1800,1100,1800]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);return{...p,va}})();
const line=(md,o={})=>{gl.useProgram(PL.p);gl.bindVertexArray(PL.va);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,LT.x);const u=PL.u;gl.uniform1i(u.s,0);gl.uniformMatrix3fv(u.view,false,view);const g_=tq<0?sm(-WR+.1,-WR+1.9,tq):1;gl.uniform4f(u.dc,X0,Y0,284*g_*(2-g_)-(1-Math.min(1,g_*30))*20,1.6+9*(1-g_)*g_);gl.uniform4f(u.lt,...(o.lt||[0,0,0,0]));gl.uniform3f(u.ink,...(o.ink||[.060,.072,.082]));gl.uniform3f(u.pap,...(o.pap||[.93,.905,.87]));gl.uniform3f(u.red,...[.70,.15,.115]);gl.uniform1f(u.md,md);gl.uniform1f(u.al,o.al??1);gl.uniform1f(u.px,.55*900/W+.25);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindVertexArray(null)};
const alphaOnly=f=>{gl.colorMask(false,false,false,true);f()};
const TP=[]; const touch=()=>{ for(let n=TP.length-1;n>=0;n--){const p=TP[n],a=T-p.t;if(a>3||a<0){TP.splice(n,1);continue}put(S.by.ripple,p.x,p.y,0,.4+a*1.6,undefined,{al:.8*(1-sm(0,1.8,a))});for(let i=0;i<9;i++){const q=(a-i*.05)/(1.7+R(i+p.n));if(q<=0||q>=1)continue;const an=-1.57+(R(i*3+p.n)-.5)*2.6,r=(1-(1-q)*(1-q))*(70+R(i+p.n*2)*170);ptl(i+p.n,p.x+r*Math.cos(an)+12*Math.sin(q*5+i),p.y+r*Math.sin(an)+70*q*q,i+q*4,.05+.06*R(i+p.n+4),sm(0,.1,q)*(1-sm(.55,1,q)))}} };
const frame=()=>{
 gl.bindFramebuffer(gl.FRAMEBUFFER,fbo.a.f);gl.viewport(0,0,W,H);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 cover(1);lay(S.by.bg);if(red>0)lay(S.by.bg,I,{mix:.90,shade:[.655,.150,.115],...(red<1?{rv:[X0,Y0,red*1500,260]}:{})});fog(1180,420,.42*(1-.8*red),.05,.55*(1-.8*red));gl.colorMask(false,false,false,true);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);cover(0);
 const hl=Math.max(.16*win(2.4,4.2,42.7,44),gk)*(1-.92*red)*(1-sep);if(hl>0)lay(S.by.halo,mul(mul(tr(X0,Y0),sc(DS,DS)),tr(-CX,-CY)),{al:hl*(1-.45*s),bias:.5});
 wet();cover(1);yellow();cover(0);if(t>43.4)next();cover(1);if(tq>3)pair();cover(0);if(titled()){inkline();const e=sm(3.9,6.0,tq),lt=[X0+600*(1-e)*.93,Y0+600*(1-e)*.36,304,0],A={lt};cover(1);line(1,A);cover(0);line(3,{lt,pap:[.060,.072,.082]});alphaOnly(()=>line(3,{lt,al:.28}));cover(0)}ring();hollow();if(t<43.4)thread();dot();fish('out');carry();burst();if(t>=43.4)thread();dog();cover(1);officer();cover(0);touch();fog(1500,240,.5*(1-.8*red),0,.5*(1-.8*red));
 const wh=c<0?.12*sm(.9,1,s)+(c2>=0?.34*sm(0,.2,c2)*(1-sm(.3,1.6,c2)):0):Math.max(0,.62*sm(0,.25,c)*(1-sm(.35,2,c))), vl=Math.max(1-sm(0,.7,t),sm(LOOP-1.1,LOOP-.05,t));
 cover(1);gl.disable(gl.BLEND);gl.useProgram(PB.p);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(PB.u.s,0);gl.viewport(0,0,fbo.b.w,fbo.b.h);
 const pass=(x,q,dx,dy)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,q);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform2f(PB.u.d,dx,dy);draw()},z=Math.min(1.2,.12+.88*W/1170),w=1.5*z/fbo.b.w,h=1.5*z/fbo.b.h;
 pass(fbo.a.x,fbo.b.f,w,0);pass(fbo.b.x,fbo.c.f,0,h);pass(fbo.c.x,fbo.b.f,w*2.4,0);pass(fbo.b.x,fbo.c.f,0,h*2.4);
 const r=.03*rain,fc=hex(S.page),bz=sm(43.6,45.4,t),sk=sm(.05,1.1,t)*(1-sm(LOOP-1.05,LOOP-.12,t)),z_=1+.35*wh;
 film.run(fbo.a.x,fbo.c.x,W,H,{t:still?0:T,st:1-.15*rain-.38*dusk,gm:[(1-r*1.6)*(1-.36*dusk)*z_,(1-r)*(1-.30*dusk)*z_,(1-r*.8)*(1-.22*dusk)*z_],fc,vl,wv:[W/DP/VX,-OX/VX,H/DP/VX,-OY/VX],lt:[X0,L(Y0,820,bz*(1-sm(LOOP-1.1,LOOP-.02,t))),700,.24*(1+.2*red)],hz:L(1125,WY(),bz),wl:(1-.55*dusk)*(1-.35*red)*sk,sk,gw:1-.3*dusk,rf:.9*(1-sm(43.2,43.9,t)),bk:1-.45*dusk});
};
// the clock. with reduced motion it rests on the open flower and only runs while a finger is down
let clock=still?17.8+S0+WR+3.7-S0:S0+WR;
const upd=dt=>{ if(!still||down){T+=dt;clock=(clock+dt)%CYC} run(clock) };
let last=0;const tick=ms=>{const dt=Math.min(.05,(ms-last)/1000||0);last=ms;if(S){upd(dt);frame()}requestAnimationFrame(tick)};
const load=async()=>{const j=await(await fetch('tai.json')).json(),ttl=await(await fetch('tai_line.json')).json();LN=ttl;TAIL=ttl.tail;j.by={};await Promise.all(j.layers.map(async l=>{l.t=tex(await createImageBitmap(new Blob([Uint8Array.from(atob(l.src),c=>c.charCodeAt(0))],{type:'image/webp'}),{premultiplyAlpha:'premultiply'}),true);l.src='';j.by[l.id]=l}));return j};
let tn=0,lp=[-99,-99];const drop=e=>{const b=cv.getBoundingClientRect(),x=(e.clientX-b.left-OX)/VX,y=(e.clientY-b.top-OY)/VX;if(Math.hypot(x-lp[0],y-lp[1])<60)return;lp=[x,y];TP.push({x,y,t:T,n:tn=(tn+7)%97});if(TP.length>14)TP.shift()};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);down=true;lp=[-99,-99];drop(e)});cv.addEventListener('pointermove',e=>{if(down)drop(e)});for(const k of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(k,()=>down=false);cv.addEventListener('contextmenu',e=>e.preventDefault());
const obs=new ResizeObserver(size);size();obs.observe(cv);
const run=x=>{x%=CYC;tq=x-S0-WR;el=Math.max(0,x-S0);const q=tq;story(x<S0?x:S0+(q<3.2?0:q<4.2?(q-3.2)*(q-3.2)/2:q-3.7));wind=.2};
window.__at=async x=>{S=S||await load();T=x+20;run(x);frame();gl.finish()};
if(!/noloop/.test(location.hash))load().then(j=>{S=j;cv.style.opacity=1;requestAnimationFrame(tick)});
}
