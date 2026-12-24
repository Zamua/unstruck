# python3 bake/pack.py          packs the common layers into 3 atlases (4x4 cells) at two sizes, plus a tileable noise texture and the murals layer
# python3 bake/pack.py <place>  packs a place's own layers into one picture for each size: a column for each layer, colour, relief and height below each other
import numpy as np, os, sys; from PIL import Image
os.makedirs('public/tex',exist_ok=True); P=sys.argv[1] if len(sys.argv)>1 else None
if P:
    L=[i for i in range(3) if os.path.exists(f'assets/tex_a_{P}_{i}.png')]
    for s,q in ((1024,88),(512,90)):
        W=Image.new('RGB',(len(L)*s,3*s))
        for i in L:
            for r,c in enumerate('abc'): W.paste(Image.open(f'assets/tex_{c}_{P}_{i}.png').resize((s,s),Image.LANCZOS),(i*s,r*s))
        W.save(f'public/tex/{P}{s}.webp',quality=q,method=6); print(P,s,os.path.getsize(f'public/tex/{P}{s}.webp')//1024,'KB')
    sys.exit()
for s,q in ((1024,86),(512,88)):
    for c in 'abc':
        W=Image.new('RGB',(4*s,4*s if os.path.exists('assets/tex_a_12.png') else 3*s))
        for i in range(13):
            f=f'assets/tex_{c}_{i}.png'
            if os.path.exists(f): W.paste(Image.open(f).resize((s,s),Image.LANCZOS),((i%4)*s,(i//4)*s))
        W.save(f'public/tex/{c}{s}.webp',quality=q if c!='b' else q+4,method=6)
src=open('bake/tex.py').read().split("if __name__")[0].replace('N=1024','N=512'); g={}; exec(src,g)
fbm,worley,sm=g['fbm'],g['worley'],g['sm']; n=lambda a:(a-a.min())/np.ptp(a)
im=np.stack([n(fbm(4,7,1)),n(fbm(4,6,2,.55)),n(1-worley(64,5)[0][...,0]*.6-worley(256,6)[0][...,0]*.3-worley(1024,7)[0][...,0]*.15),n(fbm(24,5,3))],-1)
Image.fromarray((im*255).astype(np.uint8)).save('public/tex/noise.png'); print(os.listdir('public/tex'),[os.path.getsize('public/tex/'+f)//1024 for f in os.listdir('public/tex')])
