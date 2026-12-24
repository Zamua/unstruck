# The moon's own layer: 13 snow
# python3 bake/slots/moon.py && python3 bake/pack.py moon   (the drawing tools come from bake/tex.py; each layer is saved as '<place>_<number>')
exec(open('bake/tex.py').read().split("if __name__")[0])
def snow(i='moon_0'):
    g=fbm(4,6,161); drift=fbm(3,4,162,ay=3); d,_,_=worley(6400,163); h=drift*.22+g*.10+fbm(60,3,164)*.02-sm(.25,.05,d[...,0])*.015; a=mix(rgb('dfe6f0'),rgb('f7f8fb'),sm(-.3,.4,g+drift*.6)); save(i,a,h,.72+.12*g,26,mask=sm(.18,.05,d[...,0]))
snow()
