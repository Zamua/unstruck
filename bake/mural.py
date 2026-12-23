# The wordless story, carved: six panels in one layer (2 across, 3 down). Raised stone figures, gilded sound.
import sys, numpy as np; from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter, distance_transform_edt
src=open('bake/tex.py').read().split("if __name__")[0]; sys.argv=['x','none']; g={}; exec(src,g); fbm,ridged,save,rgb,mix,sm=[g[k] for k in('fbm','ridged','save','rgb','mix','sm')]
S=3; W,H=512*S,341*S; import math; R=np.random.default_rng(4)
class P:
    def __init__(s): s.h=Image.new('L',(W,H),0); s.g=Image.new('L',(W,H),0); s.c=Image.new('L',(W,H),0); s.L=[]; s.dh,s.dg,s.dc=map(ImageDraw.Draw,(s.h,s.g,s.c)); s.levels=[]
    k=staticmethod(lambda *p:[(x/100*W,(y/66.6)*H) for x,y in p])
    def poly(s,pts,v=170): m=Image.new('L',(W,H),0); ImageDraw.Draw(m).polygon(s.k(*pts),fill=255); s.levels.append((np.asarray(m)>127,v))
    def ell(s,x,y,rx,ry,v=170): m=Image.new('L',(W,H),0); a,b=s.k((x-rx,y-ry),(x+rx,y+ry)); ImageDraw.Draw(m).ellipse([a,b],fill=255); s.levels.append((np.asarray(m)>127,v))
    def limb(s,pts,w,v=170):
        m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m); q=s.k(*pts); w=w/100*W; d.line(q,fill=255,width=int(w),joint='curve'); [d.ellipse([x-w/2,y-w/2,x+w/2,y+w/2],fill=255) for x,y in q]; s.levels.append((np.asarray(m)>127,v))
    def cut(s,pts,w=.35): s.dc.line(s.k(*pts),fill=255,width=max(2,int(w/100*W)),joint='curve')
    def gold(s,pts,w=.45): s.dg.line(s.k(*pts),fill=255,width=max(2,int(w/100*W)),joint='curve')
    def ring(s,x,y,r,a0=0,a1=360,w=.45,dash=0):
        n=max(8,int(r*3)); 
        for i in range(n):
            if dash and i%dash==dash-1: continue
            a,b=[math.radians(a0+(a1-a0)*t/n) for t in(i,i+1.05)]; s.gold([(x+r*math.cos(a),y+r*math.sin(a)),(x+r*math.cos(b),y+r*math.sin(b))],w)
    def dot(s,x,y,r): a,b=s.k((x-r,y-r),(x+r,y+r)); s.dg.ellipse([a,b],fill=255)
def bell(p,x,y,s,tilt=0,crack=False,v=200,clap=False):
    pr=[(0,0),(.16,0),(.24,.06),(.27,.2),(.3,.5),(.36,.75),(.48,.95),(.5,1.03),(.44,1.06)]; L=[(a,b) for a,b in pr]+[(-a,b) for a,b in pr[::-1]]; ct,st=math.cos(tilt),math.sin(tilt); T=lambda a,b:(x+s*(a*ct-b*st),y+s*(a*st+b*ct))
    if clap: p.limb([T(0,.9),T(0,1.16)],s*.07,v-30); p.ell(*T(0,1.17),s*.075,s*.075,v-20)
    p.poly([T(*q) for q in L],v); p.limb([T(-.07,-.02),T(-.06,-.12),T(.06,-.12),T(.07,-.02)],s*.045,v-20)
    for b,w in((.12,.24),(.17,.255),(.7,.335),(.75,.35),(.98,.48)): p.cut([T(-w,b),T(w,b)],.3)
    if crack: p.cut([T(.1,1.04),T(.05,.9),T(.12,.78),T(.06,.66),T(.1,.55)],.6)
def hero(p,x,y,s,arms=(-1,1),legs=(-.3,.3),v=235,tilt=0):
    ct,st=math.cos(tilt),math.sin(tilt); T=lambda a,b:(x+s*(a*ct-b*st),y+s*(a*st+b*ct))
    p.limb([T(0,-.55),T(0,-.2)],s*.22,v-20); p.poly([T(-.12,-.6),T(.12,-.6),T(.34,-.05),T(-.3,0)],v-35)
    for l in legs: p.limb([T(0,-.2),T(l,.18)],s*.1,v-25)
    for a in arms: p.limb([T(0,-.52),T(a*.38,-.55-abs(a)*.12)],s*.08,v-25)
    b=[(0,-1.12),(.1,-1.12),(.19,-1.04),(.22,-.8),(.32,-.62),(-.32,-.62),(-.22,-.8),(-.19,-1.04),(-.1,-1.12)]; p.poly([T(*q) for q in b],v); p.dot(*T(-.09,-.8),s*.035); p.dot(*T(.09,-.8),s*.035)
def giant(p,x,y,s,f=1,head=0,hands=None,sleep=False,v=150,eyes=True):
    hx,hy=x+f*(3+head)*s*.1,y-(8.2 if not sleep else 6.6)*s
    body=[(x-2.6*s,y),(x-2.2*s,y-3*s),(x-1.75*s,y-5.4*s),(x-1.2*s,y-6.8*s),(x+1.2*s,y-6.8*s),(x+1.75*s,y-5.4*s),(x+2.2*s,y-3*s),(x+2.6*s,y)] if not sleep else [(x-3.4*s,y),(x-2.8*s,y-2.4*s),(x-2*s,y-4.6*s),(x-1.1*s,y-5.6*s),(x+1.1*s,y-5.6*s),(x+2*s,y-4.4*s),(x+3*s,y-2.2*s),(x+3.4*s,y)]
    p.poly(body,v)
    for i in(-3,-2,-1,1,2,3): p.cut([(x+i*.62*s,y-.1),(x+i*.5*s,y-3*s),(x+i*.3*s,y-(5 if not sleep else 4)*s)],.28)
    p.poly([(hx-f*1.5*s,hy+2*s),(hx-f*1.45*s,hy+.2*s),(hx-f*.9*s,hy-1.1*s),(hx-f*1.1*s,hy-2*s),(hx+f*.3*s,hy-1.3*s),(hx+f*1.15*s,hy-.1*s),(hx+f*1.2*s,hy+1.2*s),(hx+f*.8*s,hy+2*s)],v+25); p.ell(hx+f*.55*s,hy+.55*s,.55*s,.85*s,60)
    if eyes: p.dot(hx+f*.42*s,hy+.45*s,.13*s); p.dot(hx+f*.8*s,hy+.45*s,.13*s)
    for (a,b) in hands or []: sx=x+f*1.2*s*(1 if (a-x)*f>0 else -1); ex=(sx+a)/2; ey=max(b,y-5.6*s)+1.0*s; p.limb([(sx,y-6*s),(ex,ey),(a,b)],1.05*s,v+18); p.ell(a,b,.75*s,.6*s,v+38)
def mist(p,y,n=3,v=110):
    for k in range(n): 
        for i in range(9): p.ell(i*12.5+k*5+R.uniform(-2,2),y+k*3.2,8.5,2.6,v+k*18)
def sun(p,x,y,r,n=24): 
    p.ell(x,y,r,r,215); p.ring(x,y,r*1.02,w=.5)
    for i in range(n): a=i/n*2*math.pi; p.gold([(x+math.cos(a)*r*1.3,y+math.sin(a)*r*1.3),(x+math.cos(a)*r*(1.7+.35*(i%2)),y+math.sin(a)*r*(1.7+.35*(i%2)))],.4)
def bird(p,x,y,s): p.limb([(x-s,y-s*.45),(x-s*.35,y-s*.2),(x,y),(x+s*.35,y-s*.2),(x+s,y-s*.45)],s*.18,215)
def tower(p,x,y,w,h,v=130):
    for sx in(-1,1): 
        p.poly([(x+sx*w-1.6,y),(x+sx*w-1.4,y-h),(x+sx*w+1.4,y-h),(x+sx*w+1.6,y)],v)
        for j in range(3): p.cut([(x+sx*w-1.4,y-h*(j+1)/4),(x+sx*w+1.4,y-h*(j+1)/4)],.3)
    q=[(x+w*math.cos(a),y-h-w*.62*math.sin(a)) for a in np.linspace(math.pi,0,18)]; p.limb(q,2.0,v+15)
def folk(p,x,y,s): p.poly([(x-s*.4,y),(x-s*.15,y-s*1.1),(x+s*.15,y-s*1.1),(x+s*.4,y)],200); p.ell(x,y-s*1.35,s*.26,s*.3,210)
A=[]
p=P(); giant(p,15,62,3.6,1,0,[(33,30)]); giant(p,85,62,3.6,-1,0,[(67,30)]); giant(p,33,62,2.6,1,0,[(40,42)],v=135); giant(p,67,62,2.6,-1,0,[(60,42)],v=135); tower(p,50,62,21,40,110); bell(p,50,19,27,clap=True); p.limb([(33,30),(50,8),(67,30)],.8,215); [folk(p,x,64.5,2.6) for x in(43,46,54,57)]; sun(p,50,3,3.4); A.append(p)
p=P(); [p.ring(50,30,r,w=.7-r*.008) for r in(20,26,32.5,39.5,47,55)]; bell(p,50,15,28,clap=True); hero(p,50,53.5,8.5,(-1.1,1.1),(-.3,.3)); giant(p,12,64,2.9,1,2,[(21,30),(2,34)]); giant(p,88,64,2.9,-1,2,[(79,30),(98,34)]); [bird(p,x,y,2.4) for x,y in((24,8),(31,13),(70,7),(77,14),(64,3.5))]; [folk(p,x,65,2.4) for x in(28,32,36,64,68,72)]; A.append(p)
p=P(); tower(p,50,66,26,40,115); p.limb([(50,1),(49,8),(50.5,13)],.8,215); p.cut([(49.3,13),(52,15.5)],.8); bell(p,57,20,25,.5,True); hero(p,37,37,9,(-1.2,1.2),(-.6,.5),tilt=-.8); [p.gold([(37+i*1.8-3,20-abs(i)),(37+i*1.8-3,26+abs(i%2)*2)],.3) for i in range(-1,4)]; giant(p,10,66,3.0,1,1,[(20,33)],eyes=False); giant(p,91,66,3.0,-1,1,[(81,33)],eyes=False); mist(p,62,2); A.append(p)
p=P(); giant(p,17,60,3.6,1,3,sleep=True,eyes=False); giant(p,83,60,3.6,-1,3,sleep=True,eyes=False); giant(p,36,58,2.3,1,3,sleep=True,eyes=False,v=125); giant(p,66,58,2.3,-1,3,sleep=True,eyes=False,v=125); bell(p,51,33,22,.16,True,185); p.ell(78,9,5,5,215); p.ell(80.4,7.6,4.6,4.6,0); mist(p,57,3); [p.dot(R.uniform(3,97),R.uniform(2,24),.28+R.uniform(0,.3)) for _ in range(34)]; hero(p,51,62,4,(-.3,.3),(-.12,.12),v=225); A.append(p)
p=P(); hero(p,22,28,11,(-1.1,1.2),(-.5,.6),tilt=.25); p.ell(26,45,9,2.3,215); p.ell(26,44.5,7.2,1.5,150); [p.ring(26,44.5,r,-172,-8,w=.6) for r in(13,18,23.5,29.5,36)]; giant(p,74,66,5.2,-1,1,[(50,45)]); p.poly([(17,47),(35,47),(33,67),(19,67)],125); [p.poly([(x,y),(x+6,y),(x+5.4,y+1.7),(x+.6,y+1.7)],205) for x,y in((37,40),(41,33.5))]; bird(p,45,10,3); A.append(p)
p=P(); q=[(50+30*math.cos(a),62-52*math.sin(a)) for a in np.linspace(math.pi,0,26)]; p.limb(q,2.6,125); p.poly([(18,66),(18.5,52),(23,52),(24,66)],125); p.poly([(76,66),(77,52),(81.5,52),(82,66)],125); bell(p,50,38,25,0,True); hero(p,50,23,8,(-1.2,1.2),(-.25,.25)); [p.gold([(50+x,3),(50+x,8+abs(x))],.35) for x in(-4,-2,0,2,4)]; [p.ring(50,52,r,-180,0,w=.6,dash=4) for r in(20,27,35)]; [giant(p,x,66,s,f,2,eyes=True) for x,s,f in((8,2.4,1),(92,2.4,-1))]; A.append(p)
N=1024; HH=np.zeros((N,N),np.float32); GG=HH.copy(); 
for i,p in enumerate(A):
    h=np.zeros((H,W),np.float32)
    for m,v in p.levels:
        d=np.minimum(distance_transform_edt(m)/(S*4.2),1); r=np.sqrt(np.clip(1-(1-d)**2,0,1)); e=v/255*(.45+.55*r); h=np.where(m,e,h) if v>70 else np.where(m,h*(1-r*.75),h)
    c=gaussian_filter(np.asarray(p.c,np.float32)/255,S*.5); gl=gaussian_filter(np.asarray(p.g,np.float32)/255,S*.35); h=h*(1-c*.45)+gl*.07
    f=lambda a:np.asarray(Image.fromarray(a.astype(np.float32)).resize((512,341),Image.BOX)); x,y=(i%2)*512,int((i//2)*341.33); HH[y:y+341,x:x+512]=f(h); GG[y:y+341,x:x+512]=f(gl)
wear=fbm(9,5,71); cr=ridged(5,5,33); chip=sm(.62,.8,fbm(14,4,72)+.35*fbm(3,2,73)); gold=GG*(1-sm(.12,.42,fbm(26,3,77)+.3*fbm(5,2,9))*.85)
h=HH*(1-chip*.35)+wear*.03-sm(.93,.99,cr)*.10; stone=mix(rgb('b9ac94'),rgb('8f8472'),sm(-.4,.5,wear)); field=mix(rgb('6f7f86'),rgb('54646e'),sm(-.4,.4,fbm(6,4,20))); a=mix(field,stone,sm(.05,.3,HH)); ao=np.clip(1-(gaussian_filter(h,9)-h)*2.4-(gaussian_filter(h,3)-h)*3,.22,1); a=a*(ao**.6)[...,None]; a=mix(a,rgb('e0a64a'),gold)
save(12,a,h,mix(.82*np.ones((N,N)),.82*np.ones((N,N)),0)[...,0]*0+.84-gold*.55,30,mask=gold,ao=ao)
Image.open('assets/tex_a_12.png').convert('RGB').save('out/mural.jpg')
