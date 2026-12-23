# The Ringers: colossal stone figures, sculpted as distance fields, one mesh per rigid part. metres, y up, facing +z
import numpy as np, json, gzip, sys; from skimage import measure; from scipy.ndimage import map_coordinates, gaussian_filter; from scipy.interpolate import PchipInterpolator; import fast_simplification as fs
rng=np.random.default_rng(3)
def grid(lo,hi,h): a=[np.arange(l,u+h,h,dtype=np.float32) for l,u in zip(lo,hi)]; return np.meshgrid(*a,indexing='ij')
L=lambda *q:np.sqrt(sum(x*x for x in q))
def su(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def ss(a,b,k): return -su(-a,b,k)          # a minus b
def si(a,b,k): return -su(-a,-b,k)
def ell(X,Y,Z,c,r): x,y,z=(X-c[0])/r[0],(Y-c[1])/r[1],(Z-c[2])/r[2]; k0=L(x,y,z); k1=L(x/r[0],y/r[1],z/r[2])+1e-6; return k0*(k0-1)/k1
def cap(X,Y,Z,a,b,r0,r1=None):
    r1=r0 if r1 is None else r1; a=np.array(a,float); b=np.array(b,float); d=b-a; t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/(d@d),0,1); return L(X-a[0]-t*d[0],Y-a[1]-t*d[1],Z-a[2]-t*d[2])-(r0+(r1-r0)*t)
def box(X,Y,Z,c,s,r): q=[np.abs(P-k)-e+r for P,k,e in zip((X,Y,Z),c,s)]; return L(*[np.maximum(x,0) for x in q])+np.minimum(np.maximum.reduce(q),0)-r
_n=gaussian_filter(rng.normal(size=(64,64,64)),1.6,mode='wrap'); _n/=np.abs(_n).max()
def noise(X,Y,Z,s): return map_coordinates(_n,[(X*s)%64,(Y*s)%64,(Z*s)%64],order=1,mode='wrap')
def fb(X,Y,Z,s): return noise(X,Y,Z,s)+.5*noise(X+31,Y+7,Z,s*2.1)+.25*noise(X,Y+19,Z+3,s*4.3)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def head():
    X,Y,Z=G=grid((-17,-21,-19),(17,31,17),.30); ax=np.abs(X)
    d=ell(X,Y,Z,(0,7,0),(9.6,12.5,10.6)); d=su(d,ell(X,Y,Z,(0,-.5,3.4),(6.2,5.2,6.6)),4)                   # skull, jaw
    d=su(d,cap(X,Y,Z,(0,9.8,9.6),(0,3.6,11.6),1.0,1.75),1.6); d=su(d,ell(ax,Y,Z,(1.6,3.3,10.4),(1.2,.95,1.4)),.8)   # nose
    d=su(d,cap(ax,Y,Z,(1.2,10.4,9.7),(7.0,10.3,6.6),.9,.55),1.6)                                                   # brow
    d=ss(d,ell(ax,Y,Z,(4.0,7.7,10.6),(3.1,2.0,2.6)),1.3); d=su(d,ell(ax,Y,Z,(3.9,7.5,7.7),(2.7,1.75,1.75)),.5)      # sockets, lids
    lid=np.abs(Y-(7.0-.10*(ax-3.9)**2*.45))-.13; d=ss(d,np.maximum(lid,ell(ax,Y,Z,(3.9,7.3,8.6),(2.7,1.6,2.2))),.12)
    d=su(d,ell(X,Y,Z,(0,.7,9.5),(2.7,.75,1.3)),.7); d=su(d,ell(X,Y,Z,(0,-.75,9.3),(2.3,.85,1.3)),.7); d=ss(d,np.maximum(np.abs(Y-(.0+.03*X*X))-.12,ell(X,Y,Z,(0,0,10),(2.9,1,1.6))),.15)
    d=su(d,ell(ax,Y,Z,(9.7,5.5,-.6),(1.5,5.4,2.4)),1.1); d=ss(d,ell(ax,Y,Z,(10.9,5.6,.2),(.9,3.8,1.3)),.5)       # long ears
    # a stone cowl
    h=su(ell(X,Y,Z,(0,8.6,-1.6),(12.6,16.4,14.2)),cap(X,Y,Z,(0,-12,-2.8),(0,3,-2),13.4,12.0),4); h=su(h,cap(X,Y,Z,(0,20,-4),(0,27.5,-7.5),6.5,1.6),5)
    fo=np.sin(np.arctan2(X,Z+2)*14+Y*.10+2.5*noise(X,Y,Z,.15))*np.interp(Y,[-12,4,16],[.55,.32,.10]); h=h+fo; h=si(h,-(Y+14.2),1.2)
    op=su(ell(X,Y,Z,(0,3.8,13.5),(8.6,13.2,13.0)),cap(X,Y,Z,(0,-1,13.6),(0,-22,15.5),8.4,9.6),3); rim=np.maximum(np.abs(op)-1.0,h-.75); h=ss(h,op,1.0); h=su(h,np.maximum(rim,-(Z-1)),.6); d=su(d,h,.6)
    d=su(d,cap(X,Y,Z,(0,-13.5,-2.6),(0,0,-1),6.9,5.5),2.2); d+=fb(X,Y,Z,.5)*.28+.35*np.maximum(0,noise(X,Y,Z,.32)-.28); return G,d,.30,22000
# the beard, in the head's own space (the head's origin sits at 0,109,-1 of the torso). The top belongs to the face, the bottom lies on the chest; the game bends it in between
def beardf(X,Y,Z,fine=True,tag=False):
    ax=np.abs(X); K=[-48,-42,-34,-26,-19,-12,-6,0,6]
    I=lambda v:PchipInterpolator(K,v,extrapolate=False)(np.clip(Y,K[0],K[-1])); cz=I([17.6,18.4,19.6,20.6,19.6,15.8,11.4,7.9,5.4]); hw=I([1.8,5.0,8.6,11.0,11.8,11.2,9.8,8.7,8.3]); hd=I([1.2,2.8,4.2,5.2,6.0,6.0,5.4,4.9,4.0])
    k=sm(2,-16,Y); wob=k*(1.5*np.sin(Y*.23+1.3)+.9*np.sin(Y*.41+X*.16)+2.6*noise(X*.5,Y*.6,Z*.5+9,.10)); u=(X+wob)/hw
    d=(L(u,(Z-cz)/hd)-1)*np.minimum(hw,hd)*.86; a=np.arctan2(u,(Z-cz)/hd)
    d=si(d,Y-(.6-.05*ax*ax),1.2)                                                                                                        # bare cheeks
    if fine:
        n1=noise(X*.4,Y*.30,Z*.4+4,.16); n2=noise(X,Y*.35,Z,.3); f=np.clip((Z-cz)/hd*2+1.2,.15,1)
        cr=lambda q:1-np.abs(np.sin(q)); amp=np.interp(Y,[-48,-42,-34,-15,-6,1],[.12,.5,1.1,.95,.40,.2])*f
        d+=amp*(.95*cr(a*4.5+3.2*n1+.35*np.sin(Y*.19))**1.3+.60*cr(a*11-4*n1+2*n2+.5*np.sin(Y*.27+a*2))**1.2+.20*cr(a*25+6*n2)*sm(.35,.75,(Z-cz)/hd)*sm(-44,-36,Y)-.48)      # big locks, small locks, strands
        tip=-45.5+5.5*np.abs(np.sin(a*1.6+.35))+5*u*u; d=si(d,tip-Y,2.8)                                                                  # it ends in points
    P=[(.3,.6,12.0),(2.6,.5,12.9),(5.2,-1.6,13.0),(7.3,-5.6,13.2),(8.7,-10.4,14.4),(9.2,-15.4,16.8)]; R=[1.7,2.6,2.6,2.1,1.35,.25]; m=cap(ax,Y,Z,P[0],P[1],R[0],R[1])
    for i in range(1,5): m=su(m,cap(ax,Y,Z,P[i],P[i+1],R[i],R[i+1]),.6)
    if fine: yy=(Y-np.interp(ax,[q[0] for q in P],[q[1] for q in P]))*np.interp(ax,[0,5,9],[1,.9,.35]); m+=.34*(1-np.abs(np.sin(yy*1.7+.8*noise(X,Y,Z,.15)+(Z-11)*.35)))**1.2+.14*(1-np.abs(np.sin(yy*4.2+(Z-11)*1.0)))-.15
    if tag: return (m<d)|(Y>7)                                                                                                             # which strands belong to the moustache and the brows
    return su(d,m,.3)                                                                                                                    # moustache
def beard():
    X,Y,Z=G=grid((-16,-50,-2),(16,14,31),.24); ax=np.abs(X); d=beardf(X,Y,Z)
    B=[(1.5,9.7,10.6),(4.4,10.9,10.3),(7.4,10.0,8.6),(9.2,8.2,7.2)]; b=cap(ax,Y,Z,B[0],B[1],.75,1.0); b=su(b,cap(ax,Y,Z,B[1],B[2],1.0,.75),.5); b=su(b,cap(ax,Y,Z,B[2],B[3],.75,.12),.4)
    b+=.20*np.abs(np.sin((Y-.42*ax)*2.6+1.5*noise(X,Y,Z,.3)))+.08*np.sin((Y-.6*ax)*7)-.10; d=np.minimum(d,b)                               # brows
    d+=fb(X,Y,Z,.6)*.08; return G,d,.24,30000
def torso():
    X,Y,Z=G=grid((-40,-14,-32),(40,110,24),.8); ax=np.abs(X)
    w=np.interp(Y,[-14,20,50,75,88,93,98],[27,24.5,21.5,23.5,26,22,10]); t=np.interp(Y,[-14,20,50,75,88,93,98],[21,18.5,15.5,14.5,13.2,11.5,8.5]); d=(L(X/w,Z/t)-1)*np.minimum(w,t)*.85; d=si(d,Y-96.5,2)
    d=su(d,ell(ax,Y,Z,(25,89,0),(11.5,10.5,11)),6); d=su(d,ell(X,Y,Z,(0,84,-9),(23,16,14.5)),6); ca=np.arctan2(X,Z+2.5); bk=.5-.5*np.cos(ca); ro=L(X*1.02,Z+2.5); yc=91.5+10.5*bk**1.15; dr=.55*np.sin(ca*13+Y*.5+2*noise(X,Y,Z,.1)); col=L(ro-15.0-dr*.6,(Y-yc)*.72)-2.3; sk=np.maximum(np.maximum(np.abs(ro-15.6-.42*(yc-Y))-1.7+dr*.5,Y-yc),(yc-9)-Y); d=su(d,su(col,sk,2.0),3.2)
    a=np.arctan2(X,Z); fold=np.sin(a*15+Y*.035+2.2*noise(X*0,Y,Z*0+3,.12)+3*noise(np.cos(a)*30,Y*.25,np.sin(a)*30,.12)); d+=fold*np.interp(Y,[-14,60,84,92],[1.25,.85,.35,0])
    v=np.abs(ax-(98-Y)*.42)-1.3; d=np.where((Z>0)&(Y>52)&(Y<97),su(d,np.maximum(v,d-1.0),.6),d); belt=np.maximum(np.abs(Y-51)-2.2,d-1.3); d=su(d,belt,.7)
    pl=np.maximum(np.maximum(ax-5.2-.03*(50-Y),np.abs(Z-14)-9),np.maximum(d-.9,np.abs(Y-29)-21)); d=su(d,pl,.5)
    d+=fb(X,Y,Z,.2)*.8+1.6*np.maximum(0,noise(X,Y,Z,.12)-.32); return G,d,.8,26000
def limb(l,r0,r1,cuff):
    l=l*1.16
    X,Y,Z=G=grid((-10,-l-7,-10),(10,8,10),.42); a=np.arctan2(X,Z); d=cap(X,Y,Z,(0,0,0),(0,-l,0),r0,r1); d+=np.sin(a*9+Y*.12+2*noise(X,Y,Z,.2))*.38*sm(1,-6,Y)*sm(-l,-l+7,Y)
    if cuff: # the arm ends in a robe sleeve, open towards the hand
        e=-l+7.5; rr=np.interp(Y,[e,e+9,0],[7.7,6.1,r0]); d=np.maximum(L(X,Z)-rr,e-Y); d=np.minimum(d,cap(X,Y,Z,(0,0,0),(0,-1,0),r0,r0)); d+=np.sin(a*9+Y*.12+2*noise(X,Y,Z,.2))*.42*sm(1,-6,Y)
        d=su(d,L(L(X,Z)-7.5,(Y-e-1.0)*.8)-1.0,.7); d=ss(d,np.abs(L(L(X,Z)-8.3,Y-e-3.4))-.3,.25); d=ss(d,cap(X,Y,Z,(0,e-6,0),(0,e+7,0),6.1,4.4),.4)
    d+=fb(X,Y,Z,.35)*.35+.7*np.maximum(0,noise(X,Y,Z,.2)-.33); return G,d,.42,8000 if cuff else 7000
def wrist():
    l=38*1.16; X,Y,Z=G=grid((-5.5,-l-4.5,-5.5),(5.5,-l+15,5.5),.26); d=cap(X,Y*1.,Z,(0,-l,0),(0,-l+13,0),3.3,4.0); a=np.arctan2(X,Z)
    d+=fb(X,Y,Z,.6)*.14; return G,d,.26,2600
def hand(rest): # palm up in the xz plane, fingers toward +z, thumb at +x, the middle of the palm's surface at y=0, wrist joint at (0,-2.4,0)
    X,Y,Z=G=grid((-10.5,-7,-4.6),(11,6.5,25),.24); tw=np.interp(Z,[0,4,12.5],[.74,.90,1.04]); X1=X/tw
    d=box(X1,Y,Z,(0,-2.4,7.2),(5.7,2.0,6.3),1.9)*.92; d=su(d,cap(X,Y,Z,(0,-2.4,0),(0,-2.4,5),3.3,3.2),1.6)
    d=su(d,ell(X,Y,Z,(3.5,-1.35,4.9),(2.5,1.75,4.4)),1.1); d=su(d,ell(X,Y,Z,(-3.6,-1.35,5.4),(2.1,1.6,4.8)),1.1); d=ss(d,ell(X,Y,Z,(.1,1.5,8.0),(4.2,1.9,4.6)),1.0)
    A=np.radians
    for n,(x,l,z0,fan) in enumerate(((-4.4,7.4,12.3,-.034 if rest else .10),(-1.5,8.9,13.1,-.012 if rest else .035),(1.4,8.5,13.0,.01 if rest else -.035),(4.3,6.9,12.2,.032 if rest else -.10))):
        ang=(A(16+3*n),A(40+3*n),A(62+3*n)) if rest else (A(1.5),A(8+(n%3)*2),A(17+(n%2)*4)); q=np.array([x,-2.15,z0-1.2]); P=[q]
        for ln,an in zip((.50*l+1.2,.31*l,.23*l),ang): q=q+ln*np.array([np.sin(fan)*np.cos(an),np.sin(an),np.cos(an)*np.cos(fan)]); P.append(q)
        r=1.41-.07*(n in (0,)); f=cap(X,Y,Z,P[0],P[1],r+.06,r-.04); f=su(f,cap(X,Y,Z,P[1],P[2],r-.02,r-.16),.25); f=su(f,cap(X,Y,Z,P[2],P[3],r-.14,r-.40),.25)
        for k,rr in ((1,r),(2,r-.12)): # knuckles, and the creases below them
            f=su(f,L(X-P[k][0],Y-P[k][1]+.22,Z-P[k][2])-(rr-.08),.35); c=P[k]; f=ss(f,L(L(X-c[0],Y-c[1])-(rr+.10),(Z-c[2])*np.cos(ang[k-1])+(Y-c[1])*np.sin(ang[k-1]))-.17,.12)
        t=P[3]; u=np.array([0,np.sin(ang[2]),np.cos(ang[2])]); m=np.array([0,-np.cos(ang[2]),np.sin(ang[2])]); g=(Y-t[1])*u[1]+(Z-t[2])*u[2]; h=(Y-t[1])*m[1]+(Z-t[2])*m[2]; f=ss(f,np.maximum(np.abs(L((X-t[0])/.78,(g+.15)/1.15)-1)*.8-.10,.35-h),.08)   # nail
        d=su(d,f,.3)
        d=su(d,ell(X,Y,Z,(x,-3.9,z0-.4),(1.35,.95,1.6)),.9); d=su(d,cap(X,Y,Z,(x*.42,-4.35,3.4),(x*.97,-4.35,z0-1.5),.34,.42),.9)     # back of the hand
        d=su(d,ell(X,Y,Z,(x,-1.25,z0-1.0),(1.35,.85,1.35)),.7)                                                                     # pads
    th=[(3.6,-2.6,2.6),(6.7,-2.3,6.2),(7.8,-1.95,9.9),(7.95,-1.5,12.8)] if not rest else [(3.6,-2.6,3.0),(7.3,-2.2,6.4),(9.1,-1.6,9.8),(9.5,-.9,12.6)]
    f=cap(X,Y,Z,th[0],th[1],2.2,1.72); f=su(f,cap(X,Y,Z,th[1],th[2],1.70,1.52),.4); f=su(f,cap(X,Y,Z,th[2],th[3],1.50,1.12),.35); d=su(d,f,1.3)
    line=lambda pts:np.minimum.reduce([cap(X,Y*.0,Z,(a[0],0,a[1]),(b[0],0,b[1]),0,0) for a,b in zip(pts,pts[1:])])
    if True: # the lines of the palm
        for pts in (((-5.2,9.9),(-2.5,10.6),(.8,11.4),(2.4,12.2)),((4.7,9.6),(1.6,8.8),(-1.6,7.4),(-4.0,5.4)),((4.8,9.9),(2.6,8.0),(1.2,5.0),(1.1,1.8))): d=np.where(Y>-2.6,ss(d,np.maximum(line(pts)-.17,-(d+.42)),.16),d)
    d+=fb(X,Y,Z,.6)*.12+.22*np.maximum(0,noise(X,Y,Z,.35)-.32); return G,d,.24,11000 if rest else 15000
out={};blob=b''
for name,(G,d,h,tris) in dict(head=head(),beard=beard(),torso=torso(),upper=limb(42,8.2,6.6,False),fore=limb(38,6.4,4.6,True),wrist=wrist(),hand=hand(False),handr=hand(True)).items():
    v,f,n,_=measure.marching_cubes(d.astype(np.float32),0); red=max(0,1-tris/len(f)); v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_reduction=red,agg=4) if red>0 else (v,f)
    g=np.stack(np.gradient(gaussian_filter(d.astype(np.float32),.8)),-1); N=np.stack([map_coordinates(g[...,k],v2.T,order=1) for k in range(3)],1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    ao=1.; 
    for r in (1.5,4,9,16): q=v2+N*r; s=map_coordinates(d,q.T,order=1,mode='nearest'); ao=ao*np.clip(.35+.65*np.clip(s/(r*h),0,1)**.8,0,1)**(.8 if r<16 else .5)
    lo=np.array([a.flat[0] for a in G]); P=v2*h+lo
    if name=='torso': s=beardf(P[:,0],P[:,1]-109,P[:,2]+1,False); ao=ao*np.where(P[:,2]>0,np.clip(.35+.65*np.clip(s/7,0,1)**.7,0,1),1)   # the beard's shade on the chest
    A=P[f2[:,0]];fn=np.cross(P[f2[:,1]]-A,P[f2[:,2]]-A); flip=np.sum(np.sum(fn*N[f2[:,0]],1))<0; f2=f2[:,::-1] if flip else f2
    a=np.concatenate([P.astype(np.float32),N.astype(np.float32),ao[:,None].astype(np.float32)],1); mn,mx=P.min(0),P.max(0); e=float((mx-mn).max()); q=np.zeros((len(P),4),np.uint16); q[:,:3]=np.round((P-mn)/e*65535); q[:,3]=np.round(np.clip(ao,0,1)*65535); m=np.zeros((len(P),4),np.int8); m[:,:3]=np.round(N*127)
    if name=='beard': m[:,3]=127*beardf(P[:,0],P[:,1],P[:,2],True,True)
   
    out[name]=dict(n=len(P),t=len(f2),lo=mn.tolist(),e=e,off=len(blob)); blob+=q.tobytes()+m.tobytes()+f2.astype(np.uint32).tobytes(); print(name,len(P),len(f2),flush=True)
open('public/giant.bin.gz','wb').write(gzip.compress(blob,9)); json.dump(out,open('src/giant.json','w')); print(len(gzip.compress(blob,9))//1024,'KB')
