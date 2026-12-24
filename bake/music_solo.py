# The scores of the Singing Ice (z24, z25, z26, iceend) and of Echo Canyon. python3 bake/music_solo.py name...  The instruments come from bake/music.py
import sys; exec(open('bake/music.py').read().split("if __name__")[0])
# a wet finger on the rim of a glass; a bowed saw; a jew's harp of ice (the note falls into place)
def glass(f,d,v): n=int((d+2.2)*SR); t=np.arange(n)/SR; o=np.zeros((2,n)); [o.__iadd__(np.stack([g*a*np.sin(TAU*f*q*(1+c*.0009+w*.0005*np.sin(TAU*(3.6+q)*t+p))*t+p) for w,g in ((1,.9),(-1,.9))])) for q,a,c,p in ((1,1,0,0),(1,.5,1,2),(2.003,.16,0,1),(3.01,.05,-1,3),(4.2,.02,0,4))]; return o*env(n,min(1.4,d*.45),2.4,1,1.6)*v*.34
def pew(f,d,v): n=int(1.5*SR); t=np.arange(n)/SR; ph=TAU*np.cumsum(f*(1+7*np.exp(-t*26)+2*np.exp(-t*7)))/SR; x=np.sin(ph)*np.exp(-t*5)*np.minimum(1,t/.002)+bp(R.normal(size=n),f*3,3,.4)*np.exp(-t*20); p=R.uniform(.2,.8); return np.stack([x*(1-p),x*p])*v*.5
def marimba(f,d,v): n=int(1.3*SR); t=np.arange(n)/SR; x=(np.sin(TAU*f*t)*np.exp(-t*(3+f/260))+.28*np.sin(TAU*3.93*f*t)*np.exp(-t*16)+.1*np.sin(TAU*9.3*f*t)*np.exp(-t*34))*np.minimum(1,t/.002); p=R.uniform(.35,.65); return np.stack([x*(1-p),x*p])*v*1.1
def clay(f,d,v): n=int(1.1*SR); t=np.arange(n)/SR; ph=TAU*np.cumsum(f*(1+.45*np.exp(-t*20)))/SR; x=np.sin(ph)*np.exp(-t*7)+.35*np.sin(ph*2.76)*np.exp(-t*15)+lp(R.normal(size=n),3400)*np.exp(-t*85)*.6; p=R.uniform(.3,.7); return np.stack([x*(1-p),x*p])*v*.9
INS.update(gl=glass,pew=pew,mb=marimba,cl=clay)
def z24(): # the lake at night: glass, a slow tune, far off choir. 80 s
    s=Song(60,80,9); ch=[(0,'D3 A3 E4 F4'),(8,'C3 G3 D4 E4'),(16,'Bb2 F3 C4 D4'),(24,'A2 E3 A3 D4'),(32,'F2 C3 A3 E4'),(40,'G2 D3 A3 B3'),(48,'Bb2 F3 A3 D4'),(56,'C3 G3 D4 E4'),(64,'D3 A3 D4 F4'),(72,'A2 E3 A3 D4')]
    for b,c in ch: s.chord('gl',b,' '.join(up(x) for x in c.split()[1:]),7.4,.20,.8,.35); s.chord('oo',b,c,8.4,.20,.75); s.add('bs',b,c.split()[0] if hz(c.split()[0])<82 else up(c.split()[0],-1),8,.34,.3)
    s.mel('gl',4,'A5:3 F5:1 E5:4 | D5:3 E5:1 G5:4 | F5:3 D5:1 C5:4 | D5:8',.42,.8); s.mel('fl',36,'A4:3 C5:1 E5:3 D5:1 | B4:3 A4:1 G4:4 | A4:2 D5:2 F5:3 E5:1 | E5:3 D5:1 G4:4 | A4:8',.34,.75)
    [s.add('cel',b,n,3,v,.85) for b,n,v in((1.5,'A6',.22),(2,'E6',.18),(6.5,'D6',.2),(11,'G6',.2),(11.75,'D6',.16),(13,'E6',.18),(19,'F6',.2),(19.5,'C6',.17),(27,'A5',.2),(28.5,'E6',.18),(34,'C7',.16),(38.5,'A6',.2),(42,'B6',.18),(46.5,'G6',.17),(51,'D7',.15),(51.5,'A6',.18),(59,'E6',.2),(67,'F6',.2),(68.5,'A6',.17),(74.5,'D6',.2))]; [s.add('pew',b,n,1,v,.9) for b,n,v in((9.3,'D4',.12),(9.55,'A3',.08),(30.2,'E4',.12),(47.1,'D4',.10),(47.5,'G3',.07),(62.4,'A3',.12),(78.2,'E4',.09))]; s.out('z24',.95,5.2)
def z25(): # the glacier: the same tune, harp and low strings, with a slow climb. 80 s
    s=Song(72,96,8); C=['D3 A3 F4','C3 G3 E4','Bb2 F3 D4','A2 E3 C4','G2 D3 Bb3','F2 C3 A3','G2 D3 B3','A2 E3 C#4','D3 A3 F4','F3 C4 A4','C3 G3 E4','G2 D3 B3','Bb2 F3 D4','C3 G3 E4','A2 E3 C#4','D3 A3 D4']
    for i in range(16):
        c=C[i]; b=i*6; q=c.split(); s.chord('str',b,' '.join(q),6.2,.24+.10*(i>7),.6); s.add('bs',b,q[0] if hz(q[0])<82 else up(q[0],-1),6,.42,.25); s.chord('gl',b,' '.join(up(x) for x in q[1:]),5.4,.16,.8)
        P=[q[0],q[1],q[2],up(q[0]),up(q[1]),up(q[2])]; [s.add('harp',b+k*.5,P[[0,1,2,3,4,5,4,3,2,3,1,2][k]],1,.27+.06*(k==0),.5) for k in range(12)]
        if i>7: s.chord('oo',b,' '.join(q[1:]),6.2,.24,.7)
    s.mel('fl',0,'A5:3 F5:1 E5:2 | D5:3 E5:1 G5:2 | F5:3 D5:1 C5:2 | E5:6',.36,.6); s.mel('horn',24,'D4:3 G4:1 Bb4:2 | A4:3 G4:1 F4:2 | G4:3 A4:1 B4:2 | A4:6',.42,.6); s.mel('str',48,'A5:3 F5:1 E5:2 | A5:3 C6:1 A5:2 | G5:3 E5:1 D5:2 | B5:3 A5:1 G5:2 | F5:3 D5:1 F5:2 | E5:3 G5:1 C6:2 | C#6:3 A5:1 E5:2 | D5:6',.40,.6); [s.add('cel',b,n,2,.24,.8) for b,n in((3,'D6'),(9,'G6'),(15,'F6'),(21,'E6'),(27,'D6'),(33,'C6'),(39,'B6'),(45,'A6'),(51,'A6'),(57,'C7'),(63,'G6'),(69,'D7'),(75,'D7'),(81,'E7'),(87,'A6'),(93,'D7'))]; s.out('z25',1.0,4.4)
def z26(): # in the hollow: hardly anything, very low, very far. 72 s
    s=Song(50,60,10); [(s.chord('gl',b,c,9,.24,.9,.6),s.chord('oo',b+1,c,9,.16,.9)) for b,c in((0,'D4 A4 E5'),(12,'C4 G4 D5'),(24,'Bb3 F4 C5'),(36,'G3 D4 A4'),(48,'A3 E4 D5'))]; [s.add('bs',b,n,11,.55,.4) for b,n in((0,'D1'),(12,'C2'),(24,'Bb1'),(36,'G1'),(48,'A1'))]; [s.add('cel',b,n,3,.2,.95) for b,n in((4,'A6'),(9.5,'E6'),(16,'G6'),(21,'D6'),(29,'F6'),(34.5,'C6'),(41,'D6'),(46,'A5'),(53,'E6'),(57,'D7'))]; s.out('z26',.8,6)
def iceend(): # 47 s: the glacier sings, the ice goes out, and the river carries you off
    s=Song(72,54,6,False); q=[(0,'D2 A2 D3 A3 F4',6,.5),(6,'Bb1 F2 D3 A3 D4',6,.6),(12,'F2 C3 A3 C4 F4',6,.68),(18,'C3 G3 C4 E4 G4',6,.78),(24,'D2 A2 D3 A3 F4',4,.9),(28,'G2 D3 B3 D4 G4',4,.95),(32,'A2 E3 C#4 E4 A4',4,1),(36,'D2 A2 D3 A3 D4 F#4',6,.85),(42,'G2 D3 B3 D4 A4',5,.6),(47,'D2 A2 D3 A3 F#4',7,.45)]
    for b,c,l,v in q: s.chord('str',b,c,l+.3,v*.62,.55); s.chord('ch',b,' '.join(c.split()[2:]),l+.3,v*.62,.65); s.chord('gl',b,' '.join(up(x) for x in c.split()[-2:]),l,v*.4,.8)
    [s.add('tk',b,46,1,v,.5) for b,v in((0,.9),(6,.5),(12,.6),(18,.7),(24,1),(26,.6),(28,1),(30,.6),(32,1),(33,.6),(34,.8),(35,.9),(36,1))]; s.mel('horn',12,'A4:3 F4:1 G4:2 | E4:3 D4:1 G4:2 | A4:2 D5:2 | D5:2 B4:2 | C#5:2 E5:2 | D5:6',.85,.55); s.mel('str',12,'A5:3 F5:1 G5:2 | E5:3 D5:1 G5:2 | A5:2 D6:2 | D6:2 B5:2 | C#6:2 E6:2 | D6:6',.55,.55); s.mel('fl',42,'B5:2 A5:1 G5:2 | F#5:2 E5:1 D5:4',.45,.7); harpbar(s,36,'D3 A3 D4 F#4 A4 D5',.4,(0,1,2,3,4,5)); harpbar(s,39,'D3 A3 D4 F#4 A4 D5',.36,(0,1,2,3,4,5)); [s.add('cel',b,n,3,.34,.8) for b,n in((36,'D7'),(37,'A6'),(38,'F#6'),(39,'D6'),(47,'A6'),(49,'D7'),(51,'F#7'))]; s.out('iceend',1.15,5)
# --- ECHO CANYON: whatever is played comes back. pan(): an instrument that stands on one side
def pan(k,p): return lambda f,d,v: (lambda x: np.stack([x[0]*np.cos(p*np.pi/2)*1.35,x[1]*np.sin(p*np.pi/2)*1.35]))(INS[k](f,d,v))
INS.update(flL=pan('fl',.36),flR=pan('fl',.76),mbL=pan('mb',.3),mbR=pan('mb',.74),clR=pan('cl',.72),hoR=pan('horn',.7),glR=pan('gl',.72))
def back(s,a,b,at,line,v,d,k=.45,w=.4,tr=0): s.mel(a,at,line,v,w,tr); s.mel(b,at+d,line,v*k,.9,tr) # said, and said again by the wall
def z40(): # afternoon: clay, wood, and a flute that waits for its answer. 80 s
    s=Song(72,96,7); C=['D3 A3 F4','D3 A3 E4','C3 G3 E4','G2 D3 B3','F2 C3 A3','C3 G3 E4','G2 D3 B3','A2 E3 D4']*2
    for i in range(16):
        b=i*6; q=C[i].split(); f=.8 if i<8 else 1
        s.add('bs',b,q[0] if hz(q[0])<82 else up(q[0],-1),6,.44,.25); s.chord('str',b,' '.join(q),6.1,(.15 if i<8 else .23),.6)
        P=[q[0],q[1],q[2],up(q[1]),q[2],q[1]]; [s.add('mbL',b+k*1.0,up(P[k]),1,.30*f*(1.2 if k==0 else 1),.3) for k in range(6)]; [s.add('mbR',b+k+.5,up(P[(k+2)%6]),1,.15*f,.7) for k in range(6) if (k+i)%3]
        for t,n,v in((0,'D3',.5),(1.5,'A3',.26),(2,'D3',.34),(2.75,'A3',.2)): s.add('cl',b+t,n,1,v*f,.25); s.add('clR',b+t+3,n,1,v*.45*f,.85)
    T=['A4:1 C5:.5 D5:1.5','E5:1 D5:.5 A4:1.5','G4:1 A4:.5 C5:1.5','B4:1 A4:.5 G4:1.5','A4:1 C5:.5 F5:1.5','E5:1 G5:.5 E5:1.5','D5:1 B4:.5 G4:1.5','A4:1 G4:.5 A4:1.5']
    for i in (0,1,2,3,8,9,10,11,12,13,14,15): back(s,'flL','flR',i*6,T[i%8],.42 if i<8 else .5,3,.42)
    for i in (4,5,6,7): back(s,'harp','cel',i*6,T[i],.42,3,.5,.4,12)
    s.out('z40',1.0,4.2)
def z42(): # the sun goes down: the same calls, with more people behind them. 80 s
    s=Song(90,120,7); C=['D3 A3 F4','Bb2 F3 D4','F2 C3 A3','C3 G3 E4','D3 A3 F4','G2 D3 Bb3','Bb2 F3 D4','A2 E3 C#4','D3 A3 F4','Bb2 F3 D4','F2 C3 A3','C3 G3 E4','G2 D3 Bb3','A2 E3 C#4','D3 A3 D4']
    for i in range(15):
        b=i*8; q=C[i].split(); f=min(1,.72+i*.03); P=[q[0],q[1],up(q[0]),q[2],up(q[1]),q[2],up(q[0]),q[1]]
        s.add('bs',b,q[0] if hz(q[0])<82 else up(q[0],-1),8,.46,.25); s.chord('str',b,' '.join(q)+' '+up(q[1]),8.1,.28*f,.55); i>6 and s.chord('ch',b,' '.join(q[1:]),8.1,.17,.65)
        [s.add('mbL' if k%2==0 else 'mbR',b+k*.5,up(P[k%8]),1,(.30 if k%4==0 else .19)*f,.35) for k in range(16)]
        for t,n,v in((0,'D3',.62),(1.5,'D3',.34),(2,'A3',.34),(3,'D3',.42),(3.5,'A3',.2)): s.add('cl',b+t,n,1,v*f,.22); s.add('clR',b+t+4,n,1,v*.5*f,.8)
        s.add('tk',b,50,1,.38*f,.4)
    T=['A4:1.5 C5:.5 D5:2','F5:1.5 D5:.5 C5:2','A4:1.5 C5:.5 F5:2','E5:1.5 G5:.5 E5:2','F5:1.5 E5:.5 D5:2','Bb4:1.5 D5:.5 G5:2','F5:1.5 D5:.5 Bb4:2','C#5:1.5 E5:.5 A4:2']
    for i in range(8): back(s,'horn' if i<4 else 'str','hoR',i*8,T[i],.55,4,.42,.45,-12 if i<4 else 0)
    for i in range(8,15): t=T[i-8] if i<12 else ['Bb4:1.5 D5:.5 G5:2','A4:1.5 C#5:.5 E5:2','D5:3 A4:1'][i-12]; s.mel('horn',i*8,t,.62,.45,-12); back(s,'str','flR',i*8,t,.44,4,.6)
    s.out('z42',1.0,4.0)
CAN='D5:2 A4:1 C5:1 | D5:3 F5:1 | G5:2 F5:1 D5:1 | C5:4 | A4:2 C5:1 D5:1 | F5:2 G5:2 | A5:3 G5:1 | F5:1 D5:1 C5:2 | D5:4 | A4:3 G4:1 | A4:2 C5:2 | D5:4 | F5:2 D5:1 C5:1 | A4:3 C5:1 | D5:2 C5:1 A4:1 | G4:2 A4:2 | D5:4'
def z44(): # dusk: two voices, one tune, four seconds apart. 80 s
    s=Song(60,80,8); ch=[(0,'D3 A3 F4'),(8,'F2 C3 A3'),(16,'C3 G3 E4'),(24,'D3 A3 D4'),(32,'G2 D3 Bb3'),(40,'D3 A3 F4'),(48,'Bb2 F3 D4'),(56,'C3 G3 E4'),(64,'F2 C3 A3'),(72,'D3 A3 D4')]
    for b,c in ch: q=c.split(); s.chord('str',b,c,8.3,.26,.65); s.chord('oo',b,' '.join(q[1:]),8.3,.18,.75); s.add('bs',b,q[0] if hz(q[0])<82 else up(q[0],-1),8,.42,.3); [s.add('harp',b+k,([*q,up(q[0]),up(q[1]),up(q[0]),q[2],q[1]])[k],1.5,.22,.6) for k in range(8)]
    s.mel('flL',4,CAN,.50,.5); s.mel('flR',8,CAN,.40,.75); s.mel('mbL',4,CAN,.26,.4); s.mel('mbR',8,CAN,.22,.7); [s.add('cl',b,'D3',1,.3,.3) for b in range(0,80,4)]; [s.add('clR',b+2,'D3',1,.15,.8) for b in range(0,80,4)]; s.out('z44',1.05,4.8)
def z45(): # night: the voices come closer to each other. 80 s
    s=Song(60,80,9); ch=[(0,'D3 A3 F4'),(10,'Bb2 F3 D4'),(20,'F2 C3 A3'),(30,'C3 G3 E4'),(40,'G2 D3 B3'),(50,'Bb2 F3 D4'),(60,'C3 G3 E4'),(70,'D3 A3 D4')]
    for b,c in ch: q=c.split(); s.chord('gl',b,' '.join(up(x) for x in q),9.4,.18,.85,.3); s.chord('oo',b,c,10.2,.20,.8); s.add('bs',b,q[0] if hz(q[0])<82 else up(q[0],-1),10,.36,.3)
    M='D5:2 A5:2 | - G5:1 F5:1 D5:2 |'.replace('- ','')
    L=[(2,'D5:1 F5:1 A5:2',2),(12,'F5:1 D5:1 C5:2',2),(22,'A4:1 C5:1 F5:2',2),(32,'E5:1 G5:1 C6:2',1.5),(42,'B4:1 D5:1 G5:2',1.5),(52,'F5:1 D5:1 F5:2',1),(62,'E5:1 G5:1 E5:2',.5),(72,'D5:1 F5:1 D5:3',.25)]
    for b,l,d in L: s.mel('mbL',b,l,.42,.5); s.mel('mbR',b+d,l,.36,.7); s.mel('cel',b,l,.12,.8,12); s.mel('flL',b+4,l,.26,.7); s.mel('flR',b+4+d,l,.22,.85)
    s.out('z45',.95,5.4)
def canyonend(): # 56 s: together, a joke, the stroke comes home, and a long look at the stars
    s=Song(80,75,7,False); s.add('bell',0,'D3',9,.8,.8); s.chord('str',.2,'D2 A2 D3',5.2,.42,.6); s.chord('oo',.6,'D3 A3 E4',5,.35,.8); s.chord('str',5.4,'Bb1 F2 D3 F3',3.2,.55,.6); s.chord('str',8.6,'C2 G2 E3 G3',3.6,.68,.6); s.chord('ch',5.4,'D4 F4',3.2,.34,.7); s.chord('ch',8.6,'E4 G4',3.6,.42,.7); s.chord('gl',5.4,'F5 D6',3,.2,.8); s.chord('gl',8.6,'G5 E6',3.4,.24,.8)
    s.chord('oo',12.2,'D3 A3',9,.24,.8); s.mel('mbL',14.2,'A5:.4 D6:.6',.5,.4); s.mel('mbR',14.2,'A5:.4 D6:.6',.4,.5); s.mel('mbR',17.2,'D5:.35 F5:.35 A5:.35 D6:.7',.5,.4); s.mel('mbL',19.6,'D5:.35 F5:.35 A5:.35 D6:.7',.5,.4); s.mel('pz',21.2,'D4:.5 A3:.5 D3:1',.4,.4)
    s.chord('str',22.4,'D2 A2',5.8,.4,.6); s.add('bs',22.4,'D1',6,.5,.4); [s.add('tk',22.6+k*(5.2/22)*(1.25-k*.0115),46,1,.12+k*.034,.5) for k in range(22)]; s.chord('ch',24.4,'D3 A3 D4 A4',4,.4,.7)
    q=[('D2 A2 D3 F#3 A3 D4',4.2,.95),('G2 D3 G3 B3 D4',3,.9),('B2 F#3 B3 D4 F#4',3,.92),('A2 E3 A3 C#4 E4',3,.95),('G2 D3 B3 D4 G4',3,.98),('A2 E3 C#4 E4 A4',3,1),('D2 A2 D3 A3 D4 F#4 A4',6,1)]; b=28
    for i,(c,l,v) in enumerate(q): s.chord('str',b,c,l+.1,v*.72,.5); s.chord('ch',b,' '.join(c.split()[2:]),l+.1,v*.68,.6); s.add('tk',b,46,1,v*.95,.45); [s.add('cl',b+t,'D3',1,.4,.3) for t in ((1.5,2,2.5) if i<6 else (1.5,3))]; H=c.split()[2:]; H=H+[up(x) for x in H]; [s.add('harp',b+k*.5,H[k%len(H)],1,.34,.5) for k in range(int(l*2))]; b+=l
    A='D4:2.4 A4:1.8 | B4:2 G4:1 | F#4:1.5 G4:.5 A4:1 | C#5:2 A4:1 | D5:2 B4:1 | E5:1.5 D5:.5 C#5:1 | D5:6'; s.mel('horn',28,A,.9,.5); s.mel('str',28,A,.6,.5,12); s.mel('flR',29,A,.34,.7,12); [s.add('bell',b,n,4,.4,.6) for b,n in((28,'D3'),(32.2,'D4'),(35.2,'F#4'),(38.2,'A4'),(41.2,'B4'),(44.2,'C#5'),(47.2,'D5'),(47.8,'A4'),(48.4,'F#4'),(49,'D4'))]
    for b,c in((54,'G3 D4 B4'),(58.5,'D3 A3 F#4'),(63,'G3 D4 B4'),(67.5,'D3 A3 F#4 A4')): s.chord('gl',b,' '.join(up(x) for x in c.split()[1:]),4.8,.22,.85); s.chord('str',b,c,4.7,.24,.7); s.add('bs',b,up(c.split()[0],-1),4.5,.3,.3)
    s.mel('flL',55,'B4:1 D5:.5 G5:2 F#5:1 | E5:1 D5:.5 A5:3',.42,.6); s.mel('flR',56,'B4:1 D5:.5 G5:2 F#5:1 | E5:1 D5:.5 A5:3',.3,.75); s.mel('mbL',64,'D5:.5 F#5:.5 A5:.5 D6:2',.4,.6); s.mel('mbR',64.5,'D5:.5 F#5:.5 A5:.5 D6:2',.34,.7); s.mel('mbL',69,'A5:.5 D6:2',.36,.6); s.mel('mbR',69,'A5:.5 D6:2',.36,.6); s.add('bell',71.5,'D4',6,.22,.8); s.out('canyonend',1.2,5)
if __name__=='__main__': [globals()[a]() for a in sys.argv[1:]]
