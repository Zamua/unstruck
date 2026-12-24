# The organ's own layers: 13 pipe metal, 14 ivory
# python3 bake/slots/organ.py && python3 bake/pack.py organ   (the drawing tools come from bake/tex.py; each layer is saved as '<place>_<number>')
exec(open('bake/tex.py').read().split("if __name__")[0])
def tin(i='organ_0'):
    # organ metal: tin and lead cooled on a casting bench, which leaves pale spots in a darker net, then planed along its length
    wx=xx+fbm(8,4,141)*.012; wy=yy+fbm(8,4,142)*.012; d,id_,_=worley(1296,143,x=wx,y=wy); e=d[...,1]-d[...,0]; r=np.random.default_rng(144).uniform(0,1,2000)[id_[...,0]]; spot=blur(sm(.0,.5,e),2.2); pl=fbm(90,3,145,ay=.03); g=fbm(3,6,146); st=fbm(10,4,147,ay=.08); stain=sm(.05,.5,g*.7+st*.6)
    h=spot*.012+pl*.020+g*.02+blur(r*.05,2); a=mix(rgb('a3a4ac'),rgb('cbcbce'),spot*(.55+.45*r)); a=a*(1+.10*pl)[...,None]; a=mix(a,rgb('8a7f86'),stain*.45); save(i,a,h,.27+.10*(1-spot)+.24*stain+.05*pl,22,mask=np.ones((N,N))*(1-.25*stain))
def ivory(i='organ_1'):
    # lines of growth run along the key, crossed by a very fine net; amber in the pores
    w=fbm(3,5,151)*.05; ln=np.sin((xx*26+w*22+fbm(6,4,152,ay=.2)*1.6)*6.28318); fine=fbm(120,3,153,ay=.04); g=fbm(3,6,154); cr=sm(.012,.0,np.abs(fbm(5,6,155,ay=.25)))*sm(.05,.4,fbm(3,3,156)); age=sm(-.05,.45,g)
    h=ln*.012+fine*.02+g*.03-cr*.05; a=mix(rgb('f0e6cf'),rgb('dfcfae'),sm(-1,1,ln)*.35+age*.55); a=mix(a,rgb('8c6c42'),cr*.75); a=a*(1+.06*fine)[...,None]; save(i,a,h,.30+.12*age+.2*cr,18)
tin(); ivory()
