# packs layers into 3 atlases (4x4 cells) at two sizes, plus a tileable noise texture and the murals layer
import numpy as np, os, sys; from PIL import Image; sys.argv=['x','none']; sys.path.insert(0,'bake')
os.makedirs('public/tex',exist_ok=True)
for s,q in ((1024,86),(512,88)):
    for c in 'abc':
        W=Image.new('RGB',(4*s,4*s if os.path.exists('assets/tex_a_12.png') else 3*s))
        for i in range(16):
            f=f'assets/tex_{c}_{i}.png'
            if os.path.exists(f): W.paste(Image.open(f).resize((s,s),Image.LANCZOS),((i%4)*s,(i//4)*s))
        W.save(f'public/tex/{c}{s}.webp',quality=q if c!='b' else q+4,method=6)
import importlib.util
src=open('bake/tex.py').read().split("if __name__")[0].replace('N=1024','N=512'); g={}; exec(src,g)
fbm,worley,sm=g['fbm'],g['worley'],g['sm']; n=lambda a:(a-a.min())/np.ptp(a)
im=np.stack([n(fbm(4,7,1)),n(fbm(4,6,2,.55)),n(1-worley(64,5)[0][...,0]*.6-worley(256,6)[0][...,0]*.3-worley(1024,7)[0][...,0]*.15),n(fbm(24,5,3))],-1)
Image.fromarray((im*255).astype(np.uint8)).save('public/tex/noise.png'); print(os.listdir('public/tex'),[os.path.getsize('public/tex/'+f)//1024 for f in os.listdir('public/tex')])
