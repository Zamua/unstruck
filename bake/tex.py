# Tileable PBR texture layers. out: assets/tex_a_N.png (albedo rgb), assets/tex_b_N.png (nx, ny, rough), assets/tex_c_N.png (height, ao, mask)
import numpy as np, sys, os
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image
N=1024; rng=np.random.default_rng(7)
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)/N
def perlin(fx,fy=None,seed=0,x=None,y=None):
    fy=fy or fx; r=np.random.default_rng(seed*7919+fx*31+fy); a=r.uniform(0,2*np.pi,(fy,fx)); gx,gy=np.cos(a),np.sin(a)
    X=(xx if x is None else x)*fx; Y=(yy if y is None else y)*fy
    x0=np.floor(X).astype(int); y0=np.floor(Y).astype(int); u=X-x0; v=Y-y0
    f=lambda t:t*t*t*(t*(t*6-15)+10)
    def g(ix,iy,dx,dy): return gx[iy%fy,ix%fx]*dx+gy[iy%fy,ix%fx]*dy
    a=g(x0,y0,u,v); b=g(x0+1,y0,u-1,v); c=g(x0,y0+1,u,v-1); d=g(x0+1,y0+1,u-1,v-1)
    s,t=f(u),f(v); return (a+(b-a)*s+((c+(d-c)*s)-(a+(b-a)*s))*t)*1.414
def fbm(f,o=5,seed=0,gain=.5,ay=1,x=None,y=None):
    s=0;a=1;n=0
    for i in range(o): s=s+a*perlin(f*2**i,max(1,int(f*ay))*2**i,seed+i,x,y); n+=a; a*=gain
    return s/n
def ridged(f,o=5,seed=0,ay=1):
    s=0;a=1;n=0
    for i in range(o): s=s+a*(1-np.abs(perlin(f*2**i,max(1,int(f*ay))*2**i,seed+i))*2); n+=a; a*=.5
    return s/n
def worley(n,seed=0,jx=1,k=3,x=None,y=None,sy=1):
    r=np.random.default_rng(seed); g=int(np.sqrt(n)); p=np.stack([(np.arange(g*g)%g+r.uniform(0,1,g*g)*jx)/g,(np.arange(g*g)//g+r.uniform(0,1,g*g)*jx)/g],1)
    P=np.concatenate([p+[i,j] for i in(-1,0,1) for j in(-1,0,1)]); t=cKDTree(P*[1,sy]); q=np.stack([(xx if x is None else x).ravel(),(yy if y is None else y).ravel()*sy],1)
    d,i=t.query(q,k=k); return d.reshape(N,N,k)*g, (i%(g*g)).reshape(N,N,k), p
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
blur=lambda a,s:gaussian_filter(a,s,mode='wrap')
def mix(a,b,t): t=np.asarray(t)[...,None]; return np.asarray(a)*(1-t)+np.asarray(b)*t
rgb=lambda h:np.array([int(h[i:i+2],16)/255 for i in(0,2,4)])
GR=None
def save(i,alb,h,rough,strength,mask=None,ao=None):
    global GR
    if GR is None: GR=fbm(90,4,999,.7)
    alb=alb*(1+GR*(.16 if i!=6 else .05))[...,None]; h=h+GR*.012
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5*N/1024*strength; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5*strength
    nz=1/np.sqrt(gx*gx+gy*gy+1); nx,ny=-gx*nz,gy*nz   # v goes up, image rows go down
    if ao is None: ao=np.clip(1-(blur(h,10)-h)*2.2-(blur(h,3)-h)*2.5,0.25,1)
    I=lambda *c:Image.fromarray((np.clip(np.stack(c,-1),0,1)*255+.5).astype(np.uint8))
    I(*[alb[...,k] for k in range(3)]).save(f'assets/tex_a_{i}.png'); I(nx*.5+.5,ny*.5+.5,np.broadcast_to(rough,(N,N))).save(f'assets/tex_b_{i}.png')
    I((h-h.min())/(np.ptp(h)+1e-6),ao,np.zeros((N,N)) if mask is None else mask).save(f'assets/tex_c_{i}.png'); print(i,end=' ',flush=True)

def stonegrain(seed,scale=1):
    a=fbm(4,8,seed,.56); wx=xx+fbm(9,5,seed+21)*.03; wy=yy+fbm(9,5,seed+22)*.012; p1=worley(1600,seed+3,x=wx,y=wy)[0][...,0]; p2=worley(9000,seed+4,x=wx,y=wy)[0][...,0]; n=fbm(24,5,seed+5)
    where=fbm(4,5,seed+9,ay=2); p=np.maximum(sm(.30,.05,p1+n*.7+.1)*sm(.05,.35,where),sm(.34,.1,p2+n*.8)*sm(-.12,.3,fbm(7,4,seed+11))*.75)
    return a,p
def courses(rows,lo,hi,seed,gap,warp=.004,wr=1.0):
    """rectangular blocks. returns edge distance (tile units), block id random, local coords"""
    r=np.random.default_rng(seed); wx=xx+fbm(6,4,seed+1)*warp; wy=yy+fbm(6,4,seed+2)*warp
    hs=r.uniform(.8,1.25,rows); hs/=hs.sum(); ys=np.concatenate([[0],np.cumsum(hs)]); wy=wy%1; row=np.clip(np.searchsorted(ys,wy,side='right')-1,0,rows-1)
    ed=np.zeros((N,N)); bid=np.zeros((N,N)); lx=np.zeros((N,N)); ly=np.zeros((N,N))
    for k in range(rows):
        m=row==k; c=[0.]
        while c[-1]<1: c.append(c[-1]+r.uniform(lo,hi))
        c=np.array(c)/c[-1]; off=r.uniform(); u=(wx[m]-off)%1; i=np.clip(np.searchsorted(c,u,side='right')-1,0,len(c)-2)
        dx=np.minimum(u-c[i],c[i+1]-u); dy=np.minimum(wy[m]-ys[k],ys[k+1]-wy[m]); q=gap*3.2
        ax=np.maximum(q-dx,0); ay=np.maximum(q-dy,0); ed[m]=np.where((ax>0)&(ay>0),q-np.hypot(ax,ay),np.minimum(dx,dy)); rv=r.uniform(0,1,(len(c),1)); bid[m]=rv[i,0]
        lx[m]=(u-c[i])/(c[i+1]-c[i])-.5; ly[m]=(wy[m]-ys[k])/hs[k]-.5
    return ed,bid,lx,ly
lime=[rgb('cfc3ab'),rgb('b8a98f'),rgb('dcd3c0'),rgb('a99c88')]

def ashlar(i=0):
    ed,b,lx,ly=courses(6,.2,.42,3,.004); g,p=stonegrain(10); chip=fbm(14,4,31)*.007+fbm(5,3,44)*.004
    body=sm(.0008,.0085,ed+chip); r2=(b*7.13)%1; r3=(b*13.7)%1
    h=body*(.55+.18*b+(lx*(r2-.5)+ly*(r3-.5))*.35)+g*.10*body-p*.10*body+fbm(40,3,8)*.02
    cr=sm(.03,.0,np.abs(fbm(3,6,91)))*sm(.1,.4,fbm(2,3,95)); h-=cr*.12
    a=mix(lime[0],lime[1],sm(-.4,.5,g)*.7); a=mix(a,lime[2],sm(.55,1,b)*.7); a=mix(a,rgb('b9a48a'),sm(.75,1,r2)*.5); a=mix(a,rgb('9f9a92'),sm(.8,1,r3)*.45)
    a=a*(1-.2*p[...,None])*(1-.3*cr[...,None]); a=mix(rgb('6d6353'),a,sm(.1,.8,body))
    save(i,a,h,.82+.1*g+.08*(1-body),30)
def dressed(i=1):
    g,p=stonegrain(20); st=fbm(2,6,25,ay=6); cr=sm(.022,.0,np.abs(fbm(2,7,28)))*sm(0,.4,fbm(2,3,29)); h=g*.16-p*.14+st*.10-cr*.15+fbm(50,3,27)*.025
    a=mix(lime[0],lime[2],sm(-.3,.4,st)); a=mix(a,lime[1],sm(0,.5,g)*.6)*(1-.2*p[...,None])*(1-.35*cr[...,None]); save(i,a,h,.78+.12*g,34)
def rock(i=2):
    wx=xx+fbm(3,6,41)*.09; wy=yy+fbm(3,6,42)*.07; h=0
    for k,(n,a,sy) in enumerate([(9,.55,1.9),(36,.3,1.8),(196,.14,1.7),(900,.06,1.6)]):
        d,id_,_=worley(n,45+k,x=wx+fbm(12,4,60+k)*.012,y=wy,sy=sy); r=np.random.default_rng(k).uniform(0,1,2000); h=h+a*(r[id_[...,0]]*.6+(1-np.clip(d[...,0],0,1.2))*.5); h=h-a*.35*sm(.10,0,d[...,1]-d[...,0])
    st=np.abs(((wy*7+fbm(3,5,43)*.8)%1)-.5)*2; h=h+st*.08+ridged(5,7,44)*.12+fbm(40,4,46)*.03; hn=(h-blur(h,24)); g=fbm(3,7,48)
    a=mix(rgb('8b8272'),rgb('c0b29c'),sm(-.12,.14,hn)); a=mix(a,rgb('a08468'),sm(.05,.5,g)*.4); a=mix(a,rgb('6f6a60'),sm(.05,.5,-g)*.35)*(1+.12*fbm(50,4,49))[...,None]; save(i,a,h,.88,34)
def paving(i=3):
    ed,b,lx,ly=courses(5,.14,.3,57,.005,.007); g,p=stonegrain(50); body=sm(0,.013,ed+fbm(12,4,58)*.008); r2=(b*7.13)%1
    wear=blur(body,5); h=wear*.5*(.7+.3*b)+(lx*(r2-.5))*.14+g*.09-p*.06; cr=sm(.03,0,np.abs(fbm(3,6,59)))*sm(.05,.4,fbm(2,3,60)); h-=cr*.1
    a=mix(rgb('c6baa2'),rgb('a69a86'),b); a=mix(a,rgb('d8cfbb'),sm(-.1,.5,g)*.5)*(1-.18*p[...,None])*(1-.3*cr[...,None]); dirt=mix(rgb('5c5440'),rgb('5d5f40'),sm(-.1,.2,fbm(5,4,61))); a=a*body[...,None]+dirt*(1-body[...,None]); save(i,a,h,.72+.12*g+.15*(1-body),28)
def bronze(i=4):
    n=fbm(3,7,71); n2=fbm(9,5,72); drip=fbm(14,4,73,ay=.1); pat=sm(-.02,.2,n*.8+n2*.35+drip*.45); h=n*.05-pat*.05*sm(-.2,.3,n2)+fbm(40,3,75)*.012
    a=mix(rgb('8a5a2c'),rgb('5b3b20'),sm(-.3,.4,n2)); a=mix(a,rgb('c08a48'),sm(.25,.5,-n)*.6); v=mix(rgb('4f8f80'),rgb('83b8a2'),sm(-.3,.4,n2)); v=mix(v,rgb('2f5f58'),sm(.1,.5,fbm(6,4,77))*.6); a=mix(a,v,pat); save(i,a,h,.34+.42*pat+.06*n2,40,mask=1-pat)
def ringmotif(u,v,n=5,w=.18):
    d=np.hypot(u,v); return np.maximum(0,1-np.abs(((d*n)%1)-.5)/w/1.2)*(d<1)
def frieze(i=5,metal=True):
    # a band: top/bottom fillets, bells and spreading rings between. tile = 2 m wide x 1 m, repeated twice in v
    v=(yy*2)%1; u=(xx*4)%1-.5; uu=((xx*4)//1).astype(int)%2; vv=.5-v
    fil=sm(.03,.012,np.abs(v-.07))+sm(.03,.012,np.abs(v-.93))+sm(.012,.004,np.abs(v-.125))+sm(.012,.004,np.abs(v-.875))
    d=np.hypot(u,vv*.5)*1.0; rings=np.clip(1-np.abs(((d*13)%1)-.5)*3.0,0,1)*sm(.20,.19,d); U=xx*4*np.pi*2
    def strand(ph,over):
        c=.13*np.cos(U/2+ph); return sm(.034,.02,np.abs(vv-c))*(1-.55*sm(.006,.002,np.abs(np.abs(vv-c)-.012)))
    a1,a2=strand(0,0),strand(np.pi,0); body=np.maximum(np.maximum(a1,a2)*.8*(d>.21),rings); dots=sm(.022,.012,np.hypot((((xx*32)%1)-.5)/8,np.abs(vv)-.31)); body=np.maximum(body,dots)
    r=np.clip(fil+body,0,1.4)*sm(-.5,-.15,fbm(6,5,80 if metal else 81)+.25); r=blur(r,1.6); g=fbm(5,6,82); h=r*.33+g*.05
    if metal:
        pat=sm(.05,.3,fbm(4,6,83)*.7+(.35-r*.5)); a=mix(rgb('6b4522'),rgb('c99650'),sm(.2,.9,r)); a=mix(a,mix(rgb('3f7f74'),rgb('78ad98'),sm(-.2,.3,g)),pat*.85); save(i,a,h,.3+.4*pat,30,mask=1-pat*.85)
    else:
        a=mix(rgb('a4967e'),rgb('d9cfba'),sm(.1,.9,r)); a=mix(a,rgb('8a7d69'),sm(0,.5,g)*.5); save(i,a,h-.1*sm(.42,.12,worley(3600,88)[0][...,0]),.8,32)
def hush(i=6):
    d,id_,_=worley(196,91,x=xx+fbm(5,3,92)*.01,y=yy+fbm(5,3,93)*.01); r=np.random.default_rng(94); q=r.uniform(-1,1,(400,3)); c=id_[...,0]; e=d[...,1]-d[...,0]
    h=(q[c,0]*xx+q[c,1]*yy)*0+q[c,2]*.12+sm(0,.12,e)*.18+fbm(20,4,95)*.02; ang=(q[c,0]*np.sin(xx*6.283*3)+q[c,1]*np.sin(yy*6.283*3))*.05; h=h+ang
    a=mix(rgb('1b1a24'),rgb('302d40'),(q[c,2]+1)/2); a=mix(rgb('6a5aa8'),a,sm(.0,.07,e)); save(i,a,h,.28+.3*sm(.3,.7,(q[c,0]+1)/2),30,mask=sm(.05,0,e))
def ground(i=7):
    g=fbm(4,7,101); d,_,_=worley(6400,102,x=xx+fbm(8,4,107)*.03,y=yy); tuft=fbm(34,5,103,.62); h=g*.2+(1-d[...,0])*.06+tuft*.16; a=mix(rgb('5a6a34'),rgb('7e8644'),sm(-.4,.4,g)); a=mix(a,rgb('8a7a50'),sm(.1,.5,fbm(3,5,104))*.55); a=a*(.8+.4*sm(-.4,.4,tuft))[...,None]; save(i,a,h,.95,30)
def wood(i=9):
    b=(xx*6)//1; f=(xx*6)%1; e=np.minimum(f,1-f); r=np.random.default_rng(111).uniform(0,1,7); bi=r[b.astype(int)%6]; gr=fbm(48,4,112,ay=.05); kn=fbm(4,5,113,ay=.3); h=sm(0,.06,e)*.4+gr*.12+bi*.08; a=mix(rgb('8f8068'),rgb('5f4e3b'),sm(-.4,.5,gr+kn*.5)); a=a*(.75+.4*bi)[...,None]*(.35+.65*sm(0,.06,e))[...,None]; save(i,a,h,.85,30)
def hide(i=10):
    g=fbm(5,7,121); d,_,_=worley(900,122); h=g*.1+sm(0,.3,d[...,1]-d[...,0])*.05; a=mix(rgb('d8b88a'),rgb('b98c5a'),sm(-.4,.4,g)); a=mix(a,rgb('8f5e38'),sm(.2,.5,fbm(3,5,124))*.6); save(i,a,h,.62,24)
def echo(i=11):
    g=fbm(3,7,131); v=np.abs(fbm(2,6,132)); v2=np.abs(fbm(4,6,135)); vein=np.maximum(sm(.016,.004,v),sm(.009,.002,v2)*sm(.0,.3,g+.1)); n=fbm(30,3,133)
    h=g*.06+n*.012+blur(vein,1)*.05; a=mix(rgb('f1ebdf'),rgb('d9d3cb'),sm(-.3,.5,g)); a=mix(a,rgb('c3c4c6'),sm(.04,.0,np.abs(fbm(3,5,136)))*.4); a=mix(a,rgb('e0a94a'),vein); save(i,a,h,np.where(vein>.5,.25,.42+.1*g),30,mask=vein)
if __name__=='__main__':
    fs=dict(ashlar=ashlar,dressed=dressed,rock=rock,paving=paving,bronze=bronze,friezeb=lambda:frieze(5,True),hush=hush,ground=ground,friezes=lambda:frieze(8,False),wood=wood,hide=hide,echo=echo)
    for k in (sys.argv[1:] or fs): fs[k]()
    ims=[Image.open(f'assets/tex_a_{i}.png').resize((400,400)) for i in range(12) if os.path.exists(f'assets/tex_a_{i}.png')]; W=Image.new('RGB',(1600,1200)); [W.paste(m,((i%4)*400,(i//4)*400)) for i,m in enumerate(ims)]; W.save('out/tex.jpg')
