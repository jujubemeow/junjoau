"""A small waltz for the invitation. The guitar is the wolf, the music box is the hare: he speaks, she answers, they end on the same note.
Everything is synthesised here; no samples, no borrowed tune."""
import numpy as np,sys,subprocess
from scipy.signal import lfilter,butter,sosfilt,fftconvolve,resample_poly,iirpeak
from scipy.io import wavfile
SR=44100;R=np.random.RandomState(12);hz=lambda m:440*2**((m-69)/12)
def lp(x,f,o=2):return sosfilt(butter(o,f/(SR/2),"low",output="sos"),x)
def hp(x,f,o=2):return sosfilt(butter(o,f/(SR/2),"high",output="sos"),x)
def peak(x,f,q,g):b,a=iirpeak(f/(SR/2),q);return x+(10**(g/20)-1)*lfilter(b,a,x)
def string(m,v,dur,bright=1.,t60=None,det=0.):
    """one plucked nylon string: a noise burst going round a damped delay line, then read back at exactly the right speed"""
    f=hz(m)*2**(det/1200);N=int(round(SR/f));n=int((dur+.3)*SR);t60=t60 or np.interp(m,[38,50,62,74],[6.5,5.6,4.6,3.0]);g=10**(-3*N/(SR*t60));d=np.interp(m,[38,62,76],[.34,.22,.14])/bright
    e=R.randn(N);e=lp(np.tile(e,3),(1500+3200*v)*bright)[N:2*N];e-=e.mean();k=max(1,int(N*.17));e=e-.85*np.roll(e,k);e/=np.abs(e).max()+1e-9
    x=np.zeros(n);x[:N]=e;a=np.zeros(N+2);a[0]=1;a[N-1]=-g*d/2;a[N]=-g*(1-d);a[N+1]=-g*d/2;y=lfilter([1.],a,x);p=np.arange(int(dur*SR))*(f*N/SR);o=np.interp(p,np.arange(n),y);return o/np.sqrt((o[:int(.5*SR)]**2).mean())*np.interp(m,[38,56,72],[.20,.17,.15])  # every string equally loud
def guitar(m,v,dur):
    y=string(m,v,dur,.86)+.55*string(m,v*.9,dur,.78,det=1.6);y=peak(y,105,3,5);y=peak(y,215,2.5,4);y=peak(y,410,2,2);n=len(y);y[:60]*=np.linspace(0,1,60);r=int(.25*SR);y[-r:]*=np.linspace(1,0,r)**2;nail=hp(R.randn(500),1800)*np.exp(-np.arange(500)/70.)*.025*v;y[:500]+=nail
    return hp(y,70)*v*.34
def bell(m,v,dur,box=False):
    f=hz(m);t=np.arange(int(dur*SR))/SR;y=0
    for r,a,d in(((1,1,4.0),(2.,.10,1.9),(3.01,.09,1.0),(5.42,.06,.24),(8.93,.03,.10)) if box else ((1,1,3.6),(2.,.16,2.0),(4.,.07,.8),(5.4,.02,.18))):
        if f*r<15000:
            for c,w in((0,.62),(1.1,.38)):y=y+a*w*(v**(.25*(r-1)))*np.sin(2*np.pi*f*r*2**(c/1200)*t+(c>0)*.7)*np.exp(-6.9*t/(d*np.interp(m,[74,90],[1.15,.8])))
    k=int(.0022*SR);y[:k]*=np.sin(np.linspace(0,np.pi/2,k))**2;s=hp(R.randn(420),3500)*np.exp(-np.arange(420)/55.)*(.035 if box else .012)*v;y[:420]+=s;r=int(.2*SR);y[-r:]*=np.linspace(1,0,r);return y*v*.30
def piano(m,v,dur):
    """felt between hammer and string: few overtones, soft edge, a breath of wood"""
    f=hz(m);t=np.arange(int(dur*SR))/SR;B=np.interp(m,[38,60,86],[2.2e-4,3.5e-4,1.6e-3]);y=np.zeros(len(t));T=np.interp(m,[38,62,86],[8.5,5.5,2.8])
    for n in range(1,16):
        fn=n*f*np.sqrt(1+B*n*n)
        if fn>9000:break
        a=abs(np.sin(np.pi*n*.121))/.37*np.exp(-(n-1)*np.interp(m,[38,62,86],[.33,.55,1.05])*(1.35-.55*v));d=T/(1+.33*(n-1))
        for c,w in((-.5,.5),(.55,.5)):y+=a*w*np.sin(2*np.pi*fn*2**(c/1200)*t+R.uniform(0,.6))*(.72*np.exp(-6.9*t/(d*.42))+.28*np.exp(-6.9*t/d))
    k=int(np.interp(m,[38,86],[.009,.004])*SR);y[:k]*=np.sin(np.linspace(0,np.pi/2,k))**2;w=lp(R.randn(2600),380)*np.exp(-np.arange(2600)/520.)*.16*v;y[:2600]+=w[:len(y)];r=int(.35*SR);y[-r:]*=np.linspace(1,0,r)**2;return y*v*.20*np.interp(m,[38,52],[.50,1.])
def pad(ms,v,dur):
    t=np.arange(int(dur*SR))/SR;y=np.zeros(len(t))
    for m in ms:
        for c in(-5,0,6):
            f=hz(m)*2**(c/1200);ph=2*np.pi*f*t+.0018*f/4.7*np.sin(2*np.pi*4.7*t+R.uniform(0,6))*2*np.pi/6;y+=sum(np.sin(n*ph+R.uniform(0,6))/n**2.1 for n in range(1,6))
    e=np.minimum(1,t/1.0)**1.5*np.minimum(1,(dur-t)/1.3)**1.2;return lp(y*e,1500)*v*.018
def room(seed,T=1.9):
    r=np.random.RandomState(seed);n=int(2.4*SR);t=np.arange(n)/SR;out=np.zeros(n)
    for lo,hi,tt in((180,700,T),(700,2400,T*.82),(2400,6500,T*.5)):out+=sosfilt(butter(2,[lo/(SR/2),hi/(SR/2)],"band",output="sos"),r.randn(n))*np.exp(-6.9*t/tt)
    p=int(.017*SR);out=np.r_[np.zeros(p),out[:-p]]*np.minimum(1,t/.012);return out/np.sqrt((out**2).sum())
# ---- the score. bar, beat (from 1), midi note, beats, loudness
WOLF=[(2,3.5,62,.5,.52),(3,1,66,1.5,.78),(3,2.5,67,.5,.62),(3,3,69,1,.60),(4,1,71,2,.72),(4,3,69,1,.55),(5,1,66,1.5,.64),(5,2.5,64,.5,.48),(5,3,62,1,.54),(6,1,64,2.5,.62),
 (10,3.5,64,.5,.40),(11,1,66,1.5,.60),(11,2.5,64,.5,.46),(11,3,62,1,.52),(12,1,62,1,.54),(12,2,61,.5,.42),(12,2.5,62,.5,.46),(12,3,66,1,.58),(13,1,67,1.5,.60),(13,2.5,66,.5,.44),(13,3,64,1,.48),(14,1,62,4,.60)]
HARE=[(1,1,81,1.5,.46),(1,2.5,86,1.5,.38),(2,1,88,1.5,.42),(2,2.5,81,1,.32),
 (6,3.5,81,.5,.38),(7,1,83,1.5,.60),(7,2.5,85,.5,.46),(7,3,86,1,.56),(8,1,81,2,.58),(8,3,78,1,.44),(9,1,79,1,.50),(9,2,78,.5,.40),(9,2.5,79,.5,.44),(9,3,83,1,.56),(10,1,81,2,.56),(10,3,76,.5,.40),(10,3.5,85,.5,.42),
 (11,1,86,1.5,.60),(11,2.5,85,.5,.44),(11,3,83,1,.50),(12,1,83,1,.52),(12,2,81,.5,.40),(12,2.5,83,.5,.44),(12,3,86,1,.56),(13,1,88,1.5,.58),(13,2.5,86,.5,.42),(13,3,85,1,.46),(14,1,86,4,.56)]
UNDER={1:[(1,38),(2,57),(3,64)],2:[(1,45),(2,57),(3,62)],3:[(1,38),(1.5,45),(2,50),(2.5,57),(3,50)],4:[(1,43),(1.5,50),(2,54),(2.5,59),(3,54)],5:[(1,47),(1.5,54),(2,57),(3,54)],6:[(1,45),(1.5,52),(2,57),(2.5,62),(3,61)],
 7:[(1,43),(1.5,50),(2,55),(2.5,59),(3,55)],8:[(1,42),(1.5,50),(2,57),(2.5,62),(3,57)],9:[(1,40),(1.5,47),(2,55),(2.5,62),(3,55)],10:[(1,45),(1.5,55),(2,61),(2.5,64),(3,55)],
 11:[(1,47),(1.5,54),(2,59),(3,54)],12:[(1,43),(1.5,50),(2,55),(3,50)],13:[(1,40),(1.5,47),(2,55),(3,45)],14:[(1,38),(1.07,45),(1.14,50),(1.21,54),(1.28,57)]}
CHORD={1:(50,57,64),3:(50,57,66),4:(50,55,59),5:(47,54,62),6:(52,57,62),7:(50,55,59),8:(50,57,66),9:(52,55,62),10:(52,57,61),11:(47,54,62),12:(50,55,59),13:(52,55,62),14:(50,57,66)}
Q=60/87.;LEAD=1.12
def clock():
    """beats to seconds: a breath before each new phrase, slowing into the last bar"""
    b=np.arange(0,16*3*24+1)/24.;d=np.full(len(b),Q)
    for x,w,a in((6,.7,.10),(18,.8,.16),(30,.8,.14)):d*=1+a*np.exp(-((b-x+.4)/w)**2)
    d*=1+.42*np.clip((b-36)/3,0,1)**1.4*(b<39.01);t=np.r_[0,np.cumsum((d[1:]+d[:-1])/2/24)];return lambda x:LEAD+np.interp(x,b,t)
T=clock();at=lambda bar,beat:T((bar-1)*3+beat-1)
def render(kind):
    global R
    R=np.random.RandomState(12);n=int((at(14,1)+5.6)*SR);dry=np.zeros((n,2));send=np.zeros((n,2))
    def put(y,t,pan,wet,g=1.):
        i=int(t*SR);y=y[:n-i]*g;l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4);s=np.c_[y*l,y*r]*1.414;dry[i:i+len(y)]+=s;send[i:i+len(y)]+=s*wet
    j=lambda a=.009:R.normal(0,a)
    for bar,beat,m,l,v in WOLF:
        t=at(bar,beat)+j();e=max(2.4,l*Q+2.2) if bar<14 else 5.3
        put({"a":lambda:guitar(m,v,e),"b":lambda:piano(m,v*1.05,e),"c":lambda:string(m,v*.7,e,.8)*v*.30}[kind](),t,-.32 if kind!="b" else -.16,.30,{"a":2.05,"b":1.15,"c":2.0}[kind])
    for bar,beat,m,l,v in HARE:
        t=at(bar,beat)+j(.007);e=max(2.2,l*Q+1.8) if bar<14 else 5.0
        put({"a":lambda:bell(m,v,e),"b":lambda:piano(m,v*.95,e),"c":lambda:bell(m,v,e,True)}[kind](),t,.32 if kind!="b" else .2,.42,1.0 if kind=="a" else (1.15 if kind=="b" else 1.05))
    for bar,ns in UNDER.items():
        for k,(beat,m) in enumerate(ns):
            v=(.34 if k==0 else .25)*(1 if 3<=bar<=13 else .72)*R.uniform(.92,1.07);t=at(bar,beat)+j(.010);e=5.2 if bar==14 else (3*Q+.9 if k==0 else 2.*Q+.8);put(string(m,.42,e,.62)*v*.30 if kind=="c" else piano(m,v,e),t,-.06+.03*k,.26,{"a":.58,"b":.70,"c":.50}[kind])
    if kind!="b":
        ks=sorted(CHORD)
        for a,k in enumerate(ks):
            s=at(k,1)-.35;e=(at(ks[a+1],1) if a+1<len(ks) else at(14,1)+4.2)+.55;put(pad(CHORD[k],1. if k<14 else .9,e-s),max(0,s),0,.6,.62 if kind=="a" else .45)
    w=np.c_[fftconvolve(send[:,0],room(1))[:n],fftconvolve(send[:,1],room(2))[:n]];x=dry+w*.95;x=np.c_[hp(x[:,0],45),hp(x[:,1],45)];f=int(2.2*SR);x[-f:]*=(np.linspace(1,0,f)**1.6)[:,None];x/=np.abs(x).max();return x*.7
if __name__=="__main__":
    for k in sys.argv[1] if len(sys.argv)>1 else "abc":
        x=render(k);wavfile.write(f"{k}.wav",SR,(x*32767).astype(np.int16));print(k,round(len(x)/SR,1),"s, first note",round(at(1,1),2),"last",round(at(14,1),2))
