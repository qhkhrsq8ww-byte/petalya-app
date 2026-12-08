"""
Petalya · sunflower lifecycle artwork (Poised) — background removal and anchoring.

Sources: art/sunflower/source/raw-0N.png (generated on flat white, 960×1280).
Output:  public/assets/sunflower-0N-<stage>.webp (transparent, 960×1280).
Stage 06 (Blooming) is the approved original `sunflower-cutout.webp` and is never processed here.

    python3 art/sunflower/cutout.py
"""
from PIL import Image, ImageChops, ImageDraw, ImageMath, ImageStat
import os

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'source')
OUT = os.path.join(HERE, '..', '..', 'public', 'assets')
W, H = 960, 1280
ANCHOR = 0.47  # stem base on the bottom edge, matching the Blooming original
NAMES = {1: 'germination', 2: 'emergence', 3: 'leaves', 4: 'stem', 5: 'bud', 7: 'seed', 8: 'maturation'}


def process(n, name):
    rgb = Image.open(os.path.join(SRC, f'raw-0{n}.png')).convert('RGB')
    r, g, b = ImageChops.invert(rgb).split()
    araw = ImageChops.lighter(ImageChops.lighter(r, g), b)  # distance from white
    A = araw.point(lambda v: max(0, min(255, int((v - 6) * 255 / 22))))

    # Enclosed regions that aren't fully opaque: tinted ones are pale highlights on the
    # plant (make them solid, or the wall shows through as a grey spot); near-white ones
    # are real background seen through the plant, e.g. inside an arching neck (keep clear).
    mask = A.point(lambda v: 255 if v >= 250 else 0)
    for corner in [(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1)]:
        if mask.getpixel(corner) == 0:
            ImageDraw.floodfill(mask, corner, 128)
    work = mask.point(lambda v: 255 if v == 0 else 0)
    fill = Image.new('L', (W, H), 0)
    px = work.load()
    while True:
        bb = work.point(lambda v: 255 if v == 255 else 0).getbbox()
        if not bb:
            break
        y = bb[1]
        x = next(xx for xx in range(bb[0], bb[2]) if px[xx, y] == 255)
        ImageDraw.floodfill(work, (x, y), 100)
        comp = work.point(lambda v: 255 if v == 100 else 0)
        area = work.histogram()[100]
        tint = ImageStat.Stat(araw, comp).mean[0]
        if tint > 12:
            fill = ImageChops.lighter(fill, comp)
        work = work.point(lambda v: 50 if v == 100 else v)
        px = work.load()
    A = ImageChops.lighter(A, fill)

    # un-premultiply colour against white where alpha is partial
    chans = []
    opaque = A.point(lambda v: 255 if v >= 250 else 0)
    for c in rgb.split():
        f = ImageMath.lambda_eval(
            lambda e: e['convert'](255 - e['min']((255 - e['float'](e['c'])) * 255 / e['max'](e['float'](e['a']), 1), 255), 'L'),
            c=c, a=A)
        chans.append(Image.composite(c, f, opaque))
    img = Image.merge('RGBA', (*chans, A))

    # anchor the stem base (or, for the seed, the subject centre) without ever cropping
    if n == 1:
        bb = A.point(lambda v: 255 if v > 128 else 0).getbbox()
        cx = (bb[0] + bb[2]) / 2
    else:
        row = [x for x in range(W) if A.getpixel((x, H - 1)) > 128]
        cx = sum(row) / len(row)
    lb = A.point(lambda v: 255 if v > 8 else 0).getbbox()
    shift = max(min(round(ANCHOR * W - cx), W - lb[2] - 14), -lb[0] + 14)
    canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    canvas.paste(img, (shift, 0), img)
    canvas.save(os.path.join(OUT, f'sunflower-0{n}-{name}.webp'), 'WEBP', quality=90, method=6)
    print(f'0{n} {name}: shift {shift}px, base {(cx + shift) / W:.3f}')


if __name__ == '__main__':
    for n, name in NAMES.items():
        process(n, name)
