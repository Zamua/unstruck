# The Singing Ice: 13 snow, 14 glacier ice (mask: white cracks), 15 old stone under frost
# python3 bake/slots/ice.py && python3 bake/pack.py ice
exec(open('bake/tex.py').read().split("if __name__")[0])
def snow(i='ice_0'):
    d=fbm(2,6,301,ay=5); w=ridged(3,5,303,ay=9); g=fbm(60,4,305,.65); c=fbm(5,6,307); h=d*.32+w*.16*sm(-.1,.4,c)+g*.022+fbm(150,2,309)*.012
    a=mix(rgb('dfe7ee'),rgb('f6f8fa'),sm(-.35,.4,d+w*.25)); a=mix(a,rgb('b9cbdc'),sm(.1,.55,-d-c*.4)*.55); spark=sm(.80,.93,np.random.default_rng(311).uniform(0,1,(N,N))**.25*sm(-.5,.5,fbm(200,2,313))+.32); save(i,a,h,.72-.1*sm(0,.5,w),13,mask=blur(spark,.6))
def glacier(i='ice_1'):
    # old ice: scalloped faces, blue where it is thick, cracks healed white
    e=worley(110,321,x=xx+fbm(4,5,322)*.05,y=yy+fbm(4,5,323)*.04,sy=1.5)[0]; sc=np.clip(e[...,0],0,1.2); f=e[...,1]-e[...,0]; e2=worley(900,325,x=xx+fbm(9,4,326)*.02,y=yy,sy=1.3)[0]; n=fbm(3,7,327)
    cr=np.maximum(sm(.030,.0,np.abs(fbm(3,6,331)))*sm(-.1,.3,fbm(3,3,333)),sm(.016,.0,np.abs(ridged(4,4,335)-.42))*.7); cr=np.maximum(cr,sm(.022,0,np.abs(fbm(6,5,337)))*sm(.0,.35,fbm(4,3,339))*.6); bub=sm(.16,.05,worley(5000,341)[0][...,0])*sm(.05,.35,fbm(5,4,343))
    h=sc*.42+np.clip(e2[...,0],0,1)*.10+n*.12+fbm(40,3,345)*.014; a=mix(rgb('5fa3bf'),rgb('a9d3e0'),sm(-.4,.45,n+sc*.3)); a=mix(a,rgb('2f7ba0'),sm(.12,.6,-n)*.75); a=mix(a,rgb('e4f1f6'),np.clip(sm(.55,1.05,sc)*.5+cr*.8+bub*.6,0,1)); save(i,a,h,.16+.30*sm(.3,1.1,sc)+.3*cr,24,mask=np.clip(cr+bub*.5,0,1))
def rime(i='ice_2'):
    ed,b,lx,ly=courses(5,.22,.46,351,.005); g,p=stonegrain(353); body=sm(.0008,.010,ed+fbm(14,4,355)*.008); r2=(b*7.13)%1; r3=(b*13.7)%1; h=body*(.5+.2*b+(lx*(r2-.5)+ly*(r3-.5))*.4)+g*.12*body-p*.10*body
    f=fbm(4,7,357)*.75+fbm(18,5,359)*.35+(ly>-.5)*.0-ly*.55*sm(.0,.02,ed); frost=np.clip(sm(-.02,.34,f)+.8*sm(.012,.002,ed)*sm(-.2,.2,fbm(5,4,361)),0,1); fe=np.abs(fbm(26,5,363)); frost=np.clip(frost*(1-.35*sm(.03,.0,fe)),0,1); h=h+frost*.10+frost*fbm(70,3,365)*.05
    a=mix(rgb('8d8f95'),rgb('6b6f7a'),sm(-.4,.5,g)); a=mix(a,rgb('a7a49c'),sm(.6,1,b)*.6); a=a*(1-.2*p[...,None]); a=mix(rgb('3e434d'),a,sm(.1,.8,body)); a=mix(a,rgb('dbe6ee'),frost*.92); save(i,a,h,.80-.12*frost,30,mask=frost)
snow(); glacier(); rime()
