# Echo Canyon: 13 red rock in layers, 14 the smooth stone of the ears (mask: the gold laid into it), 15 dust and gravel
# python3 bake/slots/canyon.py && python3 bake/pack.py canyon
exec(open('bake/tex.py').read().split("if __name__")[0])
def strata(i='canyon_0'):
    r=np.random.default_rng(401); w=fbm(3,5,401)*.020+fbm(9,4,402)*.006; y=(yy+w)%1; n=34; e=np.sort(r.uniform(0,1,n)); e=np.concatenate([[e[-1]-1],e,[e[0]+1]]); k=np.searchsorted(e,y)-1; k=np.clip(k,0,n); lo=e[k]; hi=e[np.clip(k+1,0,n+1)]; t=(y-lo)/np.maximum(hi-lo,1e-4); hard=r.uniform(0,1,n+2); hard[0]=hard[n]; H=hard[k]
    edge=np.minimum(t,1-t)*np.maximum(hi-lo,1e-4); body=sm(.0,.0045,edge+fbm(30,3,403)*.0016); g=fbm(46,5,405,.62); lam=np.sin((y*190+fbm(5,3,406)*2.2)*2*np.pi)*.5+.5
    cr=np.maximum(sm(.020,.0,np.abs(fbm(5,5,407,ay=.35)))*sm(-.05,.3,fbm(4,3,408)),sm(.012,0,np.abs(fbm(9,4,409,ay=.4)))*sm(.1,.4,fbm(5,3,410))*.7); pit=sm(.62,.9,worley(900,411)[0][...,0]*0+fbm(70,3,412)+.55)
    h=H*.55*body+body*.25+g*.12+lam*.05*(.3+H)-cr*.35-pit*.05; pal=[rgb('a4512f'),rgb('b9663c'),rgb('8a3d27'),rgb('c98352'),rgb('d9a678'),rgb('9c4a30')]; ix=r.integers(0,6,n+2); ix[0]=ix[n]; P=np.array(pal)[ix[k]]
    a=P*(1+.16*g[...,None])*(.93+.10*lam[...,None]); a=mix(a,a*.55,cr*.8); a=mix(a,a*.62,(1-body)*.7); a=mix(a,rgb('4a2a22'),sm(.18,.5,fbm(7,5,415,ay=.22))*.42); a=mix(a,rgb('e2b88c'),sm(.2,.55,fbm(5,5,417))*.25); save(i,a,h,.86-.08*H,34,mask=body)
def ear(i='canyon_1'):
    # turned on a wheel the size of a house: fine grooves along u, thin gold lines, wear
    g=fbm(30,5,421,.6); L=np.sin((yy*96)*2*np.pi)*.5+.5; W=fbm(4,5,423); vein=sm(.022,0,np.abs(fbm(4,6,425)))*sm(-.1,.3,fbm(3,3,426)); gold=np.zeros_like(yy)
    for c,wd in ((.125,.010),(.375,.006),(.625,.010),(.875,.006),(.150,.003),(.650,.003)): gold=np.maximum(gold,sm(wd,wd*.6,np.abs(yy-c)))
    gold*=1-.85*sm(.18,.42,fbm(9,5,427)+.12*fbm(60,2,428)); h=.5+L*.016+g*.05-vein*.06+gold*.10+W*.05; a=mix(rgb('a9603f'),rgb('d29a6c'),sm(-.45,.45,W+g*.3)); a=a*(.94+.08*L[...,None]); a=mix(a,rgb('f0cfa2'),vein*.5); a=mix(a,rgb('6a3a2a'),sm(.2,.5,fbm(6,5,429))*.35); a=mix(a,rgb('e8b04e'),gold); save(i,a,h,np.clip(.44+.12*g+.10*sm(0,.5,W)-.18*gold,0,1),12,mask=gold)
def dust(i='canyon_2'):
    d=fbm(3,6,431,ay=3.2); rp=np.sin((yy*26+fbm(4,4,433)*1.5+d*1.4)*2*np.pi)*.5+.5; w=worley(1500,435,x=xx+fbm(12,3,436)*.01,y=yy); e=w[0]; peb=sm(.62,.30,e[...,0])*sm(.05,.35,fbm(6,4,437)); g=fbm(110,3,439,.6)
    h=d*.30+rp*.12*(1-peb)+peb*.40+g*.05; a=mix(rgb('c98a58'),rgb('e0af7d'),sm(-.4,.45,d+rp*.2)); a=mix(a,rgb('a55f3b'),sm(.1,.5,-d)*.6); a=mix(a,rgb('8f4e33'),peb*.75*sm(-.4,.4,fbm(40,2,441))); a=a*(1+.10*g[...,None]); save(i,a,h,.93-.1*peb,20,mask=peb)
strata(); ear(); dust()
