# 黑森林豐收節：原創波卡舞曲（2/4，每拍 0.5 秒，64 小節 = 64 秒，可循環）。python3 polka.py 輸出.wav
import numpy as np,sys
from scipy.signal import butter,lfilter
from scipy.io import wavfile
SR=32000;Q=.5;BAR=2*Q;NB=64;N=int(SR*BAR*NB);mix=np.zeros((N,2));rng=np.random.default_rng(7)
NM={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def hz(n,o=0):
    s=NM[n[0]]+(-1 if 'b' in n else 1 if '#' in n else 0)+12*(int(n[-1])+1+o);return 440*2**((s-69)/12)
lp=lambda x,f:lfilter(*butter(2,f/(SR/2)),x)
def put(x,t,v,p=0):
    i=int(t*SR);k=(np.arange(len(x))+i)%N;np.add.at(mix[:,0],k,x*v*(1-p*.5));np.add.at(mix[:,1],k,x*v*(1+p*.5))
def env(n,a,r):
    e=np.ones(n);A=max(1,int(a*SR));R=min(n-1,int(r*SR));e[:A]=np.linspace(0,1,A);e[-R:]*=np.linspace(1,0,R)**1.4;return e
def har(f,d,H,vib=0,a=.01,r=.05):
    n=int(d*SR);t=np.arange(n)/SR;ph=2*np.pi*f*t+(vib*np.sin(2*np.pi*5.5*t)*np.minimum(1,t*4) if vib else 0)
    return sum(h*np.sin((i+1)*ph) for i,h in enumerate(H) if f*(i+1)<SR/2.2)*env(n,a,r)
tuba=lambda f,d:har(f,d,[1,.7,.35,.2,.1],0,.012,.09)*np.exp(-np.arange(int(d*SR))/SR*2)
def acc(fs,d):
    n=int(d*SR);t=np.arange(n)/SR;x=0
    for f in fs:
        for dt in(.997,1.003):x=x+sum(np.sin(2*np.pi*f*dt*k*t+k)/k**1.1 for k in range(1,9) if f*k<9000)
    return lp(x,3200)*env(n,.012,.05)
clar=lambda f,d:har(f,d,[1,.06,.55,.05,.3,.04,.14],.12,.018,.05)
trum=lambda f,d:lp(har(f,d,[.7,.9,.8,.6,.45,.3,.2,.12],.1,.014,.05),4200)
def snare(d=.11,v=1):
    n=int(d*SR);t=np.arange(n)/SR;return (rng.normal(size=n)*np.exp(-t*38)*.6+np.sin(2*np.pi*190*t)*np.exp(-t*45)*.5)*v
def kick():
    n=int(.16*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*(55*t+3*(1-np.exp(-t*40))/40*30))*np.exp(-t*20)
def bell(f):
    n=int(.7*SR);t=np.arange(n)/SR;return sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*(4+k*2)) for k,a in((1,1),(2.76,.4),(5.4,.2)))
CH={'C':(['E4','G4','C5'],['C2','G2']),'G7':(['F4','G4','B4'],['G2','D2']),'F':(['F4','A4','C5'],['F2','C2']),'C7':(['E4','G4','Bb4'],['C2','G2']),'Bb':(['F4','Bb4','D5'],['Bb2','F2'])}
A='C C G7 G7 G7 G7 C C C C F F G7 G7 C C'.split();B='F F C7 C7 C7 C7 F F F F Bb Bb F C7 F F'.split()
MA='''G4 C5 E5 C5|G5 - E5 -|F5 D5 B4 D5|G4 - - .|G4 B4 D5 B4|F5 - D5 -|E5 C5 D5 B4|C5 - - .|G4 C5 E5 C5|G5 - C6 -|A5 F5 A5 C6|A5 - - .|B5 G5 F5 D5|B4 D5 G5 F5|E5 G5 D5 B4|C5 . C5 .'''.split('|')
MB='''C5 - A5 -|G5 F5 C5 -|E5 - G5 -|F5 E5 C5 -|Bb4 C5 E5 G5|Bb5 - G5 -|A5 G5 F5 E5|F5 - C5 -|C5 - A5 -|C6 A5 F5 -|D6 - Bb5 -|F5 Bb5 D6 -|C6 A5 F5 A5|G5 E5 D5 E5|F5 A5 C6 A5|F5 . F5 .'''.split('|')
def mel(L,b0,ins,v,p,o=0,third=None):
    ev=[]
    for b,s in enumerate(L):
        for i,n in enumerate(s.split()):
            t=(b0+b)*BAR+i*Q/2
            if n=='-':ev[-1][2]+=Q/2
            elif n!='.':ev.append([n,t,Q/2,b])
    for n,t,d,b in ev:
        put(ins(hz(n,o),d*(.92 if d<.3 else .96)),t,v,p)
        if third:                      # 和聲：往下找最近的和弦音
            f=hz(n,o);c=[hz(x,k) for x in CH[third[b]][0] for k in(-1,0,1)];c=[x for x in c if x<f*.93]
            if c:put(ins(max(c),d*.92),t,v*.6,-p)
SEQ=[('A',0),('A',1),('B',2),('A',3)]
for S,(s,k) in enumerate(SEQ):
    C=A if s=='A' else B;b0=S*16
    for b,c in enumerate(C):
        t=(b0+b)*BAR;tri,bs=CH[c];br=b%8==7
        for i in(0,1):
            put(tuba(hz(bs[i]),Q*.8),t+i*Q,.34);put(kick(),t+i*Q,.34)
            put(acc([hz(x) for x in tri],Q*.34),t+i*Q+Q/2,.036,-.35);put(snare(),t+i*Q+Q/2,.16,.2)
        if br:
            for j in range(4):put(snare(.09),t+Q+j*Q/4,.1+.03*j,.2)
    if k==0:mel(MA,b0,clar,.21,.3)
    elif k==1:mel(MA,b0,trum,.12,-.25,0,A)
    elif k==2:mel(MB,b0,clar,.2,.3,0,B);[put(bell(hz('F6' if b%2 else 'C6')),(b0+b)*BAR,.035,.6) for b in range(0,16,2)]
    else:mel(MA,b0,trum,.105,-.25,0,A);mel(MA,b0,clar,.08,.4,1)
d=int(.021*SR);r=sum(np.roll(mix[:,::-1],d*k,axis=0)*.16/k for k in(1,2,3,5));mix=mix+np.stack([lp(r[:,0],3000),lp(r[:,1],3000)],1)
mix=np.tanh(mix/np.percentile(np.abs(mix),99.7)*.95)*.62
wavfile.write(sys.argv[1],SR,(mix*32767).astype(np.int16));print(N/SR,'秒',np.abs(mix).max())
