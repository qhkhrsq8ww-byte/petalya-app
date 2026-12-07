"""
Petalya · sunflower round 2 — continuity corrections as derived candidate files.

    python3 art/sunflower/round-2/build_round2.py

Rules enforced here:
  * Every protected original is read-only. Hashes are verified before and after.
  * Every edit is local and made from pixels that already exist in the series
    (the plant's own shoot tip, the frozen 06 side bud, the 07 side head, the
    08 petiole). Nothing is generated, restyled or redrawn.
  * 06 keeps the exact RGB of f8f28.png; only a new alpha channel is built.
  * Output goes to art/sunflower/round-2/ only. App assets are not touched.
"""

import hashlib
import json
import math
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageStat

ROOT = Path(__file__).resolve().parents[3]
ASSETS = ROOT / "public" / "assets"
R2 = Path(__file__).resolve().parent
MANIFEST = ROOT / "art" / "sunflower" / "review" / "original-assets.sha256"
W, H = 960, 1280
CANVAS = (1200, 1500)  # 400 × 500 pt @3×
ART_AT = (120, 220)  # 1:1 placement; adult plants get ≈15–18 % headroom
ACCEPT_BG = (0xED, 0xEB, 0xE3, 255)
BACKGROUNDS = {"dark": (30, 34, 30, 255), "light": (255, 255, 255, 255), "warm-white": (243, 238, 226, 255)}
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

STAGE_FILES = {
    1: "sunflower-01-germination.webp",
    2: "sunflower-02-emergence.webp",
    3: "sunflower-03-leaves.webp",
    4: "sunflower-04-stem.webp",
    5: "sunflower-05-bud.webp",
    6: "sunflower-cutout.webp",
    7: "sunflower-07-seed.webp",
    8: "sunflower-08-maturation.webp",
}
NAMES = {1: "germination", 2: "emergence", 3: "leaves", 4: "stem", 5: "bud", 6: "blooming", 7: "seed", 8: "maturation"}


# ---------------------------------------------------------------- integrity

def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def verify_originals():
    results = []
    for line in MANIFEST.read_text().splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        digest, rel = line.split(None, 1)
        results.append((rel, digest == sha(ROOT / rel)))
    bad = [rel for rel, ok in results if not ok]
    if bad:
        raise SystemExit(f"STOP: protected original changed: {bad}")
    return results


# ---------------------------------------------------------------- helpers

def load(n):
    return Image.open(ASSETS / STAGE_FILES[n]).convert("RGBA")


def font(size, bold=False):
    return ImageFont.truetype(FONT_B if bold else FONT, size)


def polygon_mask(points, size=(W, H)):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).polygon(points, fill=255)
    return m


def band_mask(points, half, size=(W, H)):
    """Mask following a traced branch centreline (list of points)."""
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).line(points, fill=255, width=int(half * 2), joint="curve")
    for x, y in (points[0], points[-1]):
        ImageDraw.Draw(m).ellipse((x - half, y - half, x + half, y + half), fill=255)
    return m


def tail(points, length):
    """Last `length` px of a polyline (points ordered base → tip)."""
    out = [points[-1]]
    left = length
    for a, b in zip(reversed(points[:-1]), reversed(points[1:])):
        d = math.dist(a, b)
        if d >= left:
            t = left / d
            out.append((b[0] + (a[0] - b[0]) * t, b[1] + (a[1] - b[1]) * t))
            break
        out.append(a)
        left -= d
    return list(reversed(out))


# Branch centrelines traced from the alpha channel (base at the stem → tip at the bud/head).
BRANCH06 = [(428, 590), (414, 556), (405, 532), (392, 508), (385, 480), (385, 455), (372, 440), (350, 428)]
BRANCH07 = [(440, 480), (428, 448), (418, 424), (406, 400), (389, 376), (382, 352), (373, 334), (363, 316), (352, 298), (340, 280), (328, 268), (314, 256)]


def masked(img, mask):
    out = img.copy()
    out.putalpha(ImageChops.multiply(img.getchannel("A"), mask))
    return out


def theta(v):
    return math.degrees(math.atan2(-v[1], v[0]))


def place(src, src_pt, dst_pt, angle, scale, size=(W, H)):
    """Rotate (visual CCW degrees) and scale `src` about src_pt, landing it on dst_pt."""
    a = math.radians(angle)
    c, s = math.cos(a) / scale, math.sin(a) / scale
    X0, Y0 = dst_pt
    coeffs = (c, -s, src_pt[0] - c * X0 + s * Y0, s, c, src_pt[1] - s * X0 - c * Y0)
    pre = src.convert("RGBa")  # premultiplied, so resampling never drags in dark fringes
    return pre.transform(size, Image.AFFINE, coeffs, resample=Image.BICUBIC).convert("RGBA")


def stats(img, mask):
    st = ImageStat.Stat(img.convert("RGB"), mask)
    return st.mean, [max(v, 1.0) for v in st.stddev]


def transfer(layer, src, dst, strength):
    """Mean/std colour transfer, so transplanted pixels sit in the receiving painting's palette."""
    (ms, ss), (md, sd) = src, dst
    chans = []
    for i, ch in enumerate(layer.split()[:3]):
        k = sd[i] / ss[i]
        lut = [max(0, min(255, round(v * (1 - strength) + ((v - ms[i]) * k + md[i]) * strength))) for v in range(256)]
        chans.append(ch.point(lut))
    return Image.merge("RGBA", (*chans, layer.getchannel("A")))


def under(base, layer):
    """Composite `layer` behind `base` (it emerges from behind stems and leaves)."""
    out = layer.copy()
    out.alpha_composite(base)
    return out


def alpha_mask(img, t=0):
    return img.getchannel("A").point(lambda v: 255 if v > t else 0)


def remove_orphans(img, seed, keep_area=1500):
    """Drop small pieces no longer connected to the plant (left behind by a local move)."""
    bin_ = alpha_mask(img)
    ImageDraw.floodfill(bin_, seed, 128)
    rest = bin_.point(lambda v: 255 if v == 255 else 0)
    removed = []
    drop = Image.new("L", img.size, 0)
    work = rest.copy()
    while True:
        bb = work.getbbox()
        if not bb:
            break
        px = work.load()
        y = bb[1]
        x = next(xx for xx in range(bb[0], bb[2]) if px[xx, y] == 255)
        ImageDraw.floodfill(work, (x, y), 100)
        comp = work.point(lambda v: 255 if v == 100 else 0)
        area = work.histogram()[100]
        if area < keep_area:
            drop = ImageChops.lighter(drop, comp)
            removed.append({"area": area, "bbox": comp.getbbox()})
        work = work.point(lambda v: 0 if v == 100 else v)
    out = img.copy()
    out.putalpha(ImageChops.subtract(img.getchannel("A"), drop))
    return out, removed


def despeckle(layer, min_area=80):
    """Remove tiny fragments a transplant mask may have caught."""
    bin_ = alpha_mask(layer, 16)
    drop = Image.new("L", layer.size, 0)
    work = bin_.copy()
    while True:
        bb = work.getbbox()
        if not bb:
            break
        px = work.load()
        y = bb[1]
        x = next(xx for xx in range(bb[0], bb[2]) if px[xx, y] == 255)
        ImageDraw.floodfill(work, (x, y), 100)
        comp = work.point(lambda v: 255 if v == 100 else 0)
        if work.histogram()[100] < min_area:
            drop = ImageChops.lighter(drop, comp.filter(ImageFilter.MaxFilter(3)))
        work = work.point(lambda v: 0 if v == 100 else v)
    out = layer.copy()
    out.putalpha(ImageChops.subtract(layer.getchannel("A"), drop))
    return out


def on(bg, img):
    base = Image.new("RGBA", img.size, bg)
    base.alpha_composite(img)
    return base


def canvas(img):
    out = Image.new("RGBA", CANVAS, (0, 0, 0, 0))
    out.alpha_composite(img, ART_AT)
    return out


def save(img, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, optimize=True)
    return path


# ---------------------------------------------------------------- 06 alpha

PAPER = (244.6, 237.7, 222.0)  # measured median of the f8f28 paper, std ≈ 2.5


def stage06():
    rgb = Image.open(ASSETS / "f8f28.png").convert("RGB")
    paper = Image.new("RGB", rgb.size, tuple(round(v) for v in PAPER))
    r, g, b = ImageChops.difference(rgb, paper).split()
    d = ImageChops.lighter(ImageChops.lighter(r, g), b)  # distance from paper
    lo, hi = 13, 34  # paper texture stays below lo (≈5σ); ink is fully opaque above hi
    A = d.point(lambda v: max(0, min(255, round((v - lo) * 255 / (hi - lo)))))

    # Enclosed pale highlights become solid; enclosed true paper gaps stay clear.
    solid = A.point(lambda v: 255 if v >= 250 else 0)
    for corner in [(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1)]:
        if solid.getpixel(corner) == 0:
            ImageDraw.floodfill(solid, corner, 128)
    work = solid.point(lambda v: 255 if v == 0 else 0)
    fill = Image.new("L", (W, H), 0)
    filled = kept = 0
    while True:
        bb = work.getbbox()
        if not bb:
            break
        px = work.load()
        y = bb[1]
        x = next(xx for xx in range(bb[0], bb[2]) if px[xx, y] == 255)
        ImageDraw.floodfill(work, (x, y), 100)
        comp = work.point(lambda v: 255 if v == 100 else 0)
        if ImageStat.Stat(d, comp).mean[0] > 16:
            fill = ImageChops.lighter(fill, comp)
            filled += 1
        else:
            kept += 1
        work = work.point(lambda v: 0 if v == 100 else v)
    A = ImageChops.lighter(A, fill)

    cand = Image.merge("RGBA", (*rgb.split(), A))
    cand, removed = remove_orphans(cand, (452, H - 1), keep_area=400)

    # RGB must be byte-identical to the frozen master.
    rgb_identical = cand.convert("RGB").tobytes() == rgb.tobytes() and list(cand.split()[:3]) and all(
        ImageChops.difference(c1, c2).getbbox() is None for c1, c2 in zip(cand.split()[:3], rgb.split())
    )
    old = load(6).getchannel("A")

    def alpha_report(a):
        h = a.histogram()
        return {
            "partial": sum(h[1:250]),
            "alpha_1_8": sum(h[1:9]),
            "opaque": sum(h[250:]),
            "bbox_alpha_gt0": a.point(lambda v: 255 if v else 0).getbbox(),
        }

    report = {
        "rgb_identical_to_f8f28": bool(rgb_identical),
        "paper_rgb": PAPER,
        "ramp": [lo, hi],
        "enclosed_highlights_filled": filled,
        "enclosed_paper_gaps_kept": kept,
        "orphan_specks_removed": len(removed),
        "orphan_pixels_removed": sum(r["area"] for r in removed),
        "before_display_cutout": alpha_report(old),
        "after_candidate": alpha_report(cand.getchannel("A")),
    }
    return cand, report


# ---------------------------------------------------------------- 02 edge

def stage02():
    img = load(2)
    rgb = img.convert("RGB")
    a = img.getchannel("A")
    clear = a.point(lambda v: 255 if v < 128 else 0)
    near_clear = clear.filter(ImageFilter.MaxFilter(3))
    core = a.filter(ImageFilter.MinFilter(7)).point(lambda v: 255 if v >= 250 else 0)
    core_blur = core.filter(ImageFilter.BoxBlur(4))
    prem = [ImageChops.multiply(c, core).filter(ImageFilter.BoxBlur(4)) for c in rgb.split()]
    soft = [ImageChops.multiply(c, a).filter(ImageFilter.BoxBlur(2)) for c in rgb.split()]
    soft_a = a.filter(ImageFilter.BoxBlur(2))
    a2 = a.filter(ImageFilter.GaussianBlur(0.7))

    px, ap, nc = img.load(), a.load(), near_clear.load()
    cb, pr = core_blur.load(), [p.load() for p in prem]
    sf, sa, a2p = [p.load() for p in soft], soft_a.load(), a2.load()
    out = img.copy()
    op = out.load()
    pulled = softened = 0
    bb = a.getbbox()
    for y in range(max(bb[1] - 2, 0), min(bb[3] + 2, H)):
        for x in range(max(bb[0] - 2, 0), min(bb[2] + 2, W)):
            if not nc[x, y]:
                continue
            r, g, b, al = px[x, y]
            if al >= 128 and cb[x, y] > 0:  # outermost painted pixel: pull a light matte toward the interior colour
                core_c = [pr[i][x, y] * 255 / cb[x, y] for i in range(3)]
                if (r + g + b) / 3 > sum(core_c) / 3 + 8:
                    r, g, b = (round(v * 0.4 + c * 0.6) for v, c in zip((r, g, b), core_c))
                    pulled += 1
            elif al < 128 and sa[x, y] > 0:  # newly anti-aliased halo pixel takes the neighbouring paint colour
                r, g, b = (round(sf[i][x, y] * 255 / sa[x, y]) for i in range(3))
            new_a = a2p[x, y]
            if new_a != al:
                softened += 1
            op[x, y] = (min(r, 255), min(g, 255), min(b, 255), new_a)
    return out, {"edge_pixels_colour_pulled": pulled, "edge_pixels_alpha_smoothed": softened, "interior_untouched": True}


# ---------------------------------------------------------------- 04 axillary bud

def stage04():
    img = load(4)
    apex = masked(img, polygon_mask([(431, 106), (446, 108), (454, 140), (451, 172), (429, 172), (425, 140)]))
    # A tiny leafy axillary bud in the upper-left axil (second left node from the
    # top) — the node that becomes the side-branch axil in 05 and 06.
    # Sits in front, in the angle above the petiole where it meets the stem (≈433, 408).
    bud = place(apex, (440, 171), (432, 409), 30, 0.36)
    out = img.copy()
    out.alpha_composite(bud)
    return out, {
        "source": "04's own shoot apex, scaled 0.36",
        "axil": [432, 409],
        "visible_size_px": bud.getchannel("A").point(lambda v: 255 if v > 128 else 0).getbbox(),
    }, bud


# ---------------------------------------------------------------- 05 side branch + bud

def stage05(m06):
    img = load(5)
    S6, T6 = BRANCH06[0], BRANCH06[-1]  # 06 branch: stem axil → bud base
    branch06 = masked(m06, band_mask(BRANCH06, 8))
    bud06 = masked(m06, polygon_mask([(224, 300), (368, 300), (372, 436), (346, 452), (300, 452), (224, 446)]))

    # 05: upper side of the upper-left axil → bud base. The branch passes behind the
    # subtending leaf and re-emerges above its blade, so it never doubles the petiole.
    B5, T5 = (452, 396), (300, 192)
    ang = theta((T5[0] - B5[0], T5[1] - B5[1])) - theta((T6[0] - S6[0], T6[1] - S6[1]))
    length = math.dist(B5, T5) / math.dist(S6, T6)
    branch = place(branch06, S6, B5, ang, length)
    bud = place(bud06, T6, (T5[0] + 2, T5[1] + 2), ang * 0.4, 0.86)

    m_branch, m_bud = alpha_mask(branch06, 128), alpha_mask(bud06, 128)
    stem05 = polygon_mask([(452, 500), (482, 500), (484, 900), (450, 900)])
    bracts05 = polygon_mask([(470, 30), (760, 30), (760, 300), (470, 300)])
    bm = ImageChops.multiply(img.getchannel("A").point(lambda v: 255 if v > 250 else 0), stem05)
    hm = ImageChops.multiply(img.getchannel("A").point(lambda v: 255 if v > 250 else 0), bracts05)
    branch = transfer(branch, stats(m06, m_branch), stats(img, bm), 0.8)
    bud = transfer(bud, stats(m06, m_bud), stats(img, hm), 0.7)
    lateral = branch.copy()
    lateral.alpha_composite(bud)
    lateral = despeckle(lateral)
    out = under(img, lateral)
    return out, {
        "source": "frozen 06 side branch and side bud (pixels from f8f28 via its rebuilt alpha)",
        "branch_origin_axil": B5,
        "bud_base": T5,
        "branch_scale": round(length, 3),
        "bud_scale": 0.86,
        "rotation_deg": round(ang, 1),
    }, lateral


# ---------------------------------------------------------------- 07 head proportion

def stage07():
    img = load(7)
    head_poly = [(438, 18), (948, 18), (948, 578), (576, 578), (571, 432), (549, 392), (539, 330), (521, 298), (490, 291), (438, 300)]
    hm = polygon_mask(head_poly)
    head = masked(img, hm)
    rest = masked(img, ImageChops.invert(hm))
    # Pivot just below the neck junction: the shrunk head still closes over the neck top,
    # and its own lower petals still cover the end of the small stalk right of the neck.
    P = (545, 345)
    k = 0.72  # disc ≈285 px → ≈205 px (06: ≈170 px visible under the rays)
    small = place(head, P, P, 0, k)
    out = rest.copy()
    out.alpha_composite(small)
    out, removed = remove_orphans(out, (452, H - 1))
    return out, {"pivot_neck_junction": P, "head_scale": k, "orphans_removed": removed}, small


# ---------------------------------------------------------------- 08 maturation

def stage08():
    img = load(8)
    s07 = load(7)
    # 07 side branch and its seed-forming side head.
    S7, T7 = BRANCH07[0], BRANCH07[-1]
    hd07 = masked(s07, polygon_mask([(150, 125), (336, 125), (338, 290), (250, 326), (205, 331), (150, 356)]))

    # The branch leaves the upper-left axil and runs along the open gap between the two
    # upper-left leaves (measured: x 400 → 240, centre y 250 → 324), fully visible.
    S8, T8 = (415, 252), (245, 323)
    scale_b = 1.5  # thicker than the 07 branch: it has lignified with age
    piece = tail(BRANCH07, math.dist(S8, T8) / scale_b)  # matching length of the 07 branch, head end
    S7s = piece[0]
    br07 = masked(s07, band_mask(piece, 9))
    ang = theta((T8[0] - S8[0], T8[1] - S8[1])) - theta((T7[0] - S7s[0], T7[1] - S7s[1]))
    branch = place(br07, S7s, S8, ang, scale_b)
    # The heavy seed head hangs from the branch tip, face turned down-left.
    head = place(hd07, T7, T8, 62, 1.12)

    stem08 = polygon_mask([(418, 600), (462, 600), (462, 1000), (418, 1000)])
    bract08 = polygon_mask([(560, 60), (930, 60), (930, 190), (560, 190)])
    solid8 = img.getchannel("A").point(lambda v: 255 if v > 250 else 0)
    branch = transfer(branch, stats(s07, alpha_mask(br07, 128)), stats(img, ImageChops.multiply(solid8, stem08)), 0.95)
    head = transfer(head, stats(s07, alpha_mask(hd07, 128)), stats(img, ImageChops.multiply(solid8, bract08)), 0.92)
    branch = despeckle(branch)
    head = despeckle(head)
    lateral = branch.copy()
    lateral.alpha_composite(head)

    out = under(img, branch)
    out.alpha_composite(head)  # the hanging head sits in front of the mid-left leaf

    # Bring the plant to the 07 stem thickness: 66 px → ≈51 px, disc ≈285 → ≈222 px.
    s = 0.78
    base = (437, H - 1)
    target = (451, H - 1)  # same stem-base anchor as 06 (x = 0.47)
    out = place(out, base, target, 0, s)
    lateral_scaled = place(lateral, base, target, 0, s)
    return out, {
        "lateral_source": "07 side branch + side head, colour matched to 08",
        "branch_exit_gap": T8,
        "petiole_stubs": "not added — transplanted stubs read as artificial; 7 of 9 leaves remain and the painted node bumps on the bare lower stem read as leaf scars",
        "plant_scale": s,
        "neck_arch": "unchanged — see stop note",
    }, lateral_scaled


# ---------------------------------------------------------------- layers

def partition(img, parts):
    """Split a candidate into disjoint layers that recomposite to it exactly."""
    taken = Image.new("L", img.size, 0)
    layers = {}
    for name, mask in parts:
        m = ImageChops.subtract(mask, taken)
        layers[name] = masked(img, m)
        taken = ImageChops.lighter(taken, m)
    layers["stem_and_lower_leaves"] = masked(img, ImageChops.invert(taken))
    check = Image.new("RGBA", img.size, (0, 0, 0, 0))
    for layer in layers.values():
        check.alpha_composite(layer)
    exact = ImageChops.difference(check, img).getbbox() is None
    return layers, exact


def ellipse_mask(box):
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).ellipse(box, fill=255)
    return m


# ---------------------------------------------------------------- boards

def label(d, xy, text, size=26, fill=(47, 60, 45), bold=False, anchor=None):
    d.text(xy, text, fill=fill, font=font(size, bold), anchor=anchor)


def side_by_side(items, title, path, bg=ACCEPT_BG, cell=(1200, 1500)):
    head = 120
    board = Image.new("RGBA", (cell[0] * len(items), cell[1] + head), bg)
    d = ImageDraw.Draw(board)
    label(d, (40, 30), title, 40, bold=True)
    for i, (cap, img) in enumerate(items):
        board.alpha_composite(img, (i * cell[0], head))
        label(d, (i * cell[0] + 40, head + 30), cap, 30, bold=True)
    return save(board, path)


def zoom_pair(before, after, box, title, path, k=3):
    w, h = box[2] - box[0], box[3] - box[1]
    board = Image.new("RGBA", (w * k * 2 + 60, h * k + 110), ACCEPT_BG)
    d = ImageDraw.Draw(board)
    label(d, (20, 20), title, 30, bold=True)
    for i, (cap, img) in enumerate([("BEFORE", before), ("AFTER", after)]):
        c = on(ACCEPT_BG, img.crop(box)).resize((w * k, h * k), Image.LANCZOS)
        board.alpha_composite(c, (20 + i * (w * k + 20), 90))
        label(d, (30 + i * (w * k + 20), 96), cap, 24, fill=(157, 66, 47), bold=True)
    return save(board, path)


def bg_check(img, title, path, crops=()):
    """Whole plant on three backgrounds, plus 3× pixel zooms (crop boxes in 960×1280 art coordinates)."""
    tw, th = img.width // 2, img.height // 2
    zoom = 384
    width = max(3 * (tw + 20), len(crops) * 3 * (zoom + 8) + len(crops) * 30) + 20
    board = Image.new("RGBA", (width, th + 110 + (zoom + 60 if crops else 0)), (210, 207, 198, 255))
    d = ImageDraw.Draw(board)
    label(d, (20, 20), title, 30, bold=True)
    for i, (name, bg) in enumerate(BACKGROUNDS.items()):
        board.alpha_composite(on(bg, img).resize((tw, th), Image.LANCZOS), (20 + i * (tw + 20), 90))
        label(d, (30 + i * (tw + 20), 96), name.upper(), 22, fill=(157, 66, 47), bold=True)
    for j, box in enumerate(crops):
        box = (box[0] + ART_AT[0], box[1] + ART_AT[1], box[2] + ART_AT[0], box[3] + ART_AT[1])
        for i, (name, bg) in enumerate(BACKGROUNDS.items()):
            c = on(bg, img.crop(box)).resize((zoom, zoom), Image.NEAREST)
            board.alpha_composite(c, (20 + j * (3 * (zoom + 8) + 30) + i * (zoom + 8), th + 130))
    return save(board, path)


def trace_sequence(frames, marks, title, path, notes):
    cw, ch = 1200, 1500
    board = Image.new("RGBA", (cw * len(frames), ch + 360), ACCEPT_BG)
    d = ImageDraw.Draw(board)
    label(d, (40, 30), title, 40, bold=True)
    for i, (cap, img) in enumerate(frames):
        board.alpha_composite(img, (i * cw, 120))
        label(d, (i * cw + 40, 150), cap, 30, bold=True)
        for (x, y, r, color, text) in marks[i]:
            X, Y = i * cw + ART_AT[0] + x, 120 + ART_AT[1] + y
            d.ellipse((X - r, Y - r, X + r, Y + r), outline=color, width=5)
            label(d, (X + r + 8, Y - 14), text, 22, fill=color, bold=True)
    for j, line in enumerate(notes):
        label(d, (40, ch + 150 + j * 44), line, 26)
    return save(board, path)


# ---------------------------------------------------------------- main

def main():
    before_check = verify_originals()
    originals = {n: load(n) for n in STAGE_FILES}
    report = {"originals_verified_before": all(ok for _, ok in before_check)}

    m06, r06 = stage06()
    if not r06["rgb_identical_to_f8f28"]:
        raise SystemExit("STOP: 06 RGB differs from f8f28")
    c02, r02 = stage02()
    c04, r04, bud04 = stage04()
    c05, r05, lat05 = stage05(m06)
    c07, r07, head07 = stage07()
    c08, r08, lat08 = stage08()
    report.update({"06": r06, "02": r02, "04": r04, "05": r05, "07": r07, "08": r08})

    cand = {1: originals[1], 2: c02, 3: originals[3], 4: c04, 5: c05, 6: m06, 7: c07, 8: c08}
    dirs = {2: "stage-02-edge", 4: "stage-04", 5: "stage-05", 6: "stage-06-alpha", 7: "stage-07", 8: "stage-08"}

    # Per-stage before / after / candidate, 960×1280 working canvas.
    for n, folder in dirs.items():
        base = R2 / folder
        save(originals[n], base / f"before-{n:02d}-{NAMES[n]}.png")
        save(cand[n], base / f"candidate-{n:02d}-{NAMES[n]}.png")
    save(Image.open(ASSETS / "f8f28.png").convert("RGB"), R2 / "stage-06-alpha" / "master-06-f8f28-rgb.png")

    # Final 400×500 pt @3× transparent canvases.
    finals = {n: canvas(cand[n]) for n in cand}
    for n, img in finals.items():
        save(img, R2 / "final" / f"sunflower-{n:02d}-{NAMES[n]}.png")

    # Layers for later animation (disjoint, recomposite exactly).
    lat06 = ImageChops.lighter(
        polygon_mask([(224, 300), (368, 300), (372, 436), (346, 452), (300, 452), (224, 446)]),
        band_mask(BRANCH06, 10),
    )
    lat07 = ImageChops.lighter(
        polygon_mask([(150, 125), (336, 125), (338, 290), (250, 326), (205, 331), (150, 356)]),
        band_mask(BRANCH07, 11),
    )
    specs = {
        5: [("lateral_branch_bud", alpha_mask(lat05, 8)), ("stem_upper_and_head", polygon_mask([(430, 0), (790, 0), (790, 330), (470, 330), (430, 230)]))],
        6: [("lateral_branch_bud", lat06), ("stem_upper_and_head", polygon_mask([(330, 20), (760, 20), (760, 470), (430, 470), (330, 330)]))],
        7: [
            ("lateral_branch_bud", lat07),
            ("disk_florets_maturation", ellipse_mask((568, 152, 773, 357))),
            ("stem_upper_and_head", alpha_mask(head07, 8)),
        ],
        8: [
            ("lateral_branch_bud", alpha_mask(lat08, 8)),
            ("disk_florets_maturation", polygon_mask([(625, 245), (812, 220), (845, 300), (775, 395), (640, 395), (600, 330)])),
            ("stem_upper_and_head", polygon_mask([(470, 20), (960, 20), (960, 470), (560, 470), (470, 300)])),
        ],
    }
    layer_report = {}
    for n, parts in specs.items():
        layers, exact = partition(cand[n], parts)
        folder = R2 / dirs[n] / "layers"
        for name, layer in layers.items():
            save(canvas(layer), folder / f"{n:02d}-{name}.png")
        layer_report[f"{n:02d}"] = {"layers": list(layers), "recomposites_exactly": exact}
    report["layers"] = layer_report

    comp = R2 / "comparisons"
    # Before/after, whole plant and key-structure zooms.
    zooms = {
        2: [(240, 700, 560, 880), "02 edge · cotyledon rim and plumule"],
        4: [(370, 300, 490, 440), "04 · axillary bud in the upper-left axil"],
        5: [(150, 120, 500, 460), "05 · side branch and small side bud"],
        6: [(150, 260, 520, 640), "06 · alpha only (RGB identical)"],
        7: [(400, 0, 960, 600), "07 · head brought back to the 06 proportion"],
        8: [(0, 120, 520, 620), "08 · restored mature side head"],
    }
    for n, (box, title) in zooms.items():
        side_by_side(
            [(f"{n:02d} BEFORE", canvas(originals[n])), (f"{n:02d} AFTER · candidate", finals[n])],
            f"STAGE {n:02d} · BEFORE / AFTER",
            comp / f"before-after-{n:02d}.png",
        )
        zoom_pair(originals[n], cand[n], box, title, comp / f"zoom-{n:02d}.png", k=2 if box[2] - box[0] > 300 else 3)

    # Transparency on dark / light / warm white.
    for n in [2, 4, 5, 6, 7, 8]:
        crops = {6: [(270, 300, 398, 428), (640, 520, 768, 648)], 2: [(240, 720, 368, 848)]}.get(n, [])
        bg_check(finals[n], f"{n:02d} · transparency on dark, light and warm white", R2 / dirs[n] / f"alpha-check-{n:02d}.png", crops)

    # Continuity sequences A and B (08 positions mapped through its 0.78 scale).
    F08 = lambda x, y: (451 + (x - 437) * 0.78, 1279 - (1279 - y) * 0.78)
    red, green, ochre = (157, 66, 47), (82, 116, 68), (172, 119, 36)
    trace_sequence(
        [("04", finals[4]), ("05", finals[5]), ("06 · frozen", finals[6])],
        [
            [(428, 398, 24, red, "axillary bud"), (440, 760, 30, green, "lower node")],
            [(450, 398, 24, red, "branch origin"), (250, 150, 68, red, "side bud"), (450, 640, 30, green, "lower node")],
            [(432, 598, 26, red, "branch origin"), (295, 372, 75, red, "side bud"), (450, 700, 30, green, "lower node")],
        ],
        "A · 04 → 05 → 06   side branch: axillary bud → small bud → side flower bud",
        comp / "sequence-A-04-05-06.png",
        [
            "Red: the same upper-left axil carries the side branch in every frame. 04 shows only a tiny leafy bud; 05 a thin branch and a bud",
            "clearly smaller than the main bud; 06 the frozen side bud. Green: lower node pair kept as stable reference. Main bud orientation unchanged.",
        ],
    )
    trace_sequence(
        [("06 · frozen", finals[6]), ("07", finals[7]), ("08", finals[8])],
        [
            [(432, 598, 26, red, "branch origin"), (295, 372, 75, red, "side bud"), (548, 245, 95, ochre, "disc ≈170")],
            [(440, 480, 26, red, "branch origin"), (232, 245, 85, red, "side head"), (667, 273, 103, ochre, "disc ≈205")],
            [(*F08(405, 262), 24, red, "branch origin"), (*F08(182, 403), 72, red, "mature side head"), (*F08(705, 300), 111, ochre, "disc ≈222")],
        ],
        "B · 06 → 07 → 08   side branch, disc size, neck and leaves",
        comp / "sequence-B-06-07-08.png",
        [
            "Red: side branch persists from the same upper-left axil and matures; in 08 it droops through the gap between the upper-left leaves.",
            "Ochre: visible disc diameter 170 → 205 → 222 px (seed fill, rays wither); stem 32 → 40 → 51 px. 08 neck arch is unchanged (stop note).",
        ],
    )

    # Eight-stage overviews.
    over = Image.new("RGBA", (CANVAS[0] * 8, CANVAS[1]), (0, 0, 0, 0))
    for i, n in enumerate(sorted(finals)):
        over.alpha_composite(finals[n], (i * CANVAS[0], 0))
    save(over, comp / "overview-8-stage-transparent.png")
    acc = Image.new("RGBA", (CANVAS[0] * 8, CANVAS[1] + 140), ACCEPT_BG)
    d = ImageDraw.Draw(acc)
    label(d, (40, 36), "PETALYA · SUNFLOWER · ROUND 2 CANDIDATES · #EDEBE3", 44, bold=True)
    caps = ["01 GERMINATION", "02 EMERGENCE · edge", "03 LEAF DEVELOPMENT", "04 STEM ELONGATION · axillary bud", "05 BUD FORMATION · side bud", "06 BLOOMING · FROZEN · alpha", "07 SEED DEVELOPMENT · head", "08 MATURATION · side head"]
    for i, n in enumerate(sorted(finals)):
        acc.alpha_composite(finals[n], (i * CANVAS[0], 140))
        label(d, (i * CANVAS[0] + 40, 170), caps[i], 28, bold=True)
    save(acc, comp / "overview-8-stage-EDEBE3.png")
    small = acc.resize((acc.width // 4, acc.height // 4), Image.LANCZOS)
    save(small, comp / "overview-8-stage-EDEBE3-preview.png")
    before = Image.new("RGBA", (CANVAS[0] * 8, CANVAS[1] * 2 + 200), ACCEPT_BG)
    d = ImageDraw.Draw(before)
    label(d, (40, 30), "BEFORE (top) · AFTER (bottom)", 44, bold=True)
    for i, n in enumerate(sorted(finals)):
        before.alpha_composite(canvas(originals[n]), (i * CANVAS[0], 120))
        before.alpha_composite(finals[n], (i * CANVAS[0], CANVAS[1] + 200))
    save(before.resize((before.width // 4, before.height // 4), Image.LANCZOS), comp / "before-after-8-stage-preview.png")

    # Integrity after.
    after_check = verify_originals()
    report["originals_verified_after"] = all(ok for _, ok in after_check)
    report["final_canvas"] = {"size": CANVAS, "art_offset": ART_AT, "scale": "1:1 except 08 (0.78, stem thickness match)"}
    tops = {}
    for n, img in finals.items():
        bb = img.getchannel("A").point(lambda v: 255 if v > 32 else 0).getbbox()
        tops[f"{n:02d}"] = round(bb[1] / CANVAS[1] * 100, 1)
    report["top_space_percent"] = tops
    (R2 / "reports").mkdir(exist_ok=True)
    (R2 / "reports" / "build-report.json").write_text(json.dumps(report, indent=2, ensure_ascii=False, default=list))

    lines = ["# SHA-256 of protected originals (verified unchanged after round 2)"]
    lines += [f"{sha(ROOT / rel)}  {rel}" for rel, _ in after_check]
    (R2 / "checksums").mkdir(exist_ok=True)
    (R2 / "checksums" / "originals-after-round-2.sha256").write_text("\n".join(lines) + "\n")
    cands = sorted(p for p in R2.rglob("*.png"))
    (R2 / "checksums" / "round-2-candidates.sha256").write_text(
        "\n".join(f"{sha(p)}  {p.relative_to(ROOT)}" for p in cands) + "\n"
    )
    print(json.dumps({k: report[k] for k in ["originals_verified_before", "originals_verified_after", "top_space_percent"]}, indent=1))
    print(json.dumps({"06": r06, "layers": layer_report}, indent=1, default=list))


if __name__ == "__main__":
    main()
