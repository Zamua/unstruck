# The rain's own layers: 13 oiled paper and drum skin, 14 lacquer, 15 bamboo
# python3 bake/slots/rain.py && python3 bake/pack.py rain   (the drawing tools come from bake/tex.py; each layer is saved as '<place>_<number>')
exec(open('bake/tex.py').read().split("if __name__")[0])
def paper(i='rain_0'):
    # long fibres laid across each other, a cloud of oil in it, and creases where it was folded once
    f1=fbm(9,5,301,ay=.10); f2=fbm(70,3,302,ay=.08); f3=fbm(11,4,303,ay=9.); fib=np.abs(fbm(34,3,304,ay=.16)); fib2=np.abs(fbm(12,3,305,ay=7.)); hair=sm(.055,.0,fib)+sm(.05,.0,fib2); oil=fbm(3,5,306); bl=sm(.16,.5,fbm(5,5,307)); cr=np.abs(fbm(3,4,308)); crease=sm(.012,.0,cr)
    h=hair*.018+f2*.008-crease*.03+oil*.01; a=mix(rgb('e6d3a8'),rgb('cda56a'),sm(-.4,.5,oil)); a=mix(a,rgb('f6ead0'),hair*.35); a=mix(a,rgb('9a6a38'),bl*.40); a=mix(a,rgb('8a5c30'),crease*.4); a=a*(1+.10*f1+.06*f3)[...,None]; save(i,a,h,.52+.14*bl-.10*sm(0,.5,oil),16)
def lacquer(i='rain_1'):
    # forty thin coats of red over black: brush marks, small crackle, black looking through at the worn places
    br=fbm(60,3,311,ay=.03); w=fbm(5,5,312); worn=sm(.22,.46,w+.10*br); c=np.abs(fbm(20,4,313)); crk=sm(.018,.0,c)*sm(-.1,.3,fbm(4,4,314)); sp=sm(.42,.6,fbm(60,3,315)); d=fbm(3,4,316)
    h=br*.010-worn*.020-crk*.03; a=mix(rgb('a3200f'),rgb('6d0f0b'),sm(-.4,.4,d)); a=a*(1+.12*br)[...,None]; a=mix(a,rgb('1a0b09'),worn*.85); a=mix(a,rgb('30100a'),crk*.8); a=mix(a,rgb('c9502a'),sp*.10); save(i,a,h,.20+.30*worn+.16*crk+.05*br,16)
def bamboo(i='rain_2'):
    # along the cane from left to right: two lengths of it, the pale ring and the scar at each joint
    x2=(xx*2)%1; j=np.minimum(x2,1-x2); joint=sm(.022,.0,j); pale=sm(.075,.02,j)*(1-joint); st=fbm(90,3,321,ay=60./90); lines=fbm(5,4,322,ay=16.); spots=sm(.30,.52,fbm(14,5,323,ay=2.)); g=fbm(3,4,324)
    h=joint*.10+pale*.025+lines*.014; a=mix(rgb('a9a24e'),rgb('c79a4a'),sm(-.35,.35,g)); a=a*(1+.16*lines)[...,None]; a=mix(a,rgb('d9d2a6'),pale*.6); a=mix(a,rgb('4a3a1c'),joint*.75); a=mix(a,rgb('5d4a24'),spots*.55); save(i,a,h,.30+.18*spots+.12*joint,16)
paper(); lacquer(); bamboo()
