P="$1;$2" timeout 60 node dev/play.mjs dev/s/two.mjs 951x585 > out/two1.log 2>&1 & P="$3;$4" timeout 60 node dev/play.mjs dev/s/two.mjs 951x585 >out/two2.log 2>&1 & wait; python3 - "$@" <<'P'
import sys; from PIL import Image
o=Image.new('RGB',(1902,1170))
for i,n in enumerate(sys.argv[1:]): o.paste(Image.open(f"out/two_{n.split(',')[0]}.jpg"),((i%2)*951,(i//2)*585))
o.save('out/cc.jpg',quality=88)
P
