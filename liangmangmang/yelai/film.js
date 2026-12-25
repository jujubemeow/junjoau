// the film both posters are shot on: low colour, soft light running over the outlines, water under everything, spots of light, coarse grain.
// the picture comes in with, in its alpha, where the solid shapes are; that is all the rim light needs to know
window.FILM=(gl,{mk,tex,target,draw,NT,dark})=>{
const VS=`#version 300 es
in vec2 a; out vec2 uv; void main(){uv=a;gl_Position=vec4(a*2.-1.,0.,1.);}`;
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
// four ramps of colour by lightness: everything, the rose, the blue, the red
const RAMP=[dark?[[0,'#080a1c'],[.08,'#10132e'],[.18,'#1f2550'],[.36,'#4d5188'],[.54,'#8f83ae'],[.70,'#cda6bf'],[.86,'#eed3da'],[1,'#fbf1ee']]
 :[[0,'#0c0e22'],[.10,'#171a36'],[.26,'#3a3f5c'],[.44,'#6f7286'],[.60,'#a3a1a6'],[.74,'#cdc5c1'],[.88,'#ece2d8'],[1,'#fcf6ee']],
 ...(dark?[[[0,'#2b1838'],[.30,'#8a4a74'],[.55,'#cf7f9f'],[.78,'#e9b2c2'],[1,'#f8e2e4']],[[0,'#101a40'],[.30,'#3a5488'],[.55,'#6f93bd'],[.78,'#a9c3d8'],[1,'#e4eef2']]]:[[[0,'#3a1838'],[.30,'#8f4a66'],[.55,'#cb768c'],[.78,'#e6a9b2'],[1,'#f9e0df']],[[0,'#0f1c44'],[.30,'#345683'],[.55,'#5f8db2'],[.78,'#9abed0'],[1,'#e2eef0']]]),[[0,'#5c1a30'],[.12,'#94303f'],[.28,'#b04552'],[.45,'#c4656b'],[.65,'#e08a8c'],[1,'#f6d6d2']]];
const lc=document.createElement('canvas');lc.width=256;lc.height=4;{const x=lc.getContext('2d'),d=x.createImageData(256,4);RAMP.forEach((r,j)=>{for(let i=0;i<256;i++){const v=i/255;let k=0;while(k<r.length-2&&v>r[k+1][0])k++;const q=Math.min(1,Math.max(0,(v-r[k][0])/(r[k+1][0]-r[k][0]))),a=hx(r[k][1]),b=hx(r[k+1][1]);for(let c=0;c<3;c++)d.data[(j*256+i)*4+c]=a[c]+(b[c]-a[c])*q;d.data[(j*256+i)*4+3]=255}});x.putImageData(d,0,0)}
const LUT=tex(lc);
// grain: clumps, not dots
const gc=document.createElement('canvas');gc.width=gc.height=512;{const x=gc.getContext('2d'),N=512,d=x.createImageData(N,N);let sd=77;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,g=()=>rnd()+rnd()+rnd()+rnd()-2;
 const field=r=>{let f=new Float32Array(N*N).map(g);const w=[];for(let i=-3;i<=3;i++)w.push(Math.exp(-i*i/(2*r*r)));for(const st of[1,N]){const o=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x_=0;x_<N;x_++){let s=0;for(let i=-3;i<=3;i++)s+=w[i+3]*(st==1?f[y*N+((x_+i+N)%N)]:f[((y+i+N)%N)*N+x_]);o[y*N+x_]=s}f=o}let s=0;for(const v of f)s+=v*v;s=Math.sqrt(s/f.length);return f.map(v=>v/s)};
 const a=field(.85),b=field(1.7),c=field(1.2);for(let i=0;i<N*N;i++){d.data.set([128+38*(a[i]*.8+b[i]*.6),128+38*c[i],128+38*c[(i*7+31)%(N*N)],255],i*4)}x.putImageData(d,0,0)}
const GR=tex(gc);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.REPEAT);
const COM=`#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform float t,st,vl,hz,wl,gw,rf,bk,sk; uniform vec3 gm,fc; uniform vec4 wv,lt; uniform vec2 px; uniform sampler2D s,b,d,k,lut,nz,gr;
float lum(vec3 c){return dot(c,vec3(.30,.59,.11));} float n(vec2 p){return texture(nz,p).r;} float hp(vec2 p){return texture(nz,p).r-textureLod(nz,p,4.6).r;}
vec2 wo(vec2 u){return vec2(u.x*wv.x+wv.y,(1.-u.y)*wv.z+wv.w);}
vec4 pre(vec4 a){vec3 c=a.rgb*gm;return vec4(mix(c,fc,vl),a.a*(1.-vl));}
float lit(vec2 w){vec2 e=(w-lt.xy)/lt.z;return 1.-lt.w*(1.-exp(-dot(e,e)));}
vec3 rp(float l,float r){return texture(lut,vec2(l*.99609+.00195,(r+.5)/4.)).rgb;}
vec3 grade(vec3 x,float l){float m=max(x.g,x.b),l0=lum(x),ro=clamp((x.r-m)*3.4,0.,1.)*smoothstep(.16,.46,l0),bl=clamp((min(x.g,x.b)-x.r)*6.,0.,1.)*smoothstep(.14,.42,l0),re=clamp(((x.r-m)/max(x.r,.10)-.46)*5.,0.,1.)*smoothstep(.10,.20,x.r);
 vec3 y=rp(l,0.);y=mix(y,rp(l,1.),min(ro*1.2,1.));y=mix(y,rp(l,2.),min(bl*1.25,1.));y=mix(vec3(lum(y)),y,st);return mix(y,rp(clamp(l*1.12+.03,0.,1.),3.),re);}
vec3 scr(vec3 a,vec3 c){return 1.-(1.-a)*(1.-clamp(c,0.,1.));}
// broken light on water, seen from low down: small and close far off, long and wide apart near
vec4 water(vec2 w){float pr=clamp((w.y-hz+64.)/560.,0.,2.),yw=(log(.10+pr)+2.3026)*552.;vec2 g=vec2((w.x-lt.x)/(.42+pr),yw);
 float a=hp(g*vec2(.00072,.0074)+vec2(t*.0055,-t*.015)),c=hp(g*vec2(.00098,.0109)+vec2(-t*.0065+.37,-t*.009+.21)),e=n(w*vec2(.0011,.004)+vec2(t*.007,.4));
 float p=exp(-pow((w.x-lt.x)/891.-.05*(e-.5),2.)/pow(.11+.27*pr,2.)),f=.5+(a+c)*.62+.10*(e-.5)-.045*(1.-p);
 return vec4(smoothstep(.522,.592,f)*smoothstep(hz-58.,hz+34.,w.y)*(.22+.78*p),f,pr,e);}
`;
// spots of light out of focus, light leaking into the corner; the glints go along in alpha
const FK=COM+`const vec4 B[14]=vec4[14](vec4(.955,.115,.088,.34),vec4(.845,.060,.050,.40),vec4(.760,.150,.026,.46),vec4(.905,.262,.040,.40),vec4(1.01,.330,.062,.30),vec4(.700,.035,.036,.26),vec4(.835,.205,.014,.55),vec4(.955,.415,.020,.42),vec4(.660,.120,.012,.40),vec4(.075,.42,.024,.30),vec4(.150,.36,.014,.40),vec4(.030,.31,.040,.22),vec4(.880,.33,.016,.40),vec4(.955,.38,.030,.24));
const vec3 C[4]=vec3[4](vec3(.953,.776,.784),vec3(.984,.902,.863),vec3(.906,.655,.733),vec3(.725,.776,.902));
void main(){ float A=px.y/px.x; vec2 p=vec2(uv.x,(1.-uv.y)*A); vec3 c=vec3(0.);
 for(int i=0;i<14;i++){float f=float(i);vec2 q=B[i].xy;if(i>8)q.y=A-q.y;q+=vec2(.016*sin(t*.13+f*2.1),.013*cos(t*.10+f*1.7));float e=distance(p,q)/B[i].z,m=min(e,1.);c+=(1.-smoothstep(.88,1.06,e))*(.70+.30*m*m*m)*B[i].w*(.72+.28*sin(t*.42+f*1.9))*C[i>8?3:i%3];}
 vec2 l=vec2((p.x-1.04)/.62,(p.y-.10)/.72),r=vec2((p.x+.05)/.36,(p.y-A+.25)/.55); c=1.-(1.-min(c,1.)*bk)*(1.-exp(-1.6*dot(l,l))*LEAK*(.56+.08*sin(t*.31))*mix(.55,1.,bk))*(1.-exp(-1.8*dot(r,r))*LEAK2);
 o=vec4(c,water(wo(uv)).x*wl); }`.replace('LEAK2',dark?'vec3(.42,.46,.78)*.42':'vec3(.10,.14,.18)').replace('LEAK',dark?'vec3(.86,.50,.56)':'vec3(.62,.44,.36)');
// what is bright, to be spread wide
const FB=COM+`void main(){ vec4 a=pre(texture(b,uv)); vec3 y=grade(a.rgb,min(lum(a.rgb)*lit(wo(uv)),1.)); o=vec4(clamp((y-.52)/.48,0.,1.)*vec3(1.,.70,.82)+texture(k,uv).a*vec3(.95,.62,.76)*.9,a.a); }`;
const FD=`#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D s; uniform vec2 d;
void main(){ vec4 c=texture(s,uv); float n=1.; for(int i=1;i<6;i++){float w=exp(-float(i*i)/9.);c+=(texture(s,uv+d*float(i))+texture(s,uv-d*float(i)))*w;n+=2.*w;} o=c/n; }`;
const FF=COM+`void main(){
 vec2 w=wo(uv); float bot=smoothstep(hz-90.,hz+480.,w.y), n1=n(w*vec2(.0011,.0048)+vec2(t*.010,-t*.018))-.5, n2=n(w*vec2(.0010,.0016)+vec2(-t*.008,t*.006))-.5;
 vec2 q=uv+vec2(n1*(5.+34.*bot)+n2*5.,n2*(4.+10.*bot))/wv.xz;
 vec4 a=pre(texture(s,q)), h=pre(texture(b,q)), wd=texture(d,uv), sp=texture(k,uv), wa=water(w);
 float L=lum(a.rgb),Lb=lum(h.rgb),l=clamp(L+smoothstep(.20,.44,L)*SHARP*(L-Lb),0.,1.)*lit(w); vec3 y=grade(a.rgb,l);
 float m=smoothstep(.06,.94,a.a), sea=smoothstep(hz-30.,hz+60.,w.y)*(1.-m);
 y=mix(y,y*SEA,sea*sk);
 // what floats above is seen again below, broken up
 if(rf>0.&&w.y>hz){ vec2 r=vec2(w.x+(wa.y-.5)*150.*(.35+wa.z)+n1*30.,hz-(w.y-hz)*.92); vec4 z=pre(texture(b,vec2((r.x-wv.y)/wv.x,1.-(r.y-wv.w)/wv.z))); y=mix(y,grade(z.rgb,clamp(lum(z.rgb),0.,1.)*.86),z.a*rf*(1.-m)*smoothstep(hz,hz+36.,w.y)*(1.-smoothstep(hz+90.,hz+470.,w.y))*clamp(.24+4.2*(wa.y-.47),.05,.66)); }
 // the outline: a hair of light on the edge itself, then rose close by, then violet far out
 float side=.50+.70*smoothstep(-.5,.7,(w.x/891.-.5)*.9-(w.y/891.-.95)*.7), ln=pow(clamp(2.*m*(1.-h.a),0.,1.),10.)THIN, nr=(1.-m)*h.a, fr=(1.-m)*wd.a;
 y=scr(y,ln*side*gw*vec3(1.,.90,.91)*GLINE); y=scr(y,(nr*NCOL*GNEAR+fr*FCOL*GFAR)*side*gw);
 // a net of light over everything that is lit
 float ca=n(w*vec2(.0019,.0030)+vec2(t*.011,t*.007))-n(w*vec2(.0023,.0036)+vec2(-t*.009,t*.010)+.31), pt=smoothstep(.42,.62,n(w*.0006+vec2(t*.004,.7)));
 y=scr(y,vec3(1.,.90,.93)*exp(-pow(ca/.022,2.))*pt*(.10+.75*smoothstep(.12,.7,Lb))*NET);
 y=scr(y,vec3(1.,.87,.89)*wa.x*wl*(1.-.85*m)*.92);
 y=scr(y,wd.rgb*BLOOM); y=scr(y,sp.rgb);
 y*=1.-.022*(.5+.5*sin(uv.y*px.y/max(1.,px.x/390.)*2.1)); vec2 v=vec2((uv.x-.5)*2.,(uv.y-.5)*px.y/px.x*1.05); y*=1.-VIG*smoothstep(.65,1.7,length(v)); y=.018+mix(vec3(lum(y)),y,SATU)*.97;
 // the grain changes a dozen times a second, as film does
 float fr_=floor(t*12.); vec2 j=fract(vec2(sin(fr_*12.99),sin(fr_*78.23))*43758.55); vec3 g=texture(gr,gl_FragCoord.xy/(512.*max(.55,px.x/1170.))+j).rgb-.5; float M=(y.r+y.g+y.b)/3., am=(.115+.125*(1.-abs(M*2.-.9)))*GRAIN;
 o=vec4(y+g.r*am*1.7+(g.gbg-g.rgb*.5)*am*.30,1.); }`.replace(/SHARP/g,dark?'1.7':'1.25').replace(/SEA/g,dark?'vec3(.95,.97,1.05)':'vec3(.80,.875,.925)').replace(/NCOL/g,dark?'vec3(1.,.70,.78)':'vec3(1.,.93,.86)').replace(/FCOL/g,dark?'vec3(.60,.48,.80)':'vec3(1.,.88,.82)').replace(/THIN/g,dark?'':'*smoothstep(.12,.42,wd.a)').replace(/GRAIN/g,dark?'1.':'.62').replace(/SATU/g,dark?'.86':'.96').replace(/GLINE/g,dark?'1.9':'.55').replace(/GNEAR/g,dark?'.80':'.50').replace(/GFAR/g,dark?'.72':'.30').replace(/NET/g,dark?'.34':'.22').replace(/BLOOM/g,dark?'.62':'.36').replace(/VIG/g,dark?'.30':'.20');
const K=mk(VS,FK),B=mk(VS,FB),D=mk(VS,FD),F=mk(VS,FF); let f={};
const names=['s','b','d','k','lut','nz','gr'];
return{ size(W,H){for(const k in f){gl.deleteTexture(f[k].x);gl.deleteFramebuffer(f[k].f)}f={k:target(W>>2||1,H>>2||1),d:target(W>>3||1,H>>3||1),e:target(W>>3||1,H>>3||1)}},
 // o: t st gm fc vl | wv screen to world | lt where the light is | hz height of the water | wl light on it | gw light on the outlines | rf reflection | bk spots
 run(scene,blurred,W,H,o){ const T={s:scene,b:blurred,d:f.d.x,k:f.k.x,lut:LUT,nz:NT,gr:GR};
  const use=(P,skip)=>{gl.useProgram(P.p);const u=P.u;names.forEach((n,i)=>{if(u[n]&&n!==skip){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,T[n]);gl.uniform1i(u[n],i)}});for(const n of['t','st','vl','hz','wl','gw','rf','bk','sk'])if(u[n])gl.uniform1f(u[n],o[n]);for(const n of['gm','fc'])if(u[n])gl.uniform3fv(u[n],o[n]);for(const n of['wv','lt'])if(u[n])gl.uniform4fv(u[n],o[n]);if(u.px)gl.uniform2f(u.px,W,H)};
  const to=q=>{gl.bindFramebuffer(gl.FRAMEBUFFER,q?q.f:null);gl.viewport(0,0,q?q.w:W,q?q.h:H)};
  gl.disable(gl.BLEND);gl.colorMask(true,true,true,true);
  to(f.k);use(K);draw();to(f.d);use(B);draw();
  gl.useProgram(D.p);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(D.u.s,0);const bl=(a,b,x,y)=>{to(b);gl.bindTexture(gl.TEXTURE_2D,a.x);gl.uniform2f(D.u.d,x/b.w,y/b.h);draw()},z=W/1170;
  bl(f.d,f.e,1.1*z+.3,0);bl(f.e,f.d,0,1.1*z+.3);bl(f.d,f.e,3.1*z+.3,0);bl(f.e,f.d,0,3.1*z+.3);
  to(null);use(F);draw();gl.activeTexture(gl.TEXTURE0) } } };
