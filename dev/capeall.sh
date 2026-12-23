# the whole cape measure, in parallel; HIST and -v pass through
for t in "0 out" "1.1" "1.2 plunge" "1.3" "2.2 hand" "3.2 chasm" "5.2"; do echo "$t"; done | xargs -d '\n' -P 4 -I{} sh -c 'node dev/cape.mjs '"$*"' "{}" > "/tmp/f/cc_{}"'
python3 - <<'P'
import glob,re
A={};H={}
for i,f in enumerate(sorted(glob.glob('/tmp/f/cc_*'))):
    for l in open(f):
        m=re.match(r'(\S.*?)\s+(\d+) seam\s+([\d.]+) cm\s+bad\s+(\d+)%\s+worst\s+(\d+) (.{28})(.*)',l)
        if m:
            k,n,s,b,w,t,p=m.groups(); n=int(n)
            if k in('rope','idle','turns','hang') and i: continue
            a=A.setdefault(k,[0,0,0,0,'',{}]); a[0]+=n; a[1]+=n*float(s); a[2]+=n*float(b)/100
            if float(w)>a[3]: a[3]=float(w); a[4]=t.strip()
            for q in p.strip().split(', '):
                if ' ' in q: x,y=q.rsplit(' ',1); a[5][x]=a[5].get(x,0)+n*float(y)
        elif '|' in l:
            for q in l.strip().split(' | '):
                x,y=q.rsplit(' ',1); H[x]=H.get(x,0)+float(y)
if H: print(' | '.join(f'{k} {v:.0f}' for k,v in sorted(H.items(),key=lambda q:-q[1])[:26]))
T=N=0
for k,a in A.items():
    T+=a[1];N+=a[0]; print(f"{k:10}{a[0]:5} seam {a[1]/a[0]:6.1f} cm  bad {a[2]/a[0]*100:3.0f}%  worst {a[3]:4.0f} {a[4]:28}", ', '.join(f'{x} {y/a[0]:.1f}' for x,y in sorted(a[5].items(),key=lambda q:-q[1])[:6]))
print(f'all {T/N:.1f} cm')
P
