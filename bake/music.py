# The score: synthesised orchestra, rendered to loops and cues. python3 bake/music.py name... -> public/snd/*.mp3
import numpy as np, sys, os, subprocess, re; from scipy.signal import lfilter, butter, sosfilt, fftconvolve
SR=44100; R=np.random.default_rng(11); TAU=2*np.pi
N={n:i for i,n in enumerate(['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'])}; N.update({'Bb':10,'Eb':3})
def hz(n): m=re.match(r'([A-G][#b]?)(-?\d)',n); return 440*2**((N[m[1]]+12*(int(m[2])+1)-69)/12)
def env(n,a,r,s=1.,curve=1.5): t=np.arange(n)/SR; d=n/SR; e=np.minimum(1,t/max(a,1e-3))**curve; return e*np.clip((d-t)/max(r,1e-3),0,1)**1.4*s
def bp(x,f,q,g=1): w=TAU*f/SR; al=np.sin(w)/(2*q); return lfilter(np.array([al,0,-al])*g/(1+al),[1,-2*np.cos(w)/(1+al),(1-al)/(1+al)],x)
def lp(x,f,o=2): return sosfilt(butter(o,min(f,SR*.45),fs=SR,output='sos'),x,axis=-1)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x,axis=-1)
def saw(f,n,det,drift=3,vib=0,vr=5.2):
    t=np.arange(n)/SR; k=max(4,int(n/SR*3)+3); dr=np.interp(t,np.linspace(0,n/SR,k),R.normal(0,drift,k)); c=det+dr+(vib*np.minimum(1,t/.9)*np.sin(TAU*vr*t+R.uniform(0,6)) if vib else 0); fr=f*2**(c/1200); dt=fr/SR; p=(np.cumsum(dt)+R.uniform())%1; y=2*p-1
    a=p<dt; b=p>1-dt; q=p[a]/dt[a]; y[a]-=q+q-q*q-1; q=(p[b]-1)/dt[b]; y[b]-=q*q+q+q+1; return y
def ens(f,n,voices=7,spread=9,vib=0,drift=3):
    o=np.zeros((2,n))
    for i in range(voices): x=saw(f,n,(i-(voices-1)/2)/max(1,(voices-1)/2)*spread+R.uniform(-1,1),drift,vib,5+R.uniform(-.5,.6)); p=R.uniform(.15,.85); o[0]+=x*np.cos(p*1.57); o[1]+=x*np.sin(p*1.57)
    return o/voices**.7
def strings(f,d,v,br=.5,a=.7,r=1.3):
    n=int((d+r*.8)*SR); x=ens(f,n,7,8,7); x=lp(x,500+f*1.2+3200*br*v,2); x=x*.8+np.stack([bp(c,480,1.2,.35)+bp(c,1250,1.4,.25)+bp(c,2900,1.5,.18*br) for c in x]); return hp(x,max(35,f*.7))*env(n,a,r)*v*.34
def spicc(f,d,v,br=.6): n=int(.34*SR); t=np.arange(n)/SR; x=lp(ens(f,n,5,7),700+f*2+2600*br*v,2)*np.minimum(1,t/.008)*np.exp(-t*11); return x*v*.55
FM={'ah':[(730,5,1),(1090,7,.55),(2440,9,.22),(3300,10,.10)],'oo':[(320,4,1),(800,6,.30),(2240,9,.05)],'oh':[(500,4,1),(880,6,.55),(2540,9,.10)]}
def choir(f,d,v,vow='ah',a=.9,r=1.6): n=int((d+r*.8)*SR); s=ens(f,n,8,14,16,6); s=lp(s,3800); o=sum(np.stack([bp(c,ff,q,g) for c in s]) for ff,q,g in FM[vow])+.10*lp(s,f*1.6); b=lp(R.normal(size=(2,n)),5000)*.012; return (o*1.25+b)*env(n,a,r)*v*.62
def harp(f,d,v,br=.5):
    L=min(4.5,2+300/f); n=int(L*SR); P=SR/f; k=int(P-.5); fr=P-.5-k; ex=np.zeros(n); b=R.uniform(-1,1,k+1); b=lfilter([.5+.4*br*v],[1,-(.5-.4*br*v)],b); b=b-np.roll(b,max(1,int(k*.19))); ex[:k+1]=b; g=.9985**(1/(f/220)**.35) if f>220 else .9986; a=np.zeros(k+3); a[0]=1; a[k]=-g*(1-fr)*.5; a[k+1]=-g*.5; a[k+2]=-g*fr*.5; y=lfilter([1],a,ex); y=hp(y,60)*np.clip((L-np.arange(n)/SR)/.4,0,1); p=.5+np.clip(np.log2(f/300)*.12,-.3,.3); return np.stack([y*np.cos(p*1.57),y*np.sin(p*1.57)])*v*.55
def bell(f,d,v,k=1,parts=((.5,.35,1),(1,1,.75),(1.19,.55,.55),(1.5,.28,.5),(2,.75,.42),(2.51,.2,.25),(3.01,.28,.2),(4.17,.2,.13),(5.43,.12,.09))):
    L=min(9,5.5*k*(500/f)**.3); n=int(L*SR); t=np.arange(n)/SR; o=np.zeros((2,n))
    for q,a,dc in parts:
        if f*q>15000: continue
        for c in (0,1): o[c]+=a*np.exp(-t*(1.15/(dc*k*(500/f)**.3)))*np.sin(TAU*f*q*(1+R.uniform(-.0006,.0006))*t+R.uniform(0,6))
    o*=np.minimum(1,t/.002); return o*v*.22*np.clip((L-t)/.5,0,1)
def cel(f,d,v): return bell(f,d,v*1.5,.42,((1,1,1),(2.0,.22,.5),(4.02,.16,.22),(6.9,.05,.10)))
def horn(f,d,v,a=.16,r=.5): n=int((d+r*.8)*SR); t=np.arange(n)/SR; e=env(n,a,r,1,1.2); o=np.zeros((2,n)); [o.__iadd__(np.stack([sum((e**(1+h*.42/max(v,.2)))*(1/h**.75)*np.sin(TAU*f*h*2**((det+2.2*np.sin(TAU*4.8*t+ph)*np.minimum(1,t/1.2))/1200)*t+R.uniform(0,6)) for h in range(1,11) if f*h<9000)*g for g in gg])) for det,ph,gg in ((-3,0,(1,.5)),(4,2,(.5,1)),(0,4,(.8,.8)))]; return lp(o,2600)*v*.15
def flute(f,d,v): n=int((d+.25)*SR); t=np.arange(n)/SR; e=env(n,.09,.28,1,1); vb=2**(13*np.sin(TAU*5.1*t)*np.clip((t-.25)/.6,0,1)/1200); ph=TAU*np.cumsum(f*vb)/SR; am=1+.10*np.sin(TAU*5.1*t+.6)*np.clip((t-.25)/.6,0,1); y=(np.sin(ph)+.30*np.sin(2*ph)*e+.10*np.sin(3*ph)*e+.03*np.sin(4*ph))*am; nz=bp(R.normal(size=n),min(f*1.02,8000),6,.55)+bp(R.normal(size=n),3500,.8,.035); y=(y*.42+nz*.5)*e; return np.stack([y*.8,y*.62])*v*.62
def bass(f,d,v): n=int((d+.6)*SR); t=np.arange(n)/SR; x=np.sin(TAU*f*t)+.4*np.sin(TAU*2*f*t+.5)+.12*np.sin(TAU*3*f*t); s=lp(ens(f,n,4,6),260); return (np.stack([x,x])*.5+s*.5)*env(n,.3,.9)*v*.42
def pizz(f,d,v): n=int(.9*SR); t=np.arange(n)/SR; x=(np.sin(TAU*f*t)+.5*np.sin(TAU*2*f*t)*np.exp(-t*8)+.25*np.sin(TAU*3*f*t)*np.exp(-t*14))*np.exp(-t*6)*np.minimum(1,t/.004); return np.stack([x*.75,x*.75])*v*.6
def taiko(f,d,v): n=int(1.6*SR); t=np.arange(n)/SR; ph=TAU*np.cumsum(f*(1+1.5*np.exp(-t*34)))/SR; x=np.sin(ph)*np.exp(-t*4.4)+.45*np.sin(ph*1.59)*np.exp(-t*9)+lp(R.normal(size=n),1800)*np.exp(-t*42)*1.0; p=R.uniform(.4,.6); return np.stack([x*(1-p),x*p])*1.7*np.minimum(1,t/.0015)*v*.75
def gliss(f,d,v): n=int(d*SR); x=ens(f,n,8,30,30,20); t=np.linspace(0,1,n); return lp(x,2600)*(t**2)*v*.3
def princ(f,d,v): # a principal: one rank of open pipes and the octave over it, with the breath before the tone
    n=int((d+.5)*SR); t=np.arange(n)/SR; e=env(n,.10,.45,1,1.1); o=np.zeros((2,n))
    for q,a in ((1,1),(2,.42),(3,.16),(4,.20),(6,.05),(8,.05)):
        if f*q>9000: continue
        for c,dt in ((0,-1.6),(1,1.6)): o[c]+=a*np.sin(TAU*f*q*2**(dt/1200)*t+R.uniform(0,6))
    w=bp(R.normal(size=n),min(f*2.6,7000),2,.5)*(.05+.35*np.exp(-t*26)); return (o*.5+w)*e*v*.42
def reed(f,d,v): n=int((d+.3)*SR); x=ens(f,n,3,4,4); return lp(np.stack([bp(c,f*2,.8,.5)+bp(c,900,1.2,.5)+c*.2 for c in x]),2600)*env(n,.05,.25,1,1)*v*.5
def wood(f,d,v): # a bar of rosewood under a soft mallet
    n=int(1.4*SR); t=np.arange(n)/SR; x=(np.sin(TAU*f*t)*np.exp(-t*(2.6+f/300))+.24*np.sin(TAU*3.94*f*t+.4)*np.exp(-t*17)+.07*np.sin(TAU*9.2*f*t)*np.exp(-t*36)+lp(R.normal(size=n),1800)*np.exp(-t*120)*.25)*np.minimum(1,t/.0025); p=R.uniform(.34,.66); return np.stack([x*(1-p),x*p])*v*1.1
def skin(f,d,v): # fingers on a small drum
    n=int(.9*SR); t=np.arange(n)/SR; ph=TAU*np.cumsum(f*(1+.35*np.exp(-t*30)))/SR; x=np.sin(ph)*np.exp(-t*9)+.4*np.sin(ph*1.59)*np.exp(-t*15)+.18*np.sin(ph*2.3)*np.exp(-t*24)+lp(R.normal(size=n),2600)*np.exp(-t*90)*.5; p=R.uniform(.38,.62); return np.stack([x*(1-p),x*p])*v*.9
INS=dict(wd=wood,sk=skin,pr=princ,rd=reed,str=strings,sp=spicc,ch=choir,oo=lambda f,d,v:choir(f,d,v,'oo',1.4,2.2),oh=lambda f,d,v:choir(f,d,v,'oh'),harp=harp,bell=bell,cel=cel,horn=horn,fl=flute,bs=bass,pz=pizz,tk=taiko)
def ir(T=3.4,seed=2): r=np.random.default_rng(seed); n=int(T*SR); t=np.arange(n)/SR; o=np.zeros((2,n)); 
IRS={}
def reverb(x,T=3.6,br=5200):
    if (T,br) not in IRS:
        r=np.random.default_rng(5); n=int(T*1.25*SR); t=np.arange(n)/SR; o=[]
        for c in (0,1): w=r.normal(size=n); lo=lp(w,900)*1.9*np.exp(-t*6.9/T); mi=hp(lp(w,br),900)*np.exp(-t*6.9/(T*.72)); hi=hp(w,br)*.35*np.exp(-t*6.9/(T*.35)); y=(lo+mi+hi)*np.minimum(1,t/.022); [y.__setitem__(int((.011+.0137*k+r.uniform(0,.006))*SR),y[int((.011+.0137*k)*SR)]+(.9**k)*3.) for k in range(7)]; o.append(y/np.sqrt((y**2).sum()))
        IRS[(T,br)]=np.stack(o)
    return np.stack([fftconvolve(x[c],IRS[(T,br)][c]) for c in (0,1)])
class Song:
    def __init__(s,bpm,beats,tail=6,loop=True): s.b=60/bpm; s.L=int(round(beats*s.b*SR)); s.n=s.L+int(tail*SR); s.dry=np.zeros((2,s.n+SR*8)); s.wet=s.dry.copy(); s.loop=loop
    def add(s,ins,beat,note,dur,v=.6,wet=.35,hum=.012):
        f=hz(note) if isinstance(note,str) else note; x=INS[ins](f,dur*s.b,v*R.uniform(.93,1.05)); i=max(0,int((beat*s.b+R.uniform(-hum,hum))*SR)); x=x[:,:s.dry.shape[1]-i]; s.dry[:,i:i+x.shape[1]]+=x*(1-wet*.5); s.wet[:,i:i+x.shape[1]]+=x*wet
    def chord(s,ins,beat,notes,dur,v=.5,wet=.4,roll=0): [s.add(ins,beat+k*roll,q,dur-k*roll,v,wet) for k,q in enumerate(notes.split())]
    def mel(s,ins,beat,line,v=.6,wet=.4,tr=0):
        for tok in line.split():
            if tok=='|': continue
            q,l=tok.split(':'); l=float(l)
            if q!='-': s.add(ins,beat,hz(q)*2**(tr/12),l,v,wet)
            beat+=l
    def out(s,name,gain=1.,T=3.6,rv=.9,fade=None):
        x=s.dry+0; w=reverb(s.wet,T)[:,:s.n+SR*8]; x=x[:,:w.shape[1]]; x+=w[:,:x.shape[1]]*rv*2.2
        if s.loop: y=x[:,:s.L].copy(); r=x[:,s.L:2*s.L]; y[:,:r.shape[1]]+=r
        else: y=x[:,:s.n]; y[:,-int(1.5*SR):]*=np.linspace(1,0,int(1.5*SR))**1.5
        y=hp(np.concatenate([y,y,y],1),28)[:,y.shape[1]:2*y.shape[1]] if s.loop else hp(y,28); rms=np.sqrt((y**2).mean()); y=y*(.085/rms)*gain; y=np.tanh(y*1.15)/1.15; pk=np.abs(y).max(); y=y*min(1,.93/pk)
        if s.loop: k=int(.5*SR); y=np.concatenate([y[:,-k:],y,y[:,:k]],1)
        os.makedirs('public/snd',exist_ok=True); p=subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-b:a','112k',f'public/snd/{name}.mp3'],input=y.T.astype('<f4').tobytes()); print(name,'%.2fs'%(s.L/SR),'peak %.2f'%pk,os.path.getsize(f'public/snd/{name}.mp3')//1024,'KB',flush=True)
A='D4:2 A4:1 | G4:2 F4:1 | E4:1.5 F4:.5 G4:1 | A4:3 | C5:2 A4:1 | B4:2 G4:1 | A4:1.5 G4:.5 E4:1 | F4:3 |'; B='D4:2 A4:1 | D5:2 C5:1 | B4:1.5 C5:.5 D5:1 | E5:3 | F5:1.5 E5:.5 D5:1 | C5:2 A4:1 | G4:1.5 F4:.5 E4:1 | D4:3 |'
AM,BM=[x.replace('F4','F#4').replace('F5','F#5').replace('C5','C#5') for x in (A,B)]
CH=['D3 A3 F4','C3 G3 D4','C3 G3 E4','A2 E3 C4','F3 C4 A4','G3 D4 B4','A2 E3 C4','D3 A3 F4','D3 A3 F4','G2 D3 B3','G2 D3 B3','A2 E3 C4','D3 A3 F4','F3 C4 A4','C3 G3 E4','D3 A3 D4']; CM=['D3 A3 F#4','A2 E3 C#4','A2 E3 G3','F#2 C#3 A3','B2 F#3 D4','G2 D3 B3','A2 E3 C#4','D3 A3 F#4','D3 A3 F#4','B2 F#3 D4','G2 D3 B3','A2 E3 C#4','D3 A3 F#4','F#2 C#3 A3','G2 D3 A3','D3 A3 D4']
up=lambda n,o=1: re.sub(r'(-?\d)$',lambda m:str(int(m[1])+o),n)
def z0(): # inside the bell
    s=Song(50,48); [s.add('bs',b,'D2',12.5,.55,.3) for b in range(0,48,12)]; [s.chord('oo',b,c,12,.30,.6) for b,c in ((0,'D3 A3'),(12,'D3 G3'),(24,'C3 G3'),(36,'D3 A3 E4'))]; [s.add('cel',b,n,3,v,.75) for b,n,v in ((3,'D5',.45),(5,'A5',.4),(11,'G5',.35),(13,'F5',.4),(19,'E5',.4),(23,'A4',.4),(27,'C6',.33),(30,'B5',.33),(35,'A5',.4),(41,'E5',.33),(43,'D5',.42))]; [s.add('bell',b,'D3',6,.25,.8) for b in (0,24)]; s.out('z0',.62,5.2,1.2)
def harpbar(s,b,c,v,pat=(0,1,2,3,2,1),br=1):
    q=c.split(); q=q+[up(q[0]) if len(q)<4 else q[3]]; q=q+[up(q[1])]
    for i,k in enumerate(pat): s.add('harp',b+i*3/len(pat),q[k%len(q)],1,v*(1 if i==0 else .78),.4)
def z1(): # HUM
    s=Song(69,96)
    for i in range(32):
        c=CH[i%16]; b=i*3; harpbar(s,b,c,.42 if i<16 else .5)
        if i%2==0 or i%16 in(5,11,13,15): s.chord('str',b,c,3.2 if i%2 or (i%16 in(4,10,12,14)) else 6.2,.30 if i<16 else .38,.5)
        if i%2==0: s.add('bs',b,up(c.split()[0],-1) if hz(c.split()[0])>90 else c.split()[0],6,.42,.2)
    s.mel('fl',48,A,.52,.55); s.mel('fl',72,B,.60,.55); s.mel('cel',72,'- :1'.replace('- ','-')+' A5:1 F5:1 | -:1 D6:1 B5:1 | -:1 G5:1 D6:1 | -:1 C6:1 E6:1 | -:1 A5:1 F6:1 | -:1 C6:1 F5:1 | -:1 G5:1 C6:1 | D6:3',.3,.6); [s.add('bell',b,n,4,.16,.7) for b,n in((0,'D4'),(24,'A3'),(48,'D4'))]; s.out('z1',.92)
def z2(): # PRIME
    s=Song(96,96); C2=['F3 C4 A4','C3 G3 E4','D3 A3 F4','A2 E3 C4','F3 C4 A4','C3 G3 E4','G3 D4 B4','G3 D4 B4','F3 C4 A4','G3 D4 B4','C3 G3 E4','A2 E3 C4','D3 A3 F4','G3 D4 B4','C3 G3 E4','C3 G3 E4']
    for i in range(32):
        c=C2[i%16]; b=i*3; q=c.split(); q=q+[up(q[0]),up(q[1]),up(q[2])]; [s.add('harp',b+k*.5,q[j],.5,.44*(1 if k in(0,3) else .7),.35) for k,j in enumerate((0,2,3,4,3,2) if i%2==0 else (1,3,5,3,2,1))]; s.add('pz',b,q[0] if hz(q[0])<140 else up(q[0],-1),1,.5,.2); s.add('pz',b+2,q[1] if hz(q[1])<200 else up(q[1],-1),1,.3,.2)
        if i>=8: s.chord('str',b,' '.join(q[1:4]),3.1,.26 if i<16 else .36,.45)
    M='C5:1.5 D5:.5 E5:1 | G5:2 E5:1 | F5:1.5 E5:.5 D5:1 | C5:3 | A4:1.5 C5:.5 F5:1 | E5:2 C5:1 | D5:1 B4:1 G4:1 | B4:3 | C5:1.5 D5:.5 E5:1 | D5:1 G5:2 | E5:1.5 D5:.5 C5:1 | E5:3 | F5:1 A5:1 F5:1 | D5:1 G5:1 B5:1 | C6:3 | -:3'
    s.mel('fl',24,' '.join(M.split('|')[:8]),.5,.45); s.mel('horn',48,M,.55,.5,-12); s.mel('cel',48,M,.34,.5,12); s.mel('str',72,' '.join(M.split('|')[8:]),.4,.5); s.out('z2',.88,2.8)
def z7(): # DUET: one asks in bronze, the other answers in wool, and then neither waits any longer
    s=Song(92,128); C7=['F3 C4 A4','C3 G3 E4','D3 A3 F4','Bb2 F3 D4','F3 C4 A4','A2 E3 C4','Bb2 F3 D4','C3 G3 E4','D3 A3 F4','A2 E3 C4','Bb2 F3 D4','F3 C4 A4','G2 D3 Bb3','D3 A3 F4','Bb2 F3 D4','C3 G3 E4']
    for i in range(32):
        c=C7[i%16]; b=i*4; q=c.split(); r=q[0] if hz(q[0])<125 else up(q[0],-1); lo=.8 if i<8 or i>=28 else 1
        for k,(j,o) in enumerate(((0,0),(2,0),(1,0),(2,0),(0,1),(2,0),(1,0),(2,0))): s.add('harp',b+k*.5,up(q[j],o),.5,(.40 if k%4==0 else .25)*lo,.4)
        s.add('pz',b,r,1,.52*lo,.2); s.add('pz',b+2.5,q[1] if hz(q[1])<200 else up(q[1],-1),1,.34*lo,.2); s.add('pz',b+3,r,1,.30*lo,.2)
        if 8<=i<28: s.chord('str',b,c,4.2,.22 if i<16 else .31,.5)
        if i>=16 and i%2==0: s.add('bs',b,r,8 if C7[(i+1)%16].split()[0]==q[0] else 4,.34,.2)
    ask=['C5:1 A4:.5 C5:.5 F5:2 | E5:1 D5:.5 E5:.5 C5:2','A4:1 C5:.5 D5:.5 F5:2 | G5:1 E5:.5 C5:.5 A4:2','D5:1 F5:.5 G5:.5 A5:2 | G5:1 E5:.5 D5:.5 C5:2','Bb4:1 D5:.5 F5:.5 G5:2 | F5:1 D5:.5 F5:.5 A5:2']
    say=['-:1 F5:.5 G5:.5 A5:1.5 F5:.5 | D5:1 F5:1 D5:2','-:1 D5:.5 F5:.5 Bb5:1.5 A5:.5 | G5:1 E5:1 C5:2','-:1 D5:.5 F5:.5 Bb5:1.5 A5:.5 | A5:1 G5:.5 A5:.5 F5:2','-:1 F5:.5 D5:.5 Bb5:1.5 A5:.5 | G5:1 E5:.5 G5:.5 C6:2']
    for k in range(4):
        b=k*16; s.mel('cel',b,ask[k],.50,.5); s.mel('bell',b,ask[k],.13,.7,-12); s.mel('fl',b+8,say[k],.46,.55)
    for k in range(4): # together: each one's line under the other's
        b=64+k*16; s.mel('cel',b,ask[k],.46,.5); s.mel('fl',b+8,say[k],.50,.55)
        if k<3: s.mel('horn',b+8,ask[(k+1)%4].replace('5','4'),.26,.5); s.mel('oo',b,say[k-1],.15,.6,-12)
    s.out('z7',.86,3.4)
def z3(): # TIERCE
    s=Song(100,128); C3=['D3 A3 F4','D3 A3 F4','F3 C4 A4','G3 D4 B4','D3 A3 F4','C3 G3 E4','Bb2 F3 D4','A2 E3 C#4']
    for i in range(32):
        c=C3[i%8]; b=i*4; q=c.split(); r=q[0] if hz(q[0])<150 else up(q[0],-1); [s.add('sp',b+k*.5,(r,up(r),q[1],up(r),q[2],up(r),q[1],r)[k],.5,(.62 if k%4==0 else .42)*(1 if i>=4 else .75),.25) for k in range(8)]; s.add('bs',b,r if hz(r)<100 else up(r,-1),4,.5,.2)
        if i>=4: [s.add('tk',b+t,58 if t%2==0 else 74,1,v,.35) for t,v in ((0,.8),(1.5,.4),(2.5,.45),(3,.6))+(((3.5,.5),(3.75,.4)) if i%4==3 else ())]
        if i>=8: s.chord('str',b,' '.join(q),4.1,.36 if i<16 else .48,.4)
        if i>=16: s.chord('ch',b,' '.join([q[1],q[2]]),4.1,.30 if i<24 else .42,.55)
    T='D4:3 A4:1 | G4:2 F4:2 | C5:3 A4:1 | B4:4 | A4:2 D5:2 | E5:3 C5:1 | D5:2 Bb4:2 | A4:4'; s.mel('horn',32,T,.62,.45); s.mel('horn',64,T,.75,.45); s.mel('horn',64,T,.5,.45,-12); s.mel('str',96,T,.6,.5,12); s.mel('horn',96,T,.78,.45); s.out('z3',1.0,2.6)
def z4(): # QUINT
    s=Song(48,64,8); [s.chord('oo',b,c,8.4,.34,.65) for b,c in((0,'A2 E3 A3'),(8,'G2 D3 A3'),(16,'F2 C3 G3'),(24,'A2 E3 B3'),(32,'D3 A3 E4'),(40,'C3 G3 D4'),(48,'F2 C3 A3'),(56,'E3 B3 E4'))]; [s.add('bs',b,n,8,.5,.3) for b,n in((0,'A1'),(8,'G1'),(16,'F1'),(24,'A1'),(32,'D2'),(40,'C2'),(48,'F1'),(56,'E2'))]
    [s.add('cel',b,n,3,v,.8) for b,n,v in((1,'E6',.36),(2.5,'B5',.3),(4,'A5',.36),(9,'D6',.33),(11,'A5',.3),(13,'E5',.33),(17,'G5',.36),(18.5,'C6',.3),(20,'G6',.3),(26,'E6',.33),(28,'B5',.3),(33,'A5',.4),(34,'E6',.33),(35,'F6',.36),(37,'E6',.3),(41,'D6',.36),(42,'G5',.3),(45,'E6',.28),(49,'C6',.36),(50.5,'A5',.3),(52,'F5',.33),(57,'E5',.36),(59,'B5',.3),(61,'E6',.33))]; [s.add('str',b,n,7,.13,.8) for b,n in((4,'E6'),(20,'D6'),(36,'E6'),(52,'C6'))]; s.mel('fl',32,'E5:3 F5:1 E5:4 | D5:3 E5:1 G4:4 | A4:3 C5:1 F5:4 | E5:8',.34,.75); s.out('z4',.72,5.6,1.15)
def z5(): # NOMINAL
    s=Song(76,96)
    for i in range(32):
        c=CH[i%16]; b=i*3; q=c.split(); harpbar(s,b,' '.join(up(x) for x in q),.40,(0,1,2,3,4,3)); s.chord('str',b,' '.join(q[1:]+[up(q[0])]),3.1,.34 if i<16 else .5,.5); s.add('bs',b,q[0] if hz(q[0])<100 else up(q[0],-1),3,.45,.2)
        if i>=8: s.chord('ch',b,' '.join(q[1:]),3.1,.22 if i<16 else .38,.6)
        if i>=16: s.add('tk',b,55,1,.45,.4)
    s.mel('fl',0,A,.42,.5,12); s.mel('fl',24,B,.46,.5); s.mel('str',48,A,.5,.5,12); s.mel('horn',48,A,.6,.5); s.mel('str',72,B,.62,.5,12); s.mel('horn',72,B,.75,.5); s.mel('ch',72,B,.34,.6,12); [s.add('cel',48+i*3+2,n,1,.3,.6) for i,n in enumerate('A6 G6 E6 C6 C7 B6 E6 D6 A6 D7 B6 E7 D7 A6 G6 D6'.split())]; s.out('z5',1.0,3.8)
def credits():
    s=Song(84,96)
    for i in range(32):
        c=CM[i%16]; b=i*3; q=c.split(); r=q[0]; s.add('pz',b,r,1,.5,.25); [s.add('harp',b+k,x,1,.36,.4) for k in(1,2) for x in q[1:]]; harpbar(s,b,' '.join(up(x) for x in q),.22,(0,2,3,4,3,2)) if i>=8 else None
        if i>=8: s.chord('str',b,' '.join(q),3.1,.28 if i<16 else .42,.5)
        if i>=16: s.chord('ch',b,' '.join(q[1:]),3.1,.26,.6)
    s.mel('cel',0,AM,.5,.55,12); s.mel('fl',24,BM,.55,.5); s.mel('str',48,AM,.55,.5,12); s.mel('horn',48,AM,.5,.5); s.mel('str',72,BM,.62,.5,12); s.mel('horn',72,BM,.62,.5); s.mel('cel',72,BM,.36,.5,24); s.out('credits',.92)
def title(): s=Song(60,10,5,False); s.add('bell',0,'D3',6,.9,.7); s.add('tk',0,48,1,.7,.5); [(s.chord('str',b,c,l,v,.5),s.chord('ch',b,c,l,v*.8,.6)) for b,c,l,v in((.3,'D2 A2 D3 A3',2.9,.4),(3,'F2 C3 F3 A3 C4',2.1,.62),(5,'G2 D3 G3 B3 D4',2.1,.78),(7,'D2 A2 D3 A3 D4 F#4',4,.95))]; s.mel('horn',3,'A3:1 C4:1 D4:1 G4:1 F#4:3.5',.8,.5); s.add('tk',3,52,1,.6,.5); s.add('tk',7,48,1,.9,.5); [s.add('harp',6.2+i*.1,n,1,.4,.5) for i,n in enumerate('D4 F#4 A4 D5 F#5 A5 D6 F#6'.split())]; s.out('title',1.3,4.2)
def wake(): s=Song(60,9,4,False); [s.chord(k,b,c,l,v,.5) for k,b,c,l,v in(('str',.2,'D2 A2 D3',3.2,.55),('oh',.4,'D3 F3 A3',3,.4),('str',3.1,'Bb1 F2 Bb2 D3 F3',2.6,.75),('ch',3.1,'D3 F3 Bb3',2.6,.6),('str',5.6,'C2 G2 C3 E3 G3',1.6,.85),('str',7,'D2 A2 D3 F#3 A3 D4',4,1),('ch',7,'D3 F#3 A3 D4 A4',4,.85))]; s.mel('horn',2.1,'D3:1 A3:1.6 G3:.9 E3:.5 G3:.9 A3:4',.95,.45); s.mel('horn',2.1,'D2:1 D2:1.6 C2:.9 C2:.5 C2:.9 D2:4',.8,.4); [s.add('tk',t,46,1,v,.45) for t,v in((0,.9),(3.1,.9),(5.6,.6),(6.2,.6),(6.6,.7),(7,1))]; s.out('wake',1.45,3.8)
def lift():
    s=Song(90,24,5,False)
    for i in range(8): c=CH[8+i]; b=i*3; q=c.split(); v=.4+i*.05; s.chord('str',b,c+' '+up(q[0]),3.1,v,.45); harpbar(s,b,' '.join(up(x) for x in q),.5,(0,1,2,3,4,3)); s.add('bs',b,q[0] if hz(q[0])<100 else up(q[0],-1),3,.5,.2); s.add('tk',b,52,1,.4+.04*i,.4); i>1 and s.chord('ch',b,' '.join(q[1:]),3.1,.2+i*.05,.6)
    s.mel('horn',0,B,.72,.45); s.mel('str',0,B,.55,.5,12); s.chord('str',24,'D3 A3 D4 F#4 A4',3,.5,.6); s.out('lift',1.25,3.6)
def z8(): # THE ORGAN: long breaths in three, and a small tune that somebody whistles on the bench
    s=Song(84,96); C8=['D3 A3 F4','D3 Bb3 G4','C3 G3 E4','F3 C4 A4','Bb2 F3 D4','G2 D3 Bb3','A2 E3 C4','D3 A3 F4','D3 A3 F4','F3 C4 A4','G2 D3 Bb3','C3 G3 E4','F3 C4 A4','Bb2 F3 D4','A2 E3 C4','D3 A3 D4']
    for i in range(32):
        c=C8[i%16]; b=i*3; q=c.split(); r=q[0] if hz(q[0])<125 else up(q[0],-1); full=8<=i<30
        s.chord('pr',b,c,3.05,.20 if not full else .27,.55); s.add('pr',b,r,3.05,.30,.4)
        if i>=16: s.chord('oo',b,' '.join(q[1:]),3.1,.17,.65)
        for k,(j,o) in enumerate(((0,1),(1,1),(2,1),(1,1),(2,1),(1,1))): s.add('cel',b+k*.5,up(q[j],o),.5,(.20 if k==0 else .11)*(1.2 if full else .8),.6)
        if full and i%2==0: s.add('pz',b,r,1,.42,.2); s.add('pz',b+4.0,q[1],1,.2,.2)
    M='A4:2 D5:1 | Bb4:1.5 A4:.5 G4:1 | E4:1 G4:1 C5:1 | A4:3 | D5:2 F5:1 | D5:1.5 C5:.5 Bb4:1 | A4:1 C5:1 E5:1 | D5:3 | F5:2 D5:1 | C5:1.5 A4:.5 F4:1 | G4:1 Bb4:1 D5:1 | E5:3 | F5:1.5 E5:.5 C5:1 | D5:1 Bb4:1 F4:1 | E4:1 A4:1 C5:1 | D5:3'
    s.mel('fl',24,' '.join(M.split('|')[:8]),.50,.6); s.mel('fl',48,M,.54,.55); s.mel('rd',48,M,.24,.55,-12); s.mel('cel',72,' '.join(M.split('|')[8:]),.32,.6,12); s.mel('horn',72,'A3:3 | A3:3 | Bb3:3 | C4:3 | A3:3 | D4:3 | C4:3 | A3:3',.26,.5); s.out('z8',.84,4.2)
def z9(): # THE STRINGS: a harp that never quite stops, and slow strings below it
    s=Song(76,96); C9=['F#3 C#4 A4','D3 A3 F#4','A2 E3 C#4','E3 B3 G#4','F#3 C#4 A4','D3 A3 F#4','B2 F#3 D4','C#3 G#3 E4','D3 A3 F#4','E3 B3 G#4','A2 E3 C#4','F#3 C#4 A4','B2 F#3 D4','D3 A3 F#4','E3 B3 G#4','A2 E3 C#4']
    for i in range(32):
        c=C9[i%16]; b=i*3; q=c.split(); q=q+[up(q[0]),up(q[1]),up(q[2])]; r=q[0] if hz(q[0])<125 else up(q[0],-1); g=.75 if i<8 or i>=28 else 1
        for k,j in enumerate((0,1,2,3,4,5,4,3,2,1,2,1) if i%2==0 else (0,2,1,3,2,5,3,4,2,3,1,2)): s.add('harp',b+k*.25,q[j],.5,(.36 if k==0 else .21 if k%3 else .26)*g,.5)
        if i%2==0: s.add('bs',b,r,6 if C9[(i+1)%16].split()[0]==c.split()[0] else 3,.32,.2)
        if i>=8: s.chord('str',b,c,3.2,.19 if i<16 else .28,.55)
    M='C#5:2 A4:1 | F#4:2 A4:1 | C#5:1.5 E5:.5 C#5:1 | B4:3 | A4:2 C#5:1 | F#5:2 E5:1 | D5:1.5 C#5:.5 B4:1 | C#5:3 | F#5:2 A5:1 | G#5:1.5 F#5:.5 E5:1 | E5:1 C#5:1 A4:1 | C#5:3 | D5:1.5 F#5:.5 B5:1 | A5:2 F#5:1 | E5:1 G#5:1 B5:1 | A5:3'
    s.mel('fl',24,' '.join(M.split('|')[:8]),.44,.55); s.mel('str',48,M,.42,.5); s.mel('cel',48,M,.22,.6,12); s.mel('horn',72,' '.join(M.split('|')[8:]),.34,.5,-12); s.out('z9',.86,3.6)
def z11(): # THE RAIN: it drips on wood in threes and twos, somebody drums along with two fingers, and a flute keeps dry under the eaves
    s=Song(84,96); C=['D3 A3 F4','Bb2 F3 D4','F3 C4 A4','C3 G3 E4','D3 A3 F4','G2 D3 Bb3','Bb2 F3 D4','A2 E3 C4','D3 A3 F4','F3 C4 A4','G2 D3 Bb3','C3 G3 E4']
    A=[0,3,6,8,11,14]; T=[1,2,4,5,7,9,10,12,13,15]
    for i in range(24):
        c=C[i%12]; b=i*4; q=c.split(); q=q+[up(x) for x in q]; r=q[0] if hz(q[0])<125 else up(q[0],-1); lo=.72 if i<4 or i>=22 else 1
        for k,j in zip(A,(0,2,1,3,2,4) if i%2==0 else (0,1,2,4,3,2)): s.add('wd',b+k/4,q[j],1,(.60 if k in(0,8) else .44)*lo,.35)
        if i>=2: # the quick ones in between, high up and hardly there
            for k in T:
                if (k*7+i*5)%11<(4 if i<8 else 6): s.add('wd',b+k/4,up(q[(k+i)%3+1]),1,.17*lo,.6)
        if i>=4: s.add('sk',b,98,1,.50,.25); s.add('sk',b+1.5,147,1,.26,.25); s.add('sk',b+2,110,1,.36,.25); s.add('sk',b+3.25,165,1,.18,.3)
        if i>=8 and i<22: s.add('sk',b+.75,165,1,.15,.3); s.add('sk',b+2.75,147,1,.22,.3); s.add('sk',b+3.5,147,1,.20,.3)
        if i%2==0: s.add('bs',b,r,4,.34,.2); s.add('bs',b+4,(lambda x:x if hz(x)<125 else up(x,-1))(C[(i+1)%12].split()[0]),4,.30,.2)
        if i>=8: s.chord('str',b,c,4.2,.17 if i<12 else .25,.55)
        if i%4==3: [s.add('cel',b+2+k*.25,n,1,.20-.02*k,.8) for k,n in enumerate(('D6','C6','A5','G5'))]
    M=['-:1 A4:.5 C5:.5 D5:2 | F5:1.5 D5:.5 C5:1 A4:1 | C5:1 A4:.5 C5:.5 F5:2 | E5:1 D5:.5 C5:.5 G4:2','-:1 A4:.5 C5:.5 D5:1 F5:1 | G5:1.5 F5:.5 D5:2 | F5:1 D5:.5 C5:.5 Bb4:1 D5:1 | C5:1 E5:1 A4:2','A5:1.5 F5:.5 D5:2 | C5:1 F5:.5 G5:.5 A5:2 | Bb5:1 A5:.5 G5:.5 D5:2 | G5:1 E5:.5 D5:.5 C5:2']
    s.mel('fl',16,M[1],.36,.6); s.mel('fl',32,M[2],.42,.55); s.mel('fl',48,M[0],.46,.55); s.mel('fl',64,M[1],.46,.55); s.mel('fl',80,M[2].rsplit('|',1)[0],.40,.6)
    s.mel('wd',48,M[0],.34,.5,12); s.mel('wd',64,M[1],.34,.5,12); s.mel('oo',48,'F4:4 | F4:4 | A4:4 | G4:4 | F4:4 | G4:4 | F4:4 | E4:4',.20,.7); s.mel('horn',80,'D4:3 F4:1 | A4:3 F4:1 | G4:2 Bb4:2 | G4:4',.24,.6); s.out('z11',.80,3.0)
def z10(): # THE MOON: a lullaby that is not in a hurry
    s=Song(54,48); CA=['Bb2 F3 D4','Eb3 Bb3 G4','Bb2 F3 D4','F2 C3 A3','G2 D3 Bb3','Eb3 Bb3 G4','F2 C3 A3','Bb2 F3 D4']
    for i in range(16):
        c=CA[i%8]; b=i*3; q=c.split(); q=q+[up(q[0]),up(q[1])]
        for k,j in enumerate((0,1,2,3,2,1)): s.add('harp',b+k*.5,q[j],.5,(.24 if k==0 else .15),.6)
        s.chord('oo',b,c,3.1,.15 if i<8 else .22,.7)
        if i%2==0: s.add('bs',b,q[0] if hz(q[0])<125 else up(q[0],-1),6,.24,.3)
    M='D5:2 F5:1 | G5:2 Eb5:1 | D5:1.5 C5:.5 Bb4:1 | C5:3 | Bb4:1 D5:1 G5:1 | F5:1.5 Eb5:.5 G4:1 | A4:1 C5:1 Eb5:1 | D5:3'
    s.mel('cel',0,M,.20,.8); s.mel('cel',24,M,.17,.8,12); s.mel('fl',24,M,.36,.6); [s.add('bell',b,n,5,.10,.8) for b,n in((0,'Bb3'),(12,'F3'),(24,'Bb3'),(36,'G3'))]; s.out('z10',.58,5,1.2)
def sing(): s=Song(90,24,6,False); [(s.chord('str',i*6,c,6.2,.45+i*.14,.5),s.chord('ch',i*6,c,6.2,.4+i*.12,.6)) for i,c in enumerate(['D3 A3 D4 F#4','B2 F#3 D4 F#4','G2 D3 B3 G4','A2 E3 C#4 A4'])]; [s.add('harp',i*.5,n,1,.4+i*.006,.5) for i,n in enumerate(('D4 F#4 A4 D5 F#5 A5 '*2+'B3 D4 F#4 B4 D5 F#5 '*2+'G3 B3 D4 G4 B4 D5 '*2+'A3 C#4 E4 A4 C#5 E5 '*2).split())]; s.mel('horn',6,BM.split('|')[0]+' '+BM.split('|')[1]+' B4:1.5 C#5:.5 D5:1 E5:3 F#5:1.5 E5:.5 C#5:1 E5:3',.8,.5); s.chord('str',24,'D3 A3 D4 F#4 A4 D5',4,.9,.5); s.chord('ch',24,'D4 F#4 A4 D5',4,.7,.6); [s.add('tk',t,50,1,v,.4) for t,v in((0,.7),(6,.7),(12,.8),(18,.8),(21,.6),(22,.6),(23,.7),(24,1))]; s.out('sing',1.3,4)
def fall(): # 14.5 s, cut dead
    s=Song(60,14.5,.1,False); [(s.chord('str',b,c,l,v,.4),s.chord('ch',b,c,l,v*.8,.5)) for b,c,l,v in((0,'A3 E4 A4',3,.25),(2.8,'D2 A2 F3 D4',3,.45),(5.6,'F2 C3 A3 F4',2.8,.55),(8.2,'G2 D3 B3 G4',2.4,.68),(10.4,'Bb2 F3 D4 Bb4',2.2,.8),(12.4,'A2 E3 C#4 A4 E5',2.4,1))]; s.mel('horn',2.8,'D4:1.8 A4:1 G4:1.8 F4:1 E4:1 F4:.7 G4:.9 A4:2 C5:1 E5:2',.8,.4); [s.add('tk',t,50,1,.3+.045*t,.35) for t in np.concatenate([np.arange(2.8,8,1.4),np.arange(8.4,11,.7),np.arange(11.2,13,.35),np.arange(13,14.4,.175)])]; [s.add('sp',2.8+k*.35,n,.3,.3+k*.014,.3) for k,n in enumerate(('D3 A3 D4 F4 '*2+'F3 C4 F4 A4 '*2+'G3 B3 D4 G4 '*2+'Bb3 D4 F4 Bb4 '+'A3 C#4 E4 A4').split())]
    s.n=int(14.62*SR); x=s.dry[:,:s.n]+reverb(s.wet,2.4)[:,:s.n]*1.8; y=x*(.11/np.sqrt((x**2).mean())); y=np.tanh(y*1.1); y[:,-int(.06*SR):]*=np.linspace(1,0,int(.06*SR)); subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-b:a','112k','public/snd/fall.mp3'],input=(y*.9).T.astype('<f4').tobytes()); print('fall')
def end(): # after the strike: the world wakes
    s=Song(80,24,7,False); q=[('D2 A2 D3 F#3 A3 D4',4.2,.85),('G2 D3 G3 B3 D4',3,.8),('B2 F#3 B3 D4 F#4',3,.85),('A2 E3 A3 C#4 E4',3,.9),('G2 D3 B3 D4 G4',3,.95),('A2 E3 C#4 E4 A4',3,1),('D2 A2 D3 A3 D4 F#4 A4',6,1)]; b=1.5
    for c,l,v in q: s.chord('str',b,c,l+.1,v*.75,.5); s.chord('ch',b,' '.join(c.split()[2:]),l+.1,v*.72,.6); s.add('tk',b,48,1,v*.8,.45); b+=l
    s.mel('horn',1.5,'D4:2.4 A4:1.8 | B4:2 G4:1 | F#4:1.5 G4:.5 A4:1 | C#5:2 A4:1 | D5:2 B4:1 | E5:1.5 D5:.5 C#5:1 | D5:6',.9,.5); s.mel('str',1.5,'D5:2.4 A5:1.8 | B5:2 G5:1 | F#5:1.5 G5:.5 A5:1 | C#6:2 A5:1 | D6:2 B5:1 | E6:1.5 D6:.5 C#6:1 | D6:6',.6,.5); [s.add('bell',b,n,4,.4,.6) for b,n in((5.7,'D4'),(8.7,'F#4'),(11.7,'A4'),(14.7,'B4'),(17.7,'C#5'),(20.7,'D5'),(21.2,'A4'),(21.7,'F#4'),(22.2,'D4'))]; s.out('end',1.35,4.6)
# --- THE DANCING SAND
def z32(): # a morning at the end of the river: harp like water that runs out, a flute, a hand drum far off
    s=Song(76,72); C=['D3 A3 D4','C3 G3 E4','F3 C4 A4','G3 D4 B4','D3 A3 F4','A2 E3 C4','G3 D4 B4','D3 A3 D4','F3 C4 A4','C3 G3 E4','G2 D3 B3','D3 A3 F4']
    for i in range(24):
        b=i*3; q=C[i%12].split(); q=q+[up(x) for x in q]; lo=.75 if i<4 else 1
        [s.add('harp',b+k*.5,q[j],.5,(.44 if k==0 else .28)*lo,.4) for k,j in enumerate((0,1,2,4,3,1) if i%2==0 else (0,2,3,5,3,2))]
        if i>=4: s.add('tk',b,66,1,.34,.35); s.add('tk',b+1.5,88,1,.18,.35); s.add('tk',b+2.5,88,1,.22,.35)
        if i>=8: s.chord('str',b,' '.join(q[1:4]),3.1,.20 if i<16 else .28,.5)
    s.mel('fl',12,'D5:2 E5:.5 F5:.5 | E5:1.5 D5:.5 C5:1 | A4:3 | -:.5 G4:.5 A4:.5 B4:.5 D5:1 | F5:1.5 E5:.25 F5:.25 D5:1 | E5:1 C5:1 A4:1 | B4:1.5 A4:.5 G4:1 | A4:3',.44,.5)
    s.mel('horn',48,'D4:2 A4:1 | G4:2 E4:1 | F4:1.5 E4:.5 D4:1 | D4:3 | A4:2 C5:1 | B4:1.5 G4:.5 D4:1 | E4:1 F4:1 G4:1 | A4:3',.40,.5); s.mel('fl',60,'A5:2 C6:1 | B5:1.5 G5:.5 D5:1 | E5:1 F5:1 G5:1 | A5:3',.26,.6); s.out('z32',.86,3.2)
def z33(): # noon: the air stands still over the metal
    s=Song(58,60,8); [s.chord('oo',b,c,7.8,.24,.7) for b,c in((0,'D3 A3 E4'),(7.5,'C3 G3 D4'),(15,'F3 C4 G4'),(22.5,'G2 D3 A3'),(30,'D3 A3 F4'),(37.5,'A2 E3 B3'),(45,'F3 C4 E4'),(52.5,'G3 D4 A4'))]; [s.add('bs',b,n,7.6,.36,.3) for b,n in((0,'D2'),(7.5,'C2'),(15,'F1'),(22.5,'G1'),(30,'D2'),(37.5,'A1'),(45,'F1'),(52.5,'G1'))]
    for i in range(20):
        b=i*3; s.add('pz',b,('D3','D3','A3','C3','D3')[i%5],1,.34,.3); s.add('pz',b+1.5,('A3','F3','E3','G3','A3')[i%5],1,.22,.3); s.add('tk',b+(0 if i%2==0 else 2.25),58,1,.22,.5)
    [s.add('cel',b,n,3,v,.8) for b,n,v in((2,'A5',.30),(3.5,'E6',.22),(9,'G5',.28),(11,'D6',.2),(16.5,'C6',.28),(18,'G6',.18),(25,'A5',.26),(32,'F6',.26),(33.5,'D6',.2),(40,'E6',.26),(41,'B5',.2),(47,'C6',.28),(49,'E6',.2),(55,'D6',.26))]; s.mel('fl',30,'-:1 A4:1 D5:2 | C5:.5 D5:.5 F5:2.5 | E5:3.5 | -:.5 B4:1 E5:2 | D5:4 | C5:1 E5:2.5 | D5:1 A4:3 | -:1',.30,.7); s.out('z33',.74,4.6,1.05)
def z34(): # the storm
    s=Song(104,112); C=['D3 A3 D4','D3 A3 D4','Bb2 F3 D4','C3 G3 E4','D3 A3 F4','D3 A3 F4','G2 D3 Bb3','A2 E3 A3']
    for i in range(28):
        b=i*4; q=C[i%8].split(); r=q[0] if hz(q[0])<150 else up(q[0],-1); [s.add('sp',b+k*.5,(r,r,up(r),r,q[1],r,up(r),q[1])[k],.5,(.60 if k in(0,3,6) else .34)*(1 if i>=2 else .7),.25) for k in range(8)]
        [s.add('tk',b+t,f,1,v,.35) for t,f,v in ((0,46,.8),(1.5,60,.45),(3,60,.55),(3.5,72,.35))]
        s.add('bs',b,r if hz(r)<100 else up(r,-1),4,.42,.2)
        if i>=8: s.chord('str',b,' '.join(q[1:]),4.1,.30,.45)
        if i%4==3: s.add('gl',b,q[1],4,.20,.6) if 'gl' in INS else None
    s.mel('horn',32,'A4:3 G4:1 | F4:2 D4:2 | D4:3 F4:1 | E4:4 | D4:2 F4:2 | A4:3 C5:1 | Bb4:2 G4:2 | A4:4',.56,.5); s.mel('horn',64,'D4:3 E4:1 | F4:2 A4:2 | Bb4:3 A4:1 | G4:2 E4:2 | F4:3 A4:1 | D5:4 | Bb4:2 G4:2 | E4:4',.6,.5); s.mel('horn',64,'D3:3 E3:1 | F3:2 A3:2 | Bb3:3 A3:1 | G3:2 E3:2 | F3:3 A3:1 | D4:4 | Bb3:2 G3:2 | E3:4',.45,.5); s.out('z34',.92,2.8)
def z35(): # evening after the storm: everything the day has said, slowly, in strings
    s=Song(66,72); C=['D3 A3 F#4','B2 F#3 D4','G2 D3 B3','A2 E3 C#4','D3 A3 F#4','F#2 C#3 A3','G2 D3 B3','D3 A3 F#4','B2 F#3 D4','F#2 C#3 A3','G2 D3 B3','A2 E3 C#4']
    for i in range(24):
        b=i*3; q=C[i%12].split(); s.chord('str',b,' '.join(q[1:]+[up(q[1])]),3.2,.32 if i<12 else .44,.55); s.add('bs',b,q[0] if hz(q[0])<100 else up(q[0],-1),3.1,.40,.3); harpbar(s,b,' '.join(up(x) for x in q),.24,(0,1,2,3,2,1))
        if i>=12: s.chord('ch',b,' '.join(q[1:]),3.1,.20,.6)
    s.mel('horn',12,'F#4:2 A4:1 | D5:2 C#5:1 | B4:1.5 A4:.5 F#4:1 | A4:3 | F#4:2 E4:1 | D4:1.5 E4:.5 F#4:1 | G4:2 B4:1 | A4:3',.50,.5); s.mel('str',36,'A4:2 D5:1 | F#5:2 E5:1 | D5:1.5 C#5:.5 B4:1 | E5:3 | F#5:2 A5:1 | G5:1.5 F#5:.5 C#5:1 | D5:2 B4:1 | A4:3 | D5:2 F#5:1 | E5:1.5 C#5:.5 A4:1 | B4:2 D5:1 | C#5:3',.46,.5); s.mel('fl',60,'D6:2 F#6:1 | E6:1.5 C#6:.5 A5:1 | B5:2 D6:1 | C#6:3',.24,.6); s.out('z35',.92,3.8)
def sandend(): # the desert dances
    s=Song(72,24,7,False); [(s.chord('str',b,c,l,v,.5),s.chord('ch',b,c,l,v*.9,.6),s.add('bs',b,c.split()[0],l,v,.3)) for b,c,l,v in((0,'D2 A2 D3 A3',4.2,.4),(4,'B2 F#3 D4 F#4',4.2,.5),(8,'G2 D3 B3 G4',4.2,.6),(12,'A2 E3 C#4 A4',4.2,.7),(16,'D2 A2 F#3 D4 A4 D5',8,.85))]; s.mel('horn',4,'F#4:2 A4:2 | B4:2 D5:2 | C#5:2 E5:2 | F#5:8',.8,.5); s.mel('horn',4,'F#3:2 A3:2 | B3:2 D4:2 | C#4:2 E4:2 | F#4:8',.6,.5); [s.add('tk',b,46,1,.5+b*.02,.5) for b in range(0,17,2)]; [s.add('harp',4+i*.25,n,1,.24+i*.004,.5) for i,n in enumerate('D4 F#4 A4 B4 D5 F#5 A5 B5 G4 B4 D5 G5 B5 D6 G5 D5 A4 C#5 E5 A5 C#6 E6 A5 E5 D5 F#5 A5 D6 F#6 A6 D7 A6 D6 F#6 A6 D7'.split())]; s.add('bell',16,'D3',8,.8,.7); s.out('sandend',1.15,4.2)
def z16(): # the sea of mist: breath, drops, and four notes from a long way down
    s=Song(60,64,6); C=['D3 A3 E4','D3 A3 F4','Bb2 F3 D4','C3 G3 E4','D3 A3 E4','F3 C4 A4','G2 D3 B3','A2 E3 C4']
    for i in range(16):
        b=i*4; q=C[i%8].split(); s.chord('oo',b,' '.join(q[1:]),4.3,.20 if i<8 else .26,.8); s.add('bs',b,q[0] if hz(q[0])<120 else up(q[0],-1),4.2,.30,.4)
        if i>=8: s.chord('str',b,' '.join(q),4.2,.20,.6)
        [s.add('harp',b+o,q[j] if u==0 else up(q[j]),1.4,v,.7) for o,j,u,v in((.5,0,1,.22),(1.5,2,0,.18),(2.25,1,1,.20),(3.5,2,1,.14))]
    s.mel('horn',8,'A2:2 D3:3 C3:1 A2:2 | -:8 | A2:2 D3:3 C3:1 G2:2',.42,.8); s.mel('horn',40,'A2:2 D3:3 C3:1 A2:2 | A2:2 F3:3 E3:1 D3:2',.46,.8)
    s.mel('fl',16,'A4:3 G4:1 | F4:2 E4:2 | D4:4 | -:4 | C5:3 A4:1 | G4:2 A4:2 | E4:4',.30,.7); s.mel('fl',48,'D5:3 C5:1 | A4:2 G4:2 | B4:3 A4:1 | E4:4',.28,.8)
    [s.add('cel',b,n,3,v,.9) for b,n,v in((3,'A5',.24),(6.5,'E6',.18),(13,'D6',.22),(15,'F6',.16),(29,'E6',.2),(30.5,'B5',.16),(38,'A5',.22),(45.5,'D6',.2),(47,'A6',.12),(61,'E6',.2),(62.5,'C6',.15))]; s.out('z16',.80,5.0)
def z17(): # the drowned foundry: something in it still keeps time
    s=Song(76,72,5); C=['D3 A3 F4','D3 A3 E4','G2 D3 Bb3','A2 E3 C4','D3 A3 F4','F2 C3 A3','Bb2 F3 D4','A2 E3 C#4']
    for i in range(18):
        b=i*4; q=C[i%8].split() if i<16 else C[(4,7)[i-16]].split()
        [s.add('pz',b+o,q[j] if u==0 else up(q[j]),1,v*.95,.4) for o,j,u,v in((0,0,0,.42),(1,1,0,.26),(1.5,2,0,.22),(2.5,1,0,.28),(3,0,1,.24),(3.5,2,0,.18))]; s.add('tk',b,50,1,.36,.5); s.add('tk',b+2.5,64,1,.20,.5)
        if i%2==1: s.add('bell',b+2,q[0],4,.16,.8)
        if i>=4: s.chord('str',b,' '.join(q[1:]),4.2,.20 if i<12 else .28,.5)
        if i>=10: s.chord('oo',b,' '.join(q[1:]),4.2,.18,.7); [s.add('sp',b+k*.5,q[k%3],1,.18,.4) for k in range(8)]
    s.mel('horn',16,'A3:2 D4:3 C4:1 A3:2 | G3:2 Bb3:2 A3:4 | D4:2 F4:3 E4:1 D4:2 | A3:3 C#4:1 E4:4',.44,.6); s.mel('horn',48,'A3:2 D4:3 C4:1 A3:2 | A3:2 F4:3 E4:1 C4:2 | D4:2 Bb3:2 A3:4',.48,.6); s.mel('fl',40,'D5:1.5 E5:.5 F5:2 | E5:1.5 D5:.5 A4:2',.28,.6); s.out('z17',.86,3.6)
def z18(): # no light at all: a sound, and what comes back of it
    s=Song(54,48,10); [(s.add('bs',b,n,7.8,.40,.5),s.chord('oo',b,c,7.6,.13,.9)) for b,n,c in((0,'D2','D3 A3'),(8,'D2','C3 A3'),(16,'Bb1','Bb2 F3'),(24,'C2','C3 G3'),(32,'D2','D3 E3'),(40,'A1','A2 E3'))]
    for b,n,v in((1,'D6',.26),(5,'A5',.22),(10,'E6',.24),(14.5,'C6',.18),(17,'F6',.24),(21,'D6',.18),(26,'G5',.24),(29.5,'E6',.18),(33,'A5',.26),(37,'D6',.2),(41.5,'E6',.22),(45,'B5',.18)): [s.add('cel',b+k*.75,n,2.4,v*(.48**k),.6+.15*k) for k in range(4)]
    s.mel('horn',20,'A2:2 D3:3 C3:1 A2:2',.26,.9); s.out('z18',.62,6.0)
def z19(): # night over the mist: the four notes again, and now they are a song
    s=Song(66,72,6); C=['D3 A3 F#4','D3 A3 E4','G2 D3 B3','A2 E3 C#4','B2 F#3 D4','F#2 C#3 A3','G2 D3 B3','A2 E3 C#4']
    for i in range(24):
        b=i*3; q=C[i%8].split(); harpbar(s,b,' '.join(up(x) for x in q),.26,(0,1,2,3,2,1)); s.add('bs',b,q[0] if hz(q[0])<100 else up(q[0],-1),3.1,.36,.3)
        if i>=8: s.chord('str',b,' '.join(q[1:]),3.2,.24 if i<16 else .34,.6)
        if i>=16: s.chord('ch',b,' '.join(q[1:]),3.1,.18,.7)
    s.mel('horn',12,'A3:1 D4:2 | C#4:.75 B3:.25 A3:2 | G3:1 B3:1.5 A3:.5 | E3:3',.40,.7); s.mel('fl',24,'A4:1 D5:2 | C#5:.75 B4:.25 A4:2 | B4:1 D5:1.5 E5:.5 | C#5:3 | F#5:1 D5:2 | C#5:1 A4:2 | B4:1 G4:1 D5:1 | E5:3',.36,.6)
    s.mel('str',48,'A4:1 D5:2 | F#5:1.5 E5:.5 D5:1 | B4:1 D5:1.5 G5:.5 | E5:3 | D5:1 F#5:2 | A5:1.5 F#5:.5 C#5:1 | D5:1 B4:1 G4:1 | A4:3',.42,.5); [s.add('cel',b,n,3,v,.8) for b,n,v in((5,'F#6',.18),(10,'A6',.12),(35,'A6',.14),(53,'D7',.10),(70,'E6',.16))]; s.out('z19',.86,4.4)
def undertoneend(): # she has sung, and somebody comes. One beat is a second of the film
    s=Song(60,40,6,False); s.add('bell',0,'D2',9,1.0,.8); s.add('tk',0,38,1,.9,.6); s.chord('ch',.2,'D3 A3 D4 F#4',8.6,.55,.8); s.chord('str',.2,'D2 A2 D3 A3 F#4',8.8,.50,.6); s.add('bs',.2,'D2',9,.6,.3)
    s.mel('horn',9.8,'A2:1.4 D3:1.4 E3:1.2 A3:3',.62,.8); s.mel('oh',10,'A2:1.4 D3:1.4 E3:1.2 A3:3',.34,.9); s.add('bs',9.8,'A1',7,.4,.4); [s.add('cel',b,n,3,.2,.9) for b,n in((11.5,'E6'),(13.2,'A5'),(15,'C#6'),(16.4,'E6'))]
    [(s.chord('str',b,c,l,v,.5),s.chord('ch',b,c,l,v*.7,.7),s.add('bs',b,o,l,v*.9,.3)) for b,c,o,l,v in((17,'D3 A3 F#4','D2',3.8,.36),(20.6,'G2 D3 B3 G4','G1',4.1,.46),(24.6,'D3 A3 F#4 A4','D2',3.1,.62),(27.6,'B2 F#3 D4 A4','B1',3.1,.62),(30.6,'G2 D3 B3 G4','G1',2.6,.66),(33.1,'A2 E3 C#4 E4','A1',2.0,.66),(35,'D2 A2 F#3 D4 A4','D2',4.8,.62))]
    s.mel('horn',17,'A3:1.2 D4:2.4 | C#4:.9 B3:.3 A3:2.8 | A3:1 D4:2 | F#4:1.5 E4:.5 D4:1 | B3:1 D4:1 G4:.5 | E4:2 | D4:4',.62,.6); s.mel('fl',24.6,'A4:1 D5:2 | F#5:1.5 E5:.5 D5:1 | B4:1 D5:1 G5:.5 | E5:2 | F#5:4',.36,.6); [s.add('harp',17+i*.5,n,1.4,.18+i*.005,.6) for i,n in enumerate('D4 A4 D5 F#5 A5 F#5 D5 G4 B4 D5 G5 B5 G5 D5 B4 D5 A4 D5 F#5 A5 D6 A5 B4 D5 F#5 B5 D6 B5 G4 B4 D5 G5 A4 C#5 E5 A5 D5 F#5 A5 D6 F#6 A6'.split())]; s.add('bell',35,'D3',6,.5,.8); s.out('undertoneend',1.12,4.6)
def goodnight(): # Duet is over: the lullaby once more, the other places say their one word, and the box runs down
    s=Song(50,33,7,False); CA=['Bb2 F3 D4','Eb3 Bb3 G4','Bb2 F3 D4','F2 C3 A3','G2 D3 Bb3','Eb3 Bb3 G4','F2 C3 A3','Bb2 F3 D4']
    for i,c in enumerate(CA):
        b=i*3; q=c.split(); q=q+[up(q[0]),up(q[1])]; big=i>=5
        if i>0: [s.add('harp',b+k*.5,q[j],.5,(.36 if k==0 else .23)+(.02 if big else 0),.6) for k,j in enumerate((0,1,2,3,2,1))]
        if i>1: s.chord('oo',b,c,3.2,.25 if not big else .27,.8)
        if i>2: s.chord('str',b,c,3.3,.24 if not big else .33,.6)
        if big: s.chord('ch',b,c,3.2,.20,.8); s.add('bs',b,q[0] if hz(q[0])<125 else up(q[0],-1),3.3,.5,.3)
    s.mel('cel',0,'D5:2 F5:1 | G5:2 Eb5:1 | D5:1.5 C5:.5 Bb4:1 | C5:3 | Bb4:1 D5:1 G5:1 | F5:1.5 Eb5:.5 G4:1 | A4:1 C5:1 Eb5:1 | D5:3',.70,.7); s.mel('horn',15,'F4:1.5 Eb4:.5 G3:1 | A3:1 C4:1 Eb4:1 | D4:3',.40,.7); s.mel('fl',15,'F5:1.5 Eb5:.5 G4:1 | A4:1 C5:1 Eb5:1 | D5:3',.30,.7)
    # an organ pipe, a string, a bell, a drum: one light after the other
    s.add('pr',18,'F3',2.0,.34,.8); s.add('pr',18,'C4',2.0,.20,.8); s.add('pz',20,'F2',2,.75,.7); s.add('harp',20,'F3',2,.5,.8); s.add('bell',22,'D4',6,.42,.9); s.add('sk',24,'Bb2',2,.55,.8); s.add('wd',24.35,'F4',2,.22,.8)
    s.chord('oo',24,'Bb2 F3 D4',8.6,.17,.9); s.chord('str',24,'Bb2 F3 D4',7,.13,.8); [s.add('cel',b,n,4,v,.8) for b,n,v in((25.2,'Bb4',.34),(26.3,'D5',.31),(27.6,'F5',.28),(29.3,'Bb5',.24),(31.4,'D6',.16))]; s.out('goodnight',.74,5.0,1.2)
if __name__=='__main__': [globals()[a]() for a in sys.argv[1:]]
