{
// night. one light, one shadow: the shadow can only be seen where it covers the light. eclipse, the broken jade ring, the bead that fits, the return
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
const film=FILM(gl,{mk,tex,target,draw,NT,dark:true});
// only what is solid takes the light along its outline
const cover=k=>gl.colorMask(true,true,true,!!k);
const size=()=>{const b=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2.2);W=Math.max(8,Math.round(b.width*d));H=Math.max(8,Math.round(b.height*d));DP=d;cv.width=W;cv.height=H;
 for(const k in fbo){gl.deleteTexture(fbo[k].x);gl.deleteFramebuffer(fbo[k].f)}fbo={a:target(W,H),b:target(W>>2,H>>2),c:target(W>>2,H>>2)};film.size(W,H);
 const s=Math.max(b.width/900,b.height/1600);VX=s;OX=(b.width-900*s)/2;OY=(b.height-1600*s)/2;view=[2*s/b.width,0,0,0,-2*s/b.height,0,2*OX/b.width-1,1-2*OY/b.height,1]};
const lay=(l,m=I,o={})=>{gl.useProgram(P.p);const u=P.u;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,l.t);gl.uniform1i(u.s,0);gl.uniform4f(u.r,l.x,l.y,l.w,l.h);gl.uniformMatrix3fv(u.m,false,m3(m));gl.uniformMatrix3fv(u.view,false,view);
 gl.uniform4f(u.sw,o.amp||0,o.ph||0,o.len||1,0);gl.uniform4f(u.bd,l.ox||0,l.oy||0,o.bend||0,o.bend?l.len:0);const fv=o.fl||[0,0,0];gl.uniform4f(u.fl,fv[0],fv[1],fv[2],0);gl.uniform1f(u.gh,o.gh||0);gl.uniform1f(u.dis,o.dis||0);{const d=o.cc||[0,0,0];gl.uniform3f(u.cc,d[0],d[1],d[2]);const a=o.swp||[0,0,0,0],b=o.rv||[0,0,0,0];gl.uniform4f(u.swp,a[0],a[1],a[2],a[3]);gl.uniform4f(u.rv,b[0],b[1],b[2],b[3])}gl.uniform1f(u.rip,(o.rip||0)*900/l.w);gl.uniform1f(u.cut,o.cut||0);gl.uniform1f(u.t,T);gl.uniform1f(u.wind,wind);gl.uniform1f(u.al,o.al??1);gl.uniform1f(u.bias,o.bias||0);gl.uniform1f(u.mixs,o.mix||0);gl.uniform3fv(u.shade,o.shade||[.13,.17,.16]);draw()};
const fog=(y,h,z,w,al)=>{gl.useProgram(PG.p);const u=PG.u;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,NT);gl.uniform1i(u.s,0);gl.uniform4f(u.r,-60,-60,1020,1720);gl.uniformMatrix3fv(u.m,false,m3(I));gl.uniformMatrix3fv(u.view,false,view);gl.uniform4f(u.sw,0,0,1,0);gl.uniform4f(u.bd,0,0,0,0);gl.uniform4f(u.fl,0,0,0,0);gl.uniform4f(u.band,y,h,z,w);gl.uniform1f(u.t,T);gl.uniform1f(u.al,al);gl.uniform3fv(u.c1,hex(S.fog));gl.uniform3fv(u.c2,hex(S.fog2));draw()};
const CX=450,CY=640,RR=330,X0=450,Y0=690,DS=.86,R1=RR*DS,HOLD=1.4,LOOP=49.4+HOLD,TAU=Math.PI*2,GA=42*Math.PI/180;
const u2=(x,y)=>[CX+RR*x,CY+RR*y], about=(x,y,a,kx=1,ky=kx)=>mul(mul(tr(x,y),mul(rt(a),sc(kx,ky))),tr(-x,-y)), abu=(x,y,a,k=1)=>{const p=u2(x,y);return about(p[0],p[1],a,k)}, ap=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
const put=(l,x,y,a,zx,zy,o)=>lay(l,mul(mul(tr(x,y),mul(rt(a),sc(zx,zy??zx))),tr(-450,-800)),o);
const win=(a,b,c,d)=>sm(a,b,t)*(1-sm(c,d,t)), key=(K,x)=>{let i=0;while(i<K.length-2&&x>K[i+1][0])i++;return L(K[i][1],K[i+1][1],sm(K[i][0],K[i+1][0],x))};
const T0=18.8; // the last of the light goes out
let grow=0,JX=X0,JY=Y0,JK=1,DK=1,t=0,beat=0,clench=0,dk=0,cov=0,D=I,LD=I,la=1,ds=1,mo=0,rain=1,c=-1,MA=I,MG=I;
const story=x=>{ t=x<46.9?x:Math.max(46.9,x-HOLD); // the last picture stays a moment
 c=t>=T0&&t<T0+5?t-T0:-1; rain=1-sm(4.6,6.4,t)+sm(48.0,49.2,t); {const q=sm(47.9,49.2,t);JK=L(1,.0665,sm(47.7,49,t));JX=L(X0,470,q);JY=L(Y0,955,q)}
 const u=Math.max(0,t-12.1), env=sm(12.1,13.3,t)*(1-sm(T0-.75,T0-.5,t)); beat=env*Math.sin(TAU*(.55*u+.045*u*u)); clench=win(T0-.7,T0-.35,T0,T0+.07);
 // the dark comes out of the heart of the flower: further with every beat, and a little way back
 {const q=Math.min(1,Math.max(0,(t-15.0)/(T0-15.0)));dk=t<15.0?0:t<T0?Math.max(0,1.72*Math.pow(q,1.45)+.14*beat*sm(15.2,16.2,t)):t<T0+5?3:0;cov=Math.min(1,dk/1.8)}
 la=t<T0?sm(.5,2,t)*(1-.35*win(2.3,2.7,3,3.6)*tl()):t<T0+.2?1:t<24.2?0:1; ds=L(1,.775,sm(31.6,33,t)); grow=0;for(let i=0;i<7;i++)grow+=sm(33.1+i*.42,33.42+i*.42,t)/7;
 mo=key([[5.4,-2.05],[6.0,-1.42],[6.35,-2.0],[6.9,-1.05],[7.3,-1.75],[8.7,0],[60,0]],t);
 const br=Math.sin(T*1.05),k=DS*(1+.005*br+.020*beat-.018*clench+.012*win(26,27,31,32)*Math.sin(T*1.6)); DK=k*ds*JK; D=mul(mul(tr(JX,JY),mul(rt(.010*Math.sin(T*.5)),sc(DK,DK))),tr(-CX,-CY)); LD=mul(mul(tr(JX,JY),sc(DK,DK)),tr(-CX,-CY)) };
const wpt=(x,y)=>ap(D,...u2(x,y)), disc=()=>[JX,JY,RR*DK];
const light=()=>{ if(la<=0)return; const g=S.by,back=t>24&&t<27.4?{rv:[...u2(.02,.50),sm(24.2,26.6,t)**1.4*900+8,130]}:{},seven=win(33.1,33.5,36.0,36.4)*Math.max(0,Math.sin((t-33.1)*TAU/.42))*.30,old=sm(38.2,40.2,t)*(1-sm(42.8,44.4,t)),gl_=la*(.55+.25*sm(27,31,t)+seven-.25*old+.08*beat)*(t>24&&t<27.4?sm(24.6,27.2,t):1)*(1-sm(47.5,48.2,t));
 lay(g.glow,LD,{al:Math.min(1.4,gl_)*(1-.6*cov)});cover(1);
 const o={al:la,...back};lay(g.disc,LD,o);cover(1);const w=la*(1-.80*old)*(1-.52*win(10.0,12.0,T0,T0+.05));lay(g.lR,LD,{...o,al:w});lay(g.lB,LD,{...o,al:w});
 if(t>38&&t<44.4)lay(g.years,LD,{al:.9*(1-sm(42.8,44.2,t)),rv:[CX,CY,20+sm(38.2,40.6,t)*420,26]});cover(0) };
// him. ink on night: nothing of him shows except where he stands in the light
const MEM=[[26.9,-.665,-.40],[27.8,-.615,.60],[28.7,.10,-.60],[29.6,-.80,.06],[30.7,-.10,-.80]];
const embrace=()=>{ const g=S.by,cl=disc(),br=Math.sin(T*1.05),tight=t<20?sm(8,9.4,t):1,MO=tr((mo+.044*beat+.012*clench)*RR,(.10*mo+.034*beat+.010*clench)*RR),GB=tr(.020*beat*RR,.016*beat*RR); MG=mul(GB,abu(-.05,.12,.014*br+.035*(1-tight)+.055*beat-.05*clench));MA=mul(MO,abu(-.24,-.34,.012*br-.05*(1-tight)+.05*beat+.04*clench));
 const q=(l,m,o={})=>lay(l,mul(D,m),{bias:-.6,cc:cl,...o});
 if(t>5.2&&t<T0+.1){const fg=sm(7.9,8.9,t),ga=sm(8.2,9.2,t);q(g.gline,GB,{al:fg});q(g.body,MO);for(let i=0;i<5;i++)q(g['m'+i],MO,{al:.55+.45*Math.sin(T*1.3+i*1.9)**2});q(g.grip,MO,{al:ga*Math.min(1,.8+.3*beat+.3*clench)});if(ga>0)q(g.garm,MG,{al:ga});if(fg>0)q(g.ghead,mul(mul(GB,tr(-3*beat,3*beat)),abu(.2,-.02,-.014*br-.085*beat-.11*clench)),fg<1?{al:fg}:{});
  q(g.head,mul(MO,mul(tr(0,1.5*br),abu(.25,-.76,-.10*(1-tight)+.016*br+.06*beat+.05*clench))));q(g.sleeve,MA);q(g.hand,mul(MA,abu(.41,.15,.03*br+.05*beat)))}
 // afterwards he is only a stain in the light, and it goes out a little with each thing he forgets
 if(t>25.6&&t<32.4){const n=MEM.reduce((s_,m)=>s_+sm(m[0],m[0]+.7,t),0),p=win(25.6,26.7,31,32.3)*(.60-.085*n),ga=win(26,27,31.2,32.2);q(g.pale,I,{al:p});for(let i=0;i<5;i++)q(g['m'+i],I,{al:win(26,26.8,MEM[i][0],MEM[i][0]+.35)});q(g.gline,I,{al:ga});q(g.garf,MG,{al:ga});q(g.ghead,abu(.2,-.02,-.014*br),{al:ga})}
 // and at the end, inside the whole ring, all of him again
 if(t>44.5){const k=sm(44.5,45.9,t),MH=mul(tr(-.30*RR*(1-k),0),I),o={al:k};MA=mul(MH,MA);q(g.gline,I,o);q(g.body,MH,o);for(let i=0;i<5;i++)q(g['m'+i],MH,{al:sm(45.4+i*.12,45.9+i*.12,t)*(.72+.28*Math.sin(T*1.3+i*1.9))});q(g.grip,I,{al:sm(45.3,46,t)});q(g.garm,MG,o);q(g.ghead,abu(.2,-.02,-.014*br),o);q(g.head,mul(MH,abu(.25,-.76,.016*br)),o);q(g.sleeve,MA,o);q(g.hand,MA,o)} };
// a flower opens in the light, rose on one side and blue on the other; a black butterfly comes off his sleeve and goes to the heart of it
const FC=[.02,.50], BP_=[[8,34,190,1.0],[12,46,300,1.0],[16,58,400,1.02]];
const smooth=(P,x)=>{const n=P.length-1,s_=Math.max(0,Math.min(n-.0001,x*n)),i=Math.floor(s_),k=s_-i,a=P[Math.max(0,i-1)],b=P[i],c_=P[i+1],d=P[Math.min(n,i+2)];return[0,1].map(j=>.5*(2*b[j]+(c_[j]-a[j])*k+(2*a[j]-5*b[j]+4*c_[j]-d[j])*k*k+(3*b[j]-a[j]-3*c_[j]+d[j])*k*k*k))};
const bloom=part=>{ if(t<9.9||t>T0+2.5)return; const w=wpt(...FC),mv=.85*sm(15.4,18.5,t),X=L(w[0],X0,mv),Y=L(w[1],Y0,mv),g0=.34*sm(9.9,11.4,t)+.66*sm(11.6,T0-.6,t),g=(g0+.075*beat*Math.sqrt(g0))*(1-.05*clench)+(c>=0?.36*(1-Math.exp(-c*6))+.05*c:0),RD=Math.PI/180,off_=c>=0?sm(.6,2.4,c):0,
  PH=[L(168,38,sm(11.0,12.1,t))+82*sm(14.7,15.6,t)+13*beat+20*clench,L(168,20,sm(10.7,12.4,t))+10*beat+24*clench,L(170,4,sm(10.3,12.4,t))+7*beat+20*clench];
 for(let k=2;k>=0;k--){const[n,rho,len,wd]=BP_[k],f=Math.cos(PH[k]*RD),front=f<.05;if((part=='front')!==front)continue;
  for(let q=0;q<n;q++){const i=(q*2+(q*2>=n?1:0))%n,a=(i+.5+(k%2?.25:0))/n*TAU,left=Math.sin(a)<0,p=S.by[left?'lr':'lb'],wv=.03*Math.sin(T*.9+i*1.3+k),fi=Math.cos((PH[k]+5*Math.sin(T*.8+i*2.1+k))*RD),ln=len*g/300*fi*(left?1:1.06);
   lay(p,mul(mul(mul(tr(X,Y),rt(a+wv*.4)),mul(tr(0,-rho*g-190*off_*(.6+.8*R(i+k*7))),sc(wd*len*g/300*(left?1:1.12)*(1-.12*Math.abs(fi)),ln))),tr(-p.ox,-p.oy)),{al:sm(9.9,10.4,t)*(c>=0?1-sm(.7+.5*R(i+k*5),1.7+.6*R(i+k*5),c):1)*.97,bend:(wv+.05*beat*(left?-1:1))*.8,mix:front?.10:0,shade:left?[.66,.34,.31]:[.25,.46,.52]})}} };
const FLY=[[.42,.08],[.62,-.16],[.84,.04],[.78,.44],[.50,.78],[.22,.82],[.08,.68]];
const fly=where=>{ if(t<9.5||t>16.2)return; if((where=='in')!==(t>12.05))return; const q=Math.min(1,Math.max(0,(t-9.7)/2.55)),e=q*q*(3-2*q)*.4+q*.6,land=sm(12.0,12.6,t),p0=smooth(FLY,e),p1=smooth(FLY,Math.max(0,e-.03)),into=Math.max(0,Math.min(1.05,.12+.50*sm(12.5,15.0,t)+.46*beat+.5*sm(14.8,15.7,t))),h=[FC[0]+.075*(1-into),FC[1]+.215*(1-into)],p=[L(p0[0],h[0],land),L(p0[1],h[1],land)+(1-land)*.018*Math.sin(T*5.2)],w=wpt(...p),a0=Math.atan2(p0[1]-p1[1],p0[0]-p1[0])+Math.PI/2,a1=-.33,da=((a1-a0)%TAU+TAU*1.5)%TAU-Math.PI,a=q<.02?.9:a0+da*sm(11.3,12.3,t),
  th=L(.62+.55*Math.sin(T*8.2),.42-.40*beat+.08*Math.sin(T*1.6),land),z=L(.30,.80,sm(9.5,10.3,t))*(1-.12*land)*(1-.42*sm(14.7,15.9,t)),al=sm(9.5,9.9,t)*(1-sm(15.4,16.1,t)),o={al,bias:-.6,cc:disc()},m=mul(tr(...w),rt(a));
 for(const sd of[1,-1])lay(S.by.bfw,mul(mul(m,sc(z*sd*Math.max(.12,Math.cos(th)),z)),tr(-450,-806)),o);lay(S.by.bfb,mul(mul(m,sc(z,z)),tr(-450,-806)),o) };
// what comes out of the heart is the dark, and it is his. their two outlines go on in it
const umbra=()=>{ if(t<15.0||t>T0+5.4)return; const g=S.by,o=t<T0?{rv:[...u2(...FC),6+dk*RR,80]}:{},z=1-sm(T0+1.3,T0+2.7,t),H=tr((.044*beat+.012*clench)*RR,(.034*beat+.010*clench)*RR),B=tr(.020*beat*RR,.016*beat*RR);
 lay(g.umbra,LD,{al:1-sm(T0+2.4,T0+3.4,t),...o});lay(g.umd,mul(D,H),{al:z*.86,bias:-.5,...o});lay(g.uml,mul(D,B),{al:z*.95,bias:-.5,...o}) };
const PT_=(()=>{const p=mk(`#version 300 es
in vec2 a; in vec2 b; uniform mat3 view; uniform vec2 off; out vec2 q; void main(){ q=b; vec3 c=view*vec3(a+off,1.); gl_Position=vec4(c.xy,0.,1.); }`,`#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform float al,sh; uniform vec3 pl;
void main(){ float v=q.y,a=smoothstep(1.,.62,abs(v)),w=.5+.5*sin(q.x*.62+v*1.9),g=pl.z*pow(.5+.5*cos(q.x*.0262-pl.x),14.)*step(q.x,pl.y); vec3 c=mix(vec3(.56,.10,.075),vec3(.83,.21,.15),w*(1.-.35*v*v)); c=mix(c,vec3(1.,.62,.42),g); o=mix(vec4(c,1.),vec4(.03,.04,.05,1.)*.34,sh)*a*al; }`);const va=gl.createVertexArray(),vbf=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vbf);const la=gl.getAttribLocation(p.p,'a'),lb=gl.getAttribLocation(p.p,'b');for(const[l,o]of[[la,0],[lb,8]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,16,o)}gl.bindVertexArray(null);return{...p,va,vbf}})();
const cord=(P,w,o={})=>{ const V=[],n=P.length,m=o.n||12,pu=o.pulse||[0,0,0]; let u=0,px=null; const Q=[]; for(let i=0;i<n-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c_=P[i+1],d=P[Math.min(n-1,i+2)];for(let k=0;k<m;k++){const x=k/m,f=j=>.5*(2*b[j]+(c_[j]-a[j])*x+(2*a[j]-5*b[j]+4*c_[j]-d[j])*x*x+(3*b[j]-a[j]-3*c_[j]+d[j])*x*x*x);Q.push([f(0),f(1)])}}Q.push(P[n-1]);
 for(let i=0;i<Q.length;i++){const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;if(px)u+=Math.hypot(Q[i][0]-px[0],Q[i][1]-px[1]);px=Q[i];const g=pu[2]*Math.pow(.5+.5*Math.cos(u*.0262-pu[0]),14)*(u<pu[1]?1:0),h=w*(1+1.5*g);V.push(Q[i][0]-dy/l*h,Q[i][1]+dx/l*h,u,-1,Q[i][0]+dy/l*h,Q[i][1]-dx/l*h,u,1)}
 gl.useProgram(PT_.p);gl.bindVertexArray(PT_.va);gl.bindBuffer(gl.ARRAY_BUFFER,PT_.vbf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.DYNAMIC_DRAW);const U=PT_.u;gl.uniformMatrix3fv(U.view,false,view);gl.uniform3f(U.pl,...pu);for(const sh of o.flat?[0]:[1,0]){gl.uniform1f(U.sh,sh);gl.uniform1f(U.al,o.al??1);gl.uniform2f(U.off,sh?3:0,sh?5:0);gl.drawArrays(gl.TRIANGLE_STRIP,0,V.length/4)}gl.bindVertexArray(null) };
const wrap=(m,x,y,a,len,k)=>{ if(k<=0)return; const d=[Math.cos(a),Math.sin(a)],n=[-d[1],d[0]];for(let i=-1;i<2;i++){const f=(s_,b)=>ap(m,x+d[0]*(i*6.2+b)+n[0]*s_*len/2,y+d[1]*(i*6.2+b)+n[1]*s_*len/2);cord([f(-1,-1),f(-.4,2.4),f(.4,2.4),f(1,-1)],2.7,{al:k,n:5,flat:1})} };
const mix2=(a,b,k)=>[L(a[0],b[0],k),L(a[1],b[1],k)];
// the plain ring falls out of his pocket and lies in the water, on the end of the thread
const PX=560,PY=1236, ringAt=()=>{const ty=Math.max(t,Math.min(4.6,el>0?S0+el:0));const q=Math.min(1,Math.max(0,(ty-1.5)/1.0));return[L(470,PX,q),L(955,PY,q*q)-(ty>2.5?Math.exp(-(ty-2.5)*3.4)*Math.abs(Math.sin((ty-2.5)*8.5))*16:0),q]};
const C_=[[.47,.31],[.36,.475],[.19,.525],[.02,.50],[-.18,.42],[-.39,.25],[-.565,.02]];
const thread=()=>{ const g=S.by; if(t>.2&&t<T0+2.2){ const mb=mul(D,MA),mg=mul(D,MG),b0=u2(.425,.152),g0=u2(-.532,-.172),BW=ap(mb,...b0),WW=ap(mg,...g0),[rx,ry]=ringAt(),k1=sm(5,5.7,t),kc=sm(7.6,8.8,t),kd=sm(T0,T0+1.6,t),low=[X0+16,Y0+R1*.985],E=mix2([rx,ry-16],BW,k1),A=mix2(low,WW,kc),P=[E];
  for(let i=0;i<7;i++){const u=(i+1)/8,sl=Math.sin(Math.PI*u),taut=win(5.2,5.8,7.4,8.6),h=[L(E[0],A[0],u)+sl*(1-taut)*(30*Math.sin(u*5+T*.6)),L(E[1],A[1],u)+sl*(30*(1-taut)+3*Math.sin(T*9+u*9)*taut)],cc_=wpt(...C_[i]),lo=[cc_[0]+5*sl*Math.sin(T*1.2+u*5),cc_[1]+5*sl*Math.cos(T*1.05+u*4)+5*beat*sl],p=mix2(h,lo,kc);P.push([p[0]+kd*20*Math.sin(u*6+T),p[1]+kd*kd*(260+120*sl)])}
  P.push([A[0],A[1]+kd*kd*260]);const pu=sm(12.1,13.1,t)*(1-sm(T0-.5,T0,t)),u=Math.max(0,t-12.1),al=sm(.3,1.3,t)*(1-sm(T0+.2,T0+1.5,t));if(tl()<1)for(let i=0;i<P.length;i++)P[i]=mix2(bez(P[0],[P[0][0]+1,P[0][1]-18],[tend()[0]+3,tend()[1]+20],tend(),i/(P.length-1)),P[i],tl());cord(P,3.1,{al,pulse:[-TAU*(.55*u+.045*u*u),pu>0?2000:0,pu*.9]});wrap(mb,...b0,-.30,27,sm(8.4,8.9,t)*(1-sm(T0-.1,T0+.2,t)));wrap(mg,...g0,-1.18,25,sm(8.6,9.1,t)*(1-sm(T0-.1,T0+.2,t))) }
 // later it runs from his fading wrist to the small thing in the belly
 if(t>26.2&&t<31.9){const a=wpt(.425,.152),b=seedAt(),al=win(26.2,27,31,31.8),P=[];for(let i=0;i<=6;i++){const u=i/6,sl=Math.sin(Math.PI*u);P.push([L(a[0],b[0],u)+sl*(26+5*Math.sin(T*1.1+u*4)),L(a[1],b[1],u)+sl*(34+4*Math.cos(T*.9+u*3))])}cord(P,2.7,{al,pulse:[T*4.2,900,.45]})}
 if(t>45.4&&t<48.9){const mb=mul(D,MA),mg=mul(D,MG),b0=u2(.425,.152),g0=u2(-.532,-.172),al=sm(45.5,46.3,t)*(1-sm(47.6,48.1,t)),P=[ap(mb,...b0)];C_.forEach((p,i)=>{const q=wpt(...p);P.push([q[0]+3*Math.sin(T*1.2+i),q[1]+3*Math.cos(T*1.05+i)])});P.push(ap(mg,...g0));cord(P,2.7,{al});wrap(mb,...b0,-.30,27,al);wrap(mg,...g0,-1.18,25,al)} };
const rings=()=>{ const g=S.by; if(t<5.9){const[x,y]=ringAt();put(g.rg,x,y,.9*Math.sin(t*5)*sm(1.5,1.7,t)*(1-sm(2.3,2.7,t)),.34,.34*(t>1.5&&t<2.5?.35+.65*Math.abs(Math.cos((t-1.5)*Math.PI*2)):1),{al:1-sm(5.3,5.9,t)});const ty=Math.max(t,Math.min(5.4,el>0?S0+el:0));if(ty>2.5)for(let i=0;i<4;i++){const e=(ty-2.5-i*.24)/1.8;if(e>0&&e<1)put(g.ripple,PX,PY+14,0,.4+4.2*e,.4+2.4*e,{al:.9*(1-e)})}}
 if(t>.4&&t<6){const a=sm(.4,1.1,t)*(1-sm(4.6,6,t)),q=sm(.6,3.2,t);put(g.umk,L(452,236,q),L(1040,1190,q)+16*Math.abs(Math.sin(q*9))*(1-q)*-1,L(-.25,-2.15,q),.60,.60,{al:a*(tq<0?0:tl()),bias:-.5});put(g.ripple,236,1206,0,1.5,.7,{al:.5*a*sm(2.8,3.4,t)})} };
// jade: jue, broken, for parting; huan, whole, for coming back
const JM=(k=1)=>mul(mul(tr(X0,Y0),sc(DS*k,DS*k)),tr(-CX,-CY)), gap=(q=.925)=>[X0+Math.sin(GA)*R1*q,Y0-Math.cos(GA)*R1*q];
const jade=()=>{ const g=S.by; if(t>T0+.9&&t<27){const p=sm(T0+.9,T0+2.6,t);lay(g.jue,JM(),{bias:-.5,al:.96*(1-sm(25,26.6,t))*(1-.35*sm(23.2,24,t)),...(p<1?{swp:[48,1,p*372,7]}:{})})}
 if(t>32){const m=mul(mul(tr(JX,JY),sc(DS*JK,DS*JK)),tr(-CX,-CY)),al=sm(32.2,33.4,t);if(t>48.7)put(g.rg,JX,JY,0,.34,.34,{al:sm(48.7,49.1,t)});if(t<49.1)lay(g.jue,m,{bias:-.5,al:al*(1-sm(48.8,49.1,t))});if(t>42.9&&t<49)lay(g.plug,m,{bias:-.6,al:al*sm(43,43.9,t),...(t<43.9?{rv:[...u2(Math.sin(GA)*.925,-Math.cos(GA)*.925),sm(43,43.9,t)*90,20]}:{})})} };
// the child: a red point, then one small comma of ink, then the bead that fits the gap, for seven years
const seedAt=()=>{const p=wpt(.02,.50);return[p[0],p[1]+2*Math.sin(T*1.3)]}, dub=x=>{const q=x%1.15;return Math.exp(-Math.pow((q-.12)/.07,2))+.7*Math.exp(-Math.pow((q-.38)/.08,2))};
const child=()=>{ const g=S.by,G=gap(); if(t>21.9&&t<25.4){const q=sm(23.5,24.5,t),b=seedAt(),x=L(G[0],b[0],q)+60*Math.sin(Math.PI*q),y=L(G[1],b[1],q*q),z=sm(21.9,22.3,t)*(.62+.40*dub(t-22))*(1-.35*q);put(g.red,x,y,0,z,undefined,{al:1-sm(24.9,25.4,t)})}
 if(t>25&&t<33.5){const b=seedAt(),k=sm(32.2,33.1,t),n=MEM.reduce((s_,m)=>s_+sm(m[0]+.6,m[0]+1.1,t),0),z=(.20+.058*n)*sm(25,26,t)*(1+.05*dub(t)),e=k*k*(3-2*k),rt_=wpt(.03,.93),x=L(b[0],rt_[0],e),y=L(b[1],rt_[1],k*k);if(k<1){put(g.small,x,y,.5*Math.sin(T*.5)+3*e,z*(1-.45*e),undefined,{al:1-sm(.75,1,k),bias:-.4});put(g.red,x-2,y-5,0,.30*(1+.45*dub(t)),undefined,{al:.95*(1-sm(.7,1,k))})}}
 for(const[a,mx,my]of MEM){const q=(t-a)/1.05,i=MEM.findIndex(m=>m[0]==a);if(q>0&&q<1){const e=q*q*(3-2*q),p=wpt(mx,my),b=seedAt(),l=g['m'+i],o=u2(mx,my),z=DS*(1-.80*e),x=L(p[0],b[0],e)+50*Math.sin(Math.PI*e)*(i%2?1:-1),y=L(p[1],b[1],e)-30*Math.sin(Math.PI*e);lay(l,mul(mul(tr(x,y),mul(rt(1.2*e*(i%2?1:-1)),sc(z,z))),tr(-o[0],-o[1])),{al:1-sm(.75,1,q),bias:-.5})}}
 if(t>=35.5&&t<38.6){const w=sm(36.6,37,t)*(1-sm(37,37.1,t)),r=Math.max(0,t-37),gz=sm(35.5,36.1,t),a=GA+Math.min(1.35,r*r*1.6),rr=.925+.145*sm(0,.25,r),f=Math.max(0,r-.92);let x=X0+Math.sin(a)*R1*rr,y=Y0-Math.cos(a)*R1*rr;x+=f*160;y+=f*130+f*f*1500;put(g.bead,x+2*w*Math.sin(T*22),y,r*4.2,DS*gz*(1+.10*Math.sin(Math.PI*gz)+.02*Math.sin(T*1.6)),undefined,{bias:-.5})} };
// the empty sleeve comes, and there is a hand in it after all
const come=()=>{ if(t<39.8||t>45.2)return; const g=S.by,k=sm(39.9,41.4,t),out=sm(44.1,45.1,t),G=gap(),z=.64,sx=G[0]+112+250*(1-k)+3*Math.sin(T*.8),sy=G[1]-122-250*(1-k)+3*Math.sin(T),al=k*(1-out),hb=sm(41.0,42.2,t),hw=sm(41.3,42.3,t),m=mul(mul(tr(sx,sy),mul(rt(.02*Math.sin(T*.9)),sc(z,z))),tr(-612,-446)),dir=2.32,on=(u,v)=>ap(m,u,v);
 cover(1);lay(g.slv,m,{al:Math.min(1,k*2)*(1-out),bias:-.4,fl:[900,120,10]});cover(0);
 SP.forEach(([u,v],i)=>{const a=42.35+i*.16,q=sm(a,a+.35,t);if(q<=0)return;const l=g['m'+i],o=u2(MEM[i][1],MEM[i][2]),zz=DS*[.92,.80,1.0,.80,1.05][i]*(.6+.4*q),p=on(u,v);lay(l,mul(mul(tr(...p),mul(rt([.35,-.10,0,-.5,.4][i]),sc(zz,zz))),tr(-o[0],-o[1])),{al:q*(1-out),bias:-.6})});
 const W=[G[0]-80,G[1]+86],B=[sx-22,sy+24];
 if(hw>0){const d=110*(1-hw);put(g.hw,W[0]-d*.68,W[1]+d*.73,dir-Math.PI+.04*Math.sin(T*.9),.95,undefined,{al:Math.min(1,hw*1.6)*(1-out),bias:-.6})}
 if(hb>0)put(g.hb,B[0]+70*(1-hb),B[1]-75*(1-hb),dir+.04*Math.sin(T*1.1),1.02,undefined,{al:sm(0,.5,hb)*(1-out),bias:-.6});
 if(t>42.3){const s1=sm(42.3,43,t)*(1-out),c_=Math.cos(dir),s_=Math.sin(dir),a=[W[0]-c_*22,W[1]-s_*22],b=[B[0]+c_*30,B[1]+s_*30];wrap(I,...a,dir,30,s1);wrap(I,...b,dir,30,s1);cord([a,[a[0]+34,a[1]+42],[G[0]+44,G[1]+74],[G[0]+104,G[1]+18],b],2.7,{al:s1})} };
// everything he had forgotten comes alight again, on the cloth
const SP=[[668,300],[796,304],[738,206],[720,404],[822,204]];
// the small thing puts down a root and grows for seven years into a locust tree. it stoops as he stoops
const RT=()=>u2(.03,.95);
const TRK=[[.02,.93],[-.12,.83],[-.38,.64],[-.565,.36],[-.625,.05],[-.56,-.24],[-.39,-.50],[-.14,-.675],[.13,-.725],[.34,-.665]];
const size7=()=>.34+.66*Math.pow(grow,1.15), TM=()=>{const[a,b]=RT();return mul(D,about(a,b,.006*Math.sin(T*.9),size7()))};
const tree=()=>{ if(t<32.9||t>46.2)return; const g=S.by,[a,b]=RT(),out=sm(44.6,45.9,t),bare=sm(38.2,40.1,t)*(1-sm(43.0,44.1,t)),q=TM(),up=Math.min(1,grow*1.75),rad=14+up*800,o=out>0?{dis:out}:up<1?{rv:[a,b,rad,40]}:{},ol_=up<1?{rv:[a,b,-90+up*880,60]}:{dis:Math.max(out,bare*.97)};
 const ag=Math.min(1,Math.max(0,(up-.62)/.38)),c_=u2(-.575,-.20),oa=out>0?{dis:out}:ag<1?{rv:[...c_,10+ag*430,30]}:{},la_=ag<1?{rv:[...c_,-50+ag*500,50]}:{dis:Math.max(out,bare*.97)};
 lay(g.trt,q,{bias:-.5,...o});if(up>.12&&(up<1||Math.max(out,bare)<1))lay(g.trl,q,{bias:-.6,fl:[a,b,5],...ol_});
 if(ag>0){lay(g.tra,q,{bias:-.5,...oa});if(ag<1||Math.max(out,bare)<1)lay(g.tla,q,{bias:-.6,fl:[...c_,4],...la_})}
 // the growing tip carries two young leaves
 if(up<.80){const Rr=(rad-34)/RR;let i=1;const dist=p=>Math.hypot(p[0]-.03,p[1]-.95);while(i<TRK.length-1&&dist(TRK[i])<Rr)i++;const d0=dist(TRK[i-1]),d1=dist(TRK[i]),u=Math.max(0,Math.min(1,(Rr-d0)/(d1-d0))),p=[L(TRK[i-1][0],TRK[i][0],u),L(TRK[i-1][1],TRK[i][1],u)],w=ap(q,...u2(...p)),an=Math.atan2(TRK[i][1]-TRK[i-1][1],TRK[i][0]-TRK[i-1][0])+Math.PI/2;lay(g.spr,mul(mul(tr(...w),mul(rt(an*.7+.06*Math.sin(T*1.7)),sc(...[1,1].map(z=>z*.62*sm(32.95,33.4,t)*(1-sm(.62,.80,up)))))),tr(-450,-812)),{bias:-.6})} };
// rain, pale on black
const wet=()=>{ if(rain<.01)return; const g=S.by;for(let i=0;i<190;i++){const z=.35+.95*R(i+2)*R(i+3),v=1500+900*z,q=(T*v/2100+R(i+7))%1,n=Math.floor(T*v/2100+R(i+7)),y=-240+q*2100,x=R(i*2.3+n*1.7)*1060-60-y*.05;if(y>1180+R(i*1.3+n)*300*z)continue;put(g.drop,x,y,.05,.8+z*.6,z*1.5,{al:rain*(.10+.38*z)})}
 for(let i=0;i<24;i++){const l=.8+.5*R(i+5),q=(T/l+R(i))%1,n=Math.floor(T/l+R(i)),d=R(i*3+n*7.1),y=1130+d*330,z=(.25+.7*d)*(.25+.9*q);put(g.ripple,R(i*5+n*3.3)*900,y,0,z,z,{al:rain*.42*(1-q)*sm(0,.1,q)})} };
const waves=()=>{ const o=[X0,Y0];if(c>=0)for(let i=0;i<6;i++){const q=(c-i*.2)/2.6;if(q>0&&q<1)lay(S.by.wave,mul(mul(tr(...o),sc(.98+2.6*q,.98+2.6*q)),tr(-450,-800)),{al:.45*(1-q)*(1-q),mix:i%2?1:0,shade:[.46,.64,.68]})} };
const mote=(i,x,y,a,z,al)=>lay(S.by[i%2?'tb':'tr'],mul(mul(tr(x,y),mul(rt(a),sc(z*1.5,z*(.5+.5*Math.abs(Math.sin(T*1.1+i)))))),tr(-450,-1030)),{al,bias:-.4});
// the title: tq is its own time
let tq=99,el=0,TAIL=[0,0];const S0=2.5,WR=3.2,CYC=S0+WR+3.7+LOOP-S0,tl=()=>tq<0?1-sm(-WR-.1,-WR+1.1,tq):sm(4.9,6.4,tq),titled=()=>tq>-WR&&tq<6.2,tend=()=>flow(TAIL[0],TAIL[1],0),bez=(a,b,c,d,u)=>{const v=1-u,f=i=>v*v*v*a[i]+3*v*v*u*b[i]+3*v*u*u*c[i]+u*u*u*d[i];return[f(0),f(1)]};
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
const line=(md,o={})=>{gl.useProgram(PL.p);gl.bindVertexArray(PL.va);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,LT.x);const u=PL.u;gl.uniform1i(u.s,0);gl.uniformMatrix3fv(u.view,false,view);gl.uniform4f(u.dc,X0,Y0,284,1.6);gl.uniform4f(u.lt,...(o.lt||[0,0,0,0]));gl.uniform3f(u.ink,...(o.ink||[.060,.072,.082]));gl.uniform3f(u.pap,...(o.pap||[.93,.905,.87]));gl.uniform3f(u.red,...[.60,.105,.085]);gl.uniform1f(u.md,md);gl.uniform1f(u.al,o.al??1);gl.uniform1f(u.px,.55*900/W+.25);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindVertexArray(null)};
const alphaOnly=f=>{gl.colorMask(false,false,false,true);f()};
const TP=[]; const touch=()=>{ for(let n=TP.length-1;n>=0;n--){const p=TP[n],a=T-p.t;if(a>3||a<0){TP.splice(n,1);continue}put(S.by.ripple,p.x,p.y,0,.4+a*1.6,undefined,{al:.8*(1-sm(0,1.8,a))});for(let i=0;i<8;i++){const q=(a-i*.05)/(1.7+R(i+p.n));if(q<=0||q>=1)continue;const an=-1.57+(R(i*3+p.n)-.5)*2.6,r=(1-(1-q)*(1-q))*(70+R(i+p.n*2)*170);mote(i+p.n,p.x+r*Math.cos(an)+12*Math.sin(q*5+i),p.y+r*Math.sin(an)+70*q*q,i+q*4,.07+.06*R(i+p.n+4),sm(0,.1,q)*(1-sm(.55,1,q)))}} };
const frame=()=>{
 gl.bindFramebuffer(gl.FRAMEBUFFER,fbo.a.f);gl.viewport(0,0,W,H);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const shut=sm(47.5,48.5,t); cover(1);lay(S.by.bg);fog(1180,420,.40,.04,.38);gl.colorMask(false,false,false,true);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);cover(0);
 wet();if(shut<1&&(t<T0+.02||t>24)){light();cover(0);if(titled()){inkline();cover(1);line(4,{ink:[.045,.055,.065]});cover(0);line(3,{pap:[.88,.89,.91]});alphaOnly(()=>line(3,{al:.5}));cover(0)}cover(1);bloom('back');cover(0);fly('in');cover(1);bloom('front');cover(0);tree();embrace();fly('out')}else if(t<T0+2.5){cover(1);bloom('back');cover(0)}
 cover(1);umbra();cover(0);if(shut>0&&t<49)lay(S.by.umbra,mul(mul(tr(JX,JY),sc(DK*1.03,DK*1.03)),tr(-CX,-CY)),{al:shut*(1-sm(48.6,48.95,t))});
 waves();rings();cover(1);jade();cover(0);thread();child();come();touch();fog(1500,240,.4,0,.35);
 const wh=c<0?.10*Math.max(0,beat)*cov:Math.max(0,.14*sm(0,.12,c)*(1-sm(.15,1.1,c))), vl=Math.max(1-sm(0,.6,t),sm(LOOP-.5,LOOP-.02,t))*.0, hush=win(T0+.6,T0+1.6,24.2,26);
 cover(1);gl.disable(gl.BLEND);gl.useProgram(PB.p);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(PB.u.s,0);gl.viewport(0,0,fbo.b.w,fbo.b.h);
 const pass=(x,q,dx,dy)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,q);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform2f(PB.u.d,dx,dy);draw()},z=Math.min(1.2,.12+.88*W/1170),w=1.5*z/fbo.b.w,h=1.5*z/fbo.b.h;
 pass(fbo.a.x,fbo.b.f,w,0);pass(fbo.b.x,fbo.c.f,0,h);pass(fbo.c.x,fbo.b.f,w*2.4,0);pass(fbo.b.x,fbo.c.f,0,h*2.4);
 const fc=hex(S.page),g_=(1-.16*hush)*(1+.5*wh),light_=t<T0?la*(1-.55*cov):t<24.2?.0:sm(24.6,27.2,t),lw=light_*(1-sm(47.5,48.6,t))+.0;
 film.run(fbo.a.x,fbo.c.x,W,H,{t:still?0:T,st:1-.12*rain,gm:[g_,g_,g_*1.02],fc,vl:0,wv:[W/DP/VX,-OX/VX,H/DP/VX,-OY/VX],lt:[JX,JY,900,0],hz:1125,wl:.20+.80*lw,sk:1,gw:.55+.45*lw,rf:1,bk:.45+.55*lw});
};
// the clock. with reduced motion it rests on the embrace and only runs while a finger is down
let clock=still?9.4+S0+WR+3.7-S0:S0+WR;
const upd=dt=>{ if(!still||down){T+=dt;clock=(clock+dt)%CYC} run(clock) };
let last=0;const tick=ms=>{const dt=Math.min(.05,(ms-last)/1000||0);last=ms;if(S){upd(dt);frame()}requestAnimationFrame(tick)};
const load=async()=>{const j=await(await fetch('ye.json')).json(),ttl=await(await fetch('ye_line.json')).json();LN=ttl;TAIL=ttl.tail;j.by={};await Promise.all(j.layers.map(async l=>{l.t=tex(await createImageBitmap(new Blob([Uint8Array.from(atob(l.src),c=>c.charCodeAt(0))],{type:'image/webp'}),{premultiplyAlpha:'premultiply'}),true);l.src='';j.by[l.id]=l}));return j};
let tn=0,lp=[-99,-99];const drop=e=>{const b=cv.getBoundingClientRect(),x=(e.clientX-b.left-OX)/VX,y=(e.clientY-b.top-OY)/VX;if(Math.hypot(x-lp[0],y-lp[1])<60)return;lp=[x,y];TP.push({x,y,t:T,n:tn=(tn+7)%97});if(TP.length>14)TP.shift()};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);down=true;lp=[-99,-99];drop(e)});cv.addEventListener('pointermove',e=>{if(down)drop(e)});for(const k of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(k,()=>down=false);cv.addEventListener('contextmenu',e=>e.preventDefault());
const obs=new ResizeObserver(size);size();obs.observe(cv);
const run=x=>{x%=CYC;tq=x-S0-WR;el=Math.max(0,x-S0);const q=tq;story(x<S0?x:S0+(q<3.2?0:q<4.2?(q-3.2)*(q-3.2)/2:q-3.7));wind=.2};
window.__at=async x=>{S=S||await load();T=x+20;run(x);frame();gl.finish()};
if(!/noloop/.test(location.hash))load().then(j=>{S=j;cv.style.opacity=1;requestAnimationFrame(tick)});
}
