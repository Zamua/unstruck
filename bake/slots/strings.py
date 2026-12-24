# The strings' own layers: 13 varnished spruce, 14 gold leaf
# python3 bake/slots/strings.py && python3 bake/pack.py strings   (the drawing tools come from bake/tex.py; each layer is saved as '<place>_<number>')
exec(open('bake/tex.py').read().split("if __name__")[0])
def spruce(i='strings_0'):
    # the belly of a violin: fine straight rings, wider and narrower, silk across them, and varnish worn thin where hands were
    w=fbm(2,4,171,ay=.05)*.03; f=np.cumsum(1+.6*np.sin(np.arange(N)/N*6.28318*3)+.4*np.sin(np.arange(N)/N*6.28318*7+1)); f=f/f[-1]*44; ring=(np.interp((xx+w)%1,np.arange(N)/N,f))%1; dark=sm(.62,.96,ring)*sm(1.0,.97,ring); silk=fbm(50,3,172,ay=.12); pore=fbm(150,2,173,ay=.02); worn=sm(-.15,.4,fbm(3,5,174)); j=np.abs(((xx*2)%1)-.5); seam=sm(.004,.0,j)
    h=-dark*.02+pore*.018-seam*.10+fbm(4,3,175)*.02; a=mix(rgb('c98a45'),rgb('7d3d17'),dark*.75); a=mix(a,rgb('dcaa66'),worn*.45); a=a*(1+.16*silk+.10*pore)[...,None]; a=mix(a,rgb('2a120a'),seam*.8); save(i,a,h,.34+.18*worn+.06*dark,20)
def gilt(i='strings_1'):
    # leaves of gold laid side by side over red clay: laps where two meet, and the clay looking through where it is rubbed
    n=4; r=np.random.default_rng(176).uniform(0,1,(n,n)); wx=xx+fbm(6,4,177)*.006; wy=yy+fbm(6,4,178)*.006; cx=np.floor(wx*n).astype(int)%n; cy=np.floor(wy*n).astype(int)%n; t=r[cy,cx]; ex=np.minimum((wx*n)%1,1-(wx*n)%1); ey=np.minimum((wy*n)%1,1-(wy*n)%1); lap=sm(.035,.012,np.minimum(ex,ey)); wr=np.abs(fbm(26,4,179)); rub=sm(.12,.42,fbm(9,5,180)+.17*lap-.05); g=fbm(3,5,181)
    h=lap*.03+wr*.035+g*.03-rub*.03; a=mix(rgb('e2a63a'),rgb('f7d074'),t*.7+.3*sm(-.3,.3,g)); a=mix(a,rgb('8e2c16'),rub*.8); save(i,a,h,.24+.10*wr+.30*rub,20,mask=(1-rub*.9))
spruce(); gilt()
