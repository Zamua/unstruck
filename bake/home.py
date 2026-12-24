# out/home (from dev/solo/home.mjs) -> public/end/<name>.webp: the picture above, and below it, at half the size, how far along the stroke's way every point lies
import glob, os; from PIL import Image
os.makedirs('public/end', exist_ok=True)
for f in sorted(glob.glob('out/home/*-way.png')):
    n = os.path.basename(f)[:-8]; a = Image.open(f'out/home/{n}.jpg').convert('RGB'); w = Image.open(f).convert('L'); W, H = 1280, 720
    o = Image.new('RGB', (W, H * 3 // 2), (60, 60, 60)); o.paste(a.resize((W, H), Image.LANCZOS), (0, 0)); o.paste(w.resize((W // 2, H // 2), Image.BOX).convert('RGB'), (0, H)); o.save(f'public/end/{n}.webp', quality=84, method=6); print(n, os.path.getsize(f'public/end/{n}.webp') // 1024, 'KB')
