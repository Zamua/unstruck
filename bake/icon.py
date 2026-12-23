# python3 bake/icon.py <column> <row> : grades one frame of out/icons.jpg into the home-screen icons
import sys, numpy as np; from PIL import Image, ImageFilter
c,r=int(sys.argv[1]),int(sys.argv[2]); im=Image.open('out/icons.jpg').convert('RGB').crop((c*1024,r*1024,c*1024+1024,r*1024+1024)); a=np.asarray(im).astype(np.float32)/255
y,x=np.mgrid[0:1024,0:1024]/1024.; d=np.hypot((x-.5)*1.0,(y-.55)*1.05); v=1-np.clip((d-.30)/.55,0,1)**1.3*.72
a=np.clip((a-.05)*1.12,0,1); l=a.mean(2,keepdims=True); a=np.clip(l+(a-l)*1.32,0,1); a=a*a*(3-2*a)*.55+a*.45; a*=v[...,None]; a=a*(1-np.array([.0,.02,-.03])*(1-v[...,None]))
g=np.asarray(Image.fromarray((np.clip(a-.62,0,1)*255/.38).clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(22))).astype(np.float32)/255; a=np.clip(a+g*.35,0,1)
o=Image.fromarray((a*255).astype(np.uint8)); [o.resize((s,s),Image.LANCZOS).save(f'pwa/icon-{s}.png') for s in (512,192,180)]; o.save('out/icon.png')
