from PIL import Image, ImageDraw, ImageFont, ImageFilter
import glob, subprocess
src=Image.open('out/gv_final1.jpg').convert('RGB'); C=lambda c,r: src.crop((c*1200,r*750,c*1200+1200,r*750+750))
f=subprocess.run("fc-list | grep -iE 'liberationsans-bold.ttf|dejavusans-bold.ttf' | head -1 | cut -d: -f1",shell=True,capture_output=True,text=True).stdout.strip(); F=lambda s: ImageFont.truetype(f,s)
RED=(255,64,48)
def make(name,cell,marks,crop=None):
    im=C(*cell); s=2; big=im.resize((2400,1500),Image.LANCZOS); d=ImageDraw.Draw(big)
    for m in marks:
        x0,y0,x1,y1=[v*s for v in m['ring']]; d.ellipse((x0,y0,x1,y1),outline=(255,255,255),width=18); d.ellipse((x0+4,y0+4,x1-4,y1-4),outline=RED,width=10)
    for m in marks:
        tx,ty=[v*s for v in m['at']]; t=m['text']; font=F(68); w,h=d.textbbox((0,0),t,font=font)[2:]; px,py=34,22; box=(tx,ty,tx+w+2*px,ty+h+2*py); ex,ey=[v*s for v in m['to']]; sx=min(max(ex,box[0]+40),box[2]-40); sy=box[3] if ey>box[3] else box[1]
        d.line((sx,sy,ex,ey),fill=(255,255,255),width=18); d.line((sx,sy,ex,ey),fill=RED,width=10); d.rounded_rectangle(box,24,fill=(20,16,16),outline=RED,width=6); d.text((tx+px,ty+py-6),t,font=font,fill=(255,255,255))
    big.resize((1200,750),Image.LANCZOS).save(f'out/{name}.jpg',quality=90)
make('1-resting-hand',(0,0),[dict(ring=(560,360,860,610),at=(620,60),to=(700,362),text='Palm faces outward'),dict(ring=(610,590,800,742),at=(60,640),to=(612,668),text='Thumb points down')])
make('2-fingers-through-platform',(1,1),[dict(ring=(505,130,880,370),at=(560,440),to=(690,370),text='Fingers go through the floor')])
make('3-chin-in-chest',(0,3),[dict(ring=(330,345,730,505),at=(230,590),to=(530,505),text='Mouth and chin sunk into the collar')])
make('4-wrist',(1,3),[dict(ring=(385,255,725,460),at=(60,620),to=(470,450),text='Arm sits on the palm, not the wrist')])
o=Image.new('RGB',(1600,1000)); [o.paste(Image.open(p).resize((800,500)),((i%2)*800,(i//2)*500)) for i,p in enumerate(['out/1-resting-hand.jpg','out/2-fingers-through-platform.jpg','out/3-chin-in-chest.jpg','out/4-wrist.jpg'])]; o.save('out/cc.jpg',quality=88)
