# writes the docks printed by "node dev/arm.mjs place" (stdin) into bake/world/z*.js ; then run node bake/bake.mjs --ents
import re,glob,sys
P={}
for l in sys.stdin:
    m=re.match(r"(d\d[ab]) p: (\[[^\]]+\]), y: (\S+) world",l); P[m[1]]=(m[2],m[3])
for f in glob.glob('bake/world/z*.js'):
    s=open(f).read(); n=re.sub(r"\{ t: 'dock', id: '(d\d[ab])', p: \[[^\]]+\](, y: [-.\d]+)? \}",lambda m:"{ t: 'dock', id: '%s', p: %s, y: %s }"%(m[1],*P[m[1]]),s)
    if n!=s: open(f,'w').write(n); print(f)
