"""Petalya · Sunflower three living states, stage 06 Blooming.

Every state is made only from the approved painting's own pixels. Each part
(leaf, side branch with its bud, neck, head) is turned, gently bent and
re-layered about the node where it joins the plant, so the plant stays one
connected individual. Nothing is redrawn or generated.

    python3 build_states.py 1    # round 1, emotional exploration
    python3 build_states.py 2    # round 2, refinement
"""

import hashlib
import json
import math
import random
import shutil
import sys
import time
from pathlib import Path

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageFont  # noqa: E402

import parts as P  # noqa: E402
from parts import COLOUR_SPLITS, DISC_CENTRE, DISC_RADIUS, HIDDEN, LEAVES, NECK_JOIN, PETIOLE_HALF_WIDTH, at, band  # noqa: E402
from params import OPTIONS, ROUNDS  # noqa: E402

# Working part list: each leaf splits into its petiole ("L4.p") and its blade ("L4").
# own_z decides which polygon claims a pixel; z decides painting order (blade over petiole).
PARTS = {}
for _n, _p in P.PARTS.items():
    PARTS[_n] = dict(_p, own_z=_p["z"])
    if _n in LEAVES:
        PARTS[_n + ".p"] = dict(z=_p["z"] - 0.1, own_z=_p["z"] + 0.1, side=_p["side"], pivot=_p["pivot"],
                                poly=band(LEAVES[_n]["petiole"], PETIOLE_HALF_WIDTH))

ROOT = HERE.parents[2]
SRC = ROOT / "art/sunflower/round-2-final/final/sunflower-06-blooming.png"
FORMAL = ROOT / "public/assets/sunflower-06-blooming.png"
MASTER = ROOT / "public/assets/f8f28.png"
MANIFEST = ROOT / "art/sunflower/review/original-assets.sha256"
W, H = 1200, 1500
PAPER = (244.6, 237.7, 222.0)  # measured median of the f8f28 paper
MOUNT = (228, 225, 216)
INK = (58, 62, 50)
SOFT = (118, 114, 100)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_L = "/usr/share/fonts/truetype/dejavu/DejaVuSans-ExtraLight.ttf"
STATES = ("flourishing", "poised", "resting")
TITLES = {"flourishing": "Flourishing", "poised": "Poised", "resting": "Resting"}
WORDS = {
    "flourishing": "Joyful · Vigorous · Abundant · Expansive · Radiant",
    "poised": "Calm · Relaxed · Natural · Balanced · Effortless",
    "resting": "Melancholic · Loose · Irregular · Introspective · Imperfect",
}


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def font(size, light=False):
    return ImageFont.truetype(FONT_L if light and Path(FONT_L).exists() else FONT, size)


# ------------------------------------------------------------------ geometry


def ss(t):
    t = 0.0 if t < 0 else 1.0 if t > 1 else t
    return t * t * (3 - 2 * t)


def ramp(d, w=40.0):
    """0 before the start, then a C1 ease into a straight line."""
    if d <= 0:
        return 0.0
    return d * d / (2 * w) if d < w else d - w / 2


def rot(vx, vy, deg):
    a = math.radians(deg)
    c, s = math.cos(a), math.sin(a)
    return vx * c - vy * s, vx * s + vy * c


class Swirl:
    """Turn about a node. `angle` (deg, + = clockwise on screen) eases in over r0,
    `curl` adds deg per 100 px beyond rb so the far end bends, `scale` eases in too.
    The radius is the only coupling, so the inverse is exact."""

    def __init__(self, c, angle=0.0, r0=35.0, curl=0.0, rb=70.0, scale=1.0, profile="ease", reach=None):
        self.c, self.angle, self.r0, self.curl, self.rb, self.scale = c, angle, r0, curl, rb, scale
        self.profile, self.reach = profile, reach

    def theta(self, r):
        if self.profile == "quad":  # whole-plant lean: grows with height
            return self.angle * min(1.0, r / self.reach) ** 2
        return self.angle * ss(r / self.r0) + self.curl * ramp(r - self.rb) / 100.0

    def s(self, r):
        return 1.0 + (self.scale - 1.0) * ss(r / self.r0)

    def fwd(self, x, y):
        vx, vy = x - self.c[0], y - self.c[1]
        r = math.hypot(vx, vy)
        k = self.s(r)
        rx, ry = rot(vx, vy, self.theta(r))
        return self.c[0] + rx * k, self.c[1] + ry * k

    def inv(self, x, y):
        vx, vy = x - self.c[0], y - self.c[1]
        rp = math.hypot(vx, vy)
        if rp < 1e-9:
            return x, y
        r = rp
        if self.scale != 1.0:
            lo, hi = 0.0, rp / min(1.0, self.scale) + 2.0
            for _ in range(36):
                mid = (lo + hi) / 2
                if mid * self.s(mid) < rp:
                    lo = mid
                else:
                    hi = mid
            r = (lo + hi) / 2
        ux, uy = rot(vx, vy, -self.theta(r))
        f = r / rp
        return self.c[0] + ux * f, self.c[1] + uy * f


class Rays:
    """Head only. Rays open (or relax) beyond the disc, turn with gravity, loosen
    irregularly; a vertical squash about the disc centre suggests the face bowing."""

    def __init__(self, C, rd, expand=1.0, droop=0.0, jitter=0.0, squash=1.0, reach=115.0, phase=0.0):
        self.C, self.rd, self.expand, self.droop, self.jitter = C, rd, expand, droop, jitter
        self.squash, self.reach, self.phase = squash, reach, phase

    def g(self, rho):
        d = rho - self.rd
        return rho if d <= 0 else rho + (self.expand - 1.0) * d * ss(d / 30.0)

    def dphi(self, phi, rho):
        t = ss((rho - self.rd) / self.reach)
        if t == 0.0:
            return 0.0
        a = self.droop * math.cos(phi)  # side rays turn down (+) or lift (-)
        j = self.jitter * (0.6 * math.sin(3 * phi + 0.7 + self.phase) + 0.4 * math.sin(7 * phi + 2.1 + self.phase))
        return (a + j) * t

    def fwd(self, x, y):
        cx, cy = self.C
        vx, vy = x - cx, y - cy
        rho, phi = math.hypot(vx, vy), math.atan2(vy, vx)
        rho2, phi2 = self.g(rho), phi + math.radians(self.dphi(phi, rho))
        return cx + rho2 * math.cos(phi2), cy + rho2 * math.sin(phi2) * self.squash

    def inv(self, x, y):
        cx, cy = self.C
        vx, vy = x - cx, (y - cy) / self.squash
        rho2, phi2 = math.hypot(vx, vy), math.atan2(vy, vx)
        lo, hi = 0.0, rho2 / min(1.0, self.expand) + 2.0
        for _ in range(36):
            mid = (lo + hi) / 2
            if self.g(mid) < rho2:
                lo = mid
            else:
                hi = mid
        rho = (lo + hi) / 2
        phi = phi2
        for _ in range(8):
            phi = phi2 - math.radians(self.dphi(phi, rho))
        return cx + rho * math.cos(phi), cy + rho * math.sin(phi)


class Chain:
    """Forward applies the transforms in order; the inverse runs them backwards."""

    def __init__(self, *ts):
        self.ts = [t for t in ts if t is not None]

    def fwd(self, x, y):
        for t in self.ts:
            x, y = t.fwd(x, y)
        return x, y

    def inv(self, x, y):
        for t in reversed(self.ts):
            x, y = t.inv(x, y)
        return x, y


class Turn:
    """Narrow (k < 1) or widen (k > 1) a blade across its midrib, easing in from
    the blade base (basal lobes included): a leaf turning a little edge-on, or
    spreading flat and full. The petiole is a separate part and is left alone."""

    def __init__(self, c, toward, k, r0=60.0):
        ax, ay = toward[0] - c[0], toward[1] - c[1]
        n = math.hypot(ax, ay)
        self.c, self.u, self.k, self.r0 = c, (ax / n, ay / n), k, r0

    def _k(self, a):
        return 1.0 + (self.k - 1.0) * ss(abs(a) / self.r0)

    def _map(self, x, y, inverse):
        (cx, cy), (ux, uy) = self.c, self.u
        vx, vy = x - cx, y - cy
        a, b = vx * ux + vy * uy, -vx * uy + vy * ux
        b = b / self._k(a) if inverse else b * self._k(a)
        return cx + a * ux - b * uy, cy + a * uy + b * ux

    def fwd(self, x, y):
        return self._map(x, y, False)

    def inv(self, x, y):
        return self._map(x, y, True)


class Faded:
    """Apply T only away from a fixed point (weight eases from 0 to 1), e.g. keep the
    neck junction still while the rays relax. Inverted by fixed-point iteration."""

    def __init__(self, T, still, inner=12.0, width=70.0):
        self.T, self.still, self.inner, self.width = T, still, inner, width

    def _w(self, x, y):
        return ss((math.hypot(x - self.still[0], y - self.still[1]) - self.inner) / self.width)

    def fwd(self, x, y):
        w = self._w(x, y)
        fx, fy = self.T.fwd(x, y)
        return x + w * (fx - x), y + w * (fy - y)

    def inv(self, x, y):
        qx, qy = x, y
        for _ in range(16):
            w = self._w(qx, qy)
            fx, fy = self.T.fwd(qx, qy)
            qx, qy = x - w * (fx - qx), y - w * (fy - qy)
        return qx, qy


# ------------------------------------------------------------------ pixels


def poly_mask(points, size=(W, H)):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).polygon([at(p) for p in points], fill=255)
    return m


def binary(img, t=0):
    return img.point(lambda v: 255 if v > t else 0)


def union(masks):
    out = Image.new("L", (W, H), 0)
    for m in masks:
        out = ImageChops.lighter(out, m)
    return out


def count(mask):
    return mask.histogram()[255]


def components(mask):
    """Connected pieces of a binary mask, largest first."""
    work = mask.copy()
    out = []
    while True:
        bb = work.getbbox()
        if not bb:
            break
        px = work.load()
        y = bb[1]
        x = next(xx for xx in range(bb[0], bb[2]) if px[xx, y] == 255)
        ImageDraw.floodfill(work, (x, y), 100)
        comp = work.point(lambda v: 255 if v == 100 else 0)
        out.append((count(comp), comp))
        work = work.point(lambda v: 0 if v == 100 else v)
    return sorted(out, key=lambda t: -t[0])


def ownership(alpha):
    """Each painted pixel belongs to exactly one part (front-most polygon wins).
    Painted pixels outside every polygon join the nearest part."""
    names = sorted(PARTS, key=lambda n: PARTS[n]["own_z"])
    label = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(label)
    for i, n in enumerate(names, 1):
        d.polygon([at(p) for p in PARTS[n]["poly"]], fill=i)
    painted = binary(alpha)
    own = {n: ImageChops.multiply(label.point(lambda v, k=i: 255 if v == k else 0), painted) for i, n in enumerate(names, 1)}

    # colour splits at ray-tip junctions
    hsv = SOURCE_RGB.convert("HSV")
    h, s, _ = hsv.split()
    yellow = ImageChops.multiply(h.point(lambda v: 255 if v <= 38 else 0), s.point(lambda v: 255 if v >= 80 else 0))
    split_px = 0
    for box, other in COLOUR_SPLITS:
        bm = poly_mask([(box[0], box[1]), (box[2], box[1]), (box[2], box[3]), (box[0], box[3])])
        inside = ImageChops.multiply(bm, painted)
        for n in own:
            own[n] = ImageChops.subtract(own[n], inside)
        rays = ImageChops.multiply(inside, yellow)
        own["head"] = ImageChops.lighter(own["head"], rays)
        own[other] = ImageChops.lighter(own[other], ImageChops.subtract(inside, rays))
        split_px += count(inside)

    left = ImageChops.subtract(painted, union(own.values()))
    stray = count(left)
    for _ in range(40):
        if not left.getbbox():
            break
        for n in reversed(names):
            grow = ImageChops.multiply(own[n].filter(ImageFilter.MaxFilter(3)), left)
            if grow.getbbox():
                own[n] = ImageChops.lighter(own[n], grow)
                left = ImageChops.subtract(left, grow)

    # a piece cut off from its part by a polygon edge goes to the part it touches
    moved = []
    for n in names:
        if n.endswith(".p"):
            continue
        comps = components(own[n])
        for size, comp in comps[1:]:
            if size > 1500:
                continue
            ring = comp.filter(ImageFilter.MaxFilter(5))
            touch = {m: count(ImageChops.multiply(ring, own[m])) for m in names if m != n}
            best = max(touch, key=touch.get)
            if touch[best] > 0:
                own[n] = ImageChops.subtract(own[n], comp)
                own[best] = ImageChops.lighter(own[best], comp)
                moved.append({"from": n, "to": best, "px": size})
    return own, {"painted_outside_polygons_px": stray, "unassigned_after_growth_px": count(left),
                 "colour_split_px": split_px, "fragments_rejoined": moved}


def unmix(img):
    """Semi-transparent edge pixels still carry the paper they were painted on.
    Unmixing against that paper keeps a moved edge from showing a pale fringe over
    another part; over paper it composites back to exactly the same colour."""
    out = img.copy()
    px = out.load()
    P = PAPER
    n = 0
    bb = img.getchannel("A").getbbox()
    for y in range(bb[1], bb[3]):
        for x in range(bb[0], bb[2]):
            r, g, b, a = px[x, y]
            if 0 < a < 255:
                f = a / 255.0
                px[x, y] = tuple(max(0, min(255, round((c - (1 - f) * p) / f))) for c, p in zip((r, g, b), P)) + (a,)
                n += 1
    return out, n


def borrowed_texture(rgb, base, inner, est, zone):
    """Brush texture for filled-in pixels: the part's own fine detail (colour minus
    its local mean), taken from the nearest solidly painted spot of the same part."""
    mean = base.filter(ImageFilter.GaussianBlur(3)).convert("RGBA").convert("RGB")
    flat = Image.new("L", rgb.size, 128)
    detail = [Image.composite(ImageChops.subtract(c, m, 1.0, 128), flat, inner) for c, m in zip(rgb.split(), mean.split())]
    got = [flat.copy() for _ in range(3)]
    remaining = zone.copy()
    for dist in (5, 9, 14, 20, 28, 40, 56):
        for k in range(12):
            if not remaining.getbbox():
                break
            dx, dy = round(dist * math.cos(k * math.pi / 6)), round(dist * math.sin(k * math.pi / 6))
            take = ImageChops.multiply(remaining, ImageChops.offset(inner, -dx, -dy))  # pixel p reads p + (dx, dy)
            if take.getbbox():
                for i in range(3):
                    got[i].paste(ImageChops.offset(detail[i], -dx, -dy), mask=take)
                remaining = ImageChops.subtract(remaining, take)
    return Image.merge("RGB", [ImageChops.add(e, g, 1.0, -128) for e, g in zip(est.split(), got)])


def extend(layer, zone, textured=False):
    """Carry a part's own colours a little way into `zone` (normalised convolution),
    so it is complete under the edge of whatever sits in front of it. Only the part's
    own pixels feed the estimate (zone pixels still hold the front part's colours).
    With `textured`, the fill also borrows the part's own brush texture."""
    a = layer.getchannel("A")
    solid = ImageChops.subtract(a.point(lambda v: 255 if v >= 200 else 0), zone)
    base = Image.merge("RGBA", (*layer.convert("RGB").split(), solid)).convert("RGBa")
    est = layer.convert("RGB")
    remaining = zone.copy()
    for r in (1.2, 2.5, 5, 10, 20, 40):
        if not remaining.getbbox():
            break
        b = base.filter(ImageFilter.GaussianBlur(r)).convert("RGBA")
        take = ImageChops.multiply(remaining, b.getchannel("A").point(lambda v: 255 if v >= 20 else 0))
        est.paste(b.convert("RGB"), mask=take)
        remaining = ImageChops.subtract(remaining, take)
    if textured:
        x0, y0, x1, y1 = zone.getbbox()
        box = (max(0, x0 - 64), max(0, y0 - 64), min(W, x1 + 64), min(H, y1 + 64))
        inner = solid.filter(ImageFilter.MinFilter(3)).crop(box)
        tex = borrowed_texture(layer.convert("RGB").crop(box), base.crop(box), inner, est.crop(box), zone.crop(box))
        est.paste(tex, box[:2], mask=zone.crop(box))
    rgb = Image.composite(est, layer.convert("RGB"), zone)
    return Image.merge("RGBA", (*rgb.split(), a))


def part_layers(src, own, textured=False):
    alpha, rgb = src.getchannel("A"), src.convert("RGB")
    painted = binary(alpha)
    layers, zones = {}, {}
    for n, p in PARTS.items():
        front = union(own[m] for m, q in PARTS.items() if q["z"] > p["z"])
        zone = ImageChops.multiply(own[n].filter(ImageFilter.MaxFilter(5)), front)
        for poly in HIDDEN.get(n, []):
            zone = ImageChops.lighter(zone, ImageChops.multiply(poly_mask(poly), front))
        zone = ImageChops.multiply(zone, painted)
        mask = ImageChops.lighter(own[n], zone)
        layer = Image.merge("RGBA", (*rgb.split(), ImageChops.multiply(alpha, mask)))
        if zone.getbbox():
            layer = extend(layer, zone, textured)
        layers[n], zones[n] = layer, zone
    return layers, zones


def synth_layers(layers, zones):
    """Debug layers: real painted pixels grey, filled-in (extended / hidden) pixels magenta."""
    out = {}
    for n, layer in layers.items():
        rgb = Image.composite(Image.new("RGB", (W, H), (255, 0, 255)), Image.new("RGB", (W, H), (205, 205, 205)), zones[n])
        out[n] = Image.merge("RGBA", (*rgb.split(), layer.getchannel("A")))
    return out


def visible_fill(img):
    """Pixels of a posed synth image where filled-in colour shows."""
    r, g, b, a = img.split()
    m = ImageChops.multiply(ImageChops.subtract(r, g).point(lambda v: 255 if v > 60 else 0), a.point(lambda v: 255 if v > 128 else 0))
    return m


def warp(layer, T, cell=6, margin=28):
    """Mesh-warp one part layer with inverse map T.inv, premultiplied to keep edges clean."""
    bb = layer.getchannel("A").getbbox()
    if not bb:
        return Image.new("RGBA", (W, H), (0, 0, 0, 0))
    x0, y0, x1, y1 = bb
    edge = [(x, y0) for x in range(x0, x1 + 1, 6)] + [(x, y1) for x in range(x0, x1 + 1, 6)]
    edge += [(x0, y) for y in range(y0, y1 + 1, 6)] + [(x1, y) for y in range(y0, y1 + 1, 6)]
    pts = [T.fwd(*p) for p in edge]
    dx0 = max(0, int(min(p[0] for p in pts)) - margin)
    dy0 = max(0, int(min(p[1] for p in pts)) - margin)
    dx1 = min(W, int(max(p[0] for p in pts)) + margin)
    dy1 = min(H, int(max(p[1] for p in pts)) + margin)
    w, h = dx1 - dx0, dy1 - dy0
    xs = list(range(0, w, cell)) + [w]
    ys = list(range(0, h, cell)) + [h]
    grid = {(x, y): T.inv(dx0 + x, dy0 + y) for y in ys for x in xs}
    data = []
    for j in range(len(ys) - 1):
        for i in range(len(xs) - 1):
            a, b, c, d = xs[i], ys[j], xs[i + 1], ys[j + 1]
            ul, ll, lr, ur = grid[(a, b)], grid[(a, d)], grid[(c, d)], grid[(c, b)]
            data.append(((a, b, c, d), (*ul, *ll, *lr, *ur)))
    out = layer.convert("RGBa").transform((w, h), Image.MESH, data, resample=Image.BICUBIC).convert("RGBA")
    full = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    full.paste(out, (dx0, dy0))
    return full


def transforms(spec):
    """Per-part forward chains for one state."""
    lean = spec.get("lean")
    G = Swirl(at(PARTS["stem"]["pivot"]), angle=lean, profile="quad", reach=1250.0) if lean else None
    hs = spec["head"]
    neck = Swirl(at(PARTS["head"]["pivot"]), angle=hs["angle"], r0=hs.get("r0", 150.0), scale=hs.get("scale", 1.0))
    rays = Rays(at(DISC_CENTRE), DISC_RADIUS, expand=hs.get("expand", 1.0), droop=hs.get("droop", 0.0),
                jitter=hs.get("jitter", 0.0), squash=hs.get("squash", 1.0), phase=hs.get("phase", 0.0))
    T = {"stem": Chain(G), "neck": Chain(neck, G), "head": Chain(Faded(rays, at(NECK_JOIN)), neck, G)}
    b = spec["branch"]
    T["branch"] = Chain(Swirl(at(PARTS["branch"]["pivot"]), angle=b["angle"], r0=b.get("r0", 60.0), curl=b.get("curl", 0.0),
                              rb=b.get("rb", 120.0), scale=b.get("scale", 1.0)), G)
    for n, leaf in spec["leaves"].items():
        # + lift raises the blade (clockwise for a left leaf); + spread opens the petiole away from the stem.
        # The blade turns rigidly where it meets the petiole, then rides the petiole's turn at the node.
        sign = 1.0 if PARTS[n]["side"] == "L" else -1.0
        node, base, tip = at(LEAVES[n]["petiole"][0]), at(LEAVES[n]["petiole"][-1]), at(LEAVES[n]["tip"])
        turn = Turn(base, tip, leaf["turn"], r0=leaf.get("turn_r0", 70.0)) if leaf.get("turn") else None
        blade = Swirl(base, angle=sign * leaf.get("lift", 0.0), r0=6.0, curl=sign * leaf.get("curl", 0.0),
                      rb=leaf.get("rb", 60.0), scale=leaf.get("scale", 1.0))
        petiole = Swirl(node, angle=-sign * leaf.get("spread", 0.0), r0=leaf.get("r0", 25.0))
        T[n] = Chain(turn, blade, petiole, G)
        T[n + ".p"] = Chain(petiole, G)
    for n in PARTS:
        T.setdefault(n, Chain(G))
    return T


def pose(layers, spec, flat=None):
    """Warp and stack every part. With `flat`, each part is painted one flat colour
    (debug view of what moved with what)."""
    T = transforms(spec)
    out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for n in sorted(PARTS, key=lambda n: PARTS[n]["z"]):
        layer = layers[n]
        if flat:
            layer = Image.merge("RGBA", (*Image.new("RGB", (W, H), flat[n]).split(), layer.getchannel("A")))
        out = Image.alpha_composite(out, warp(layer, T[n]))
    return out


def drop_specks(img, lo=3, hi=40, t=64):
    """Remove isolated painted pieces of lo..hi px that a narrowed thin tip can leave
    floating after warping. The approved painting has none in that range (its only
    loose pieces are 1-2 px hair tips), so nothing that belongs there is touched."""
    a = img.getchannel("A")
    m = a.point(lambda v: 255 if v > t else 0)
    px = m.load()
    bb = m.getbbox()
    kill = Image.new("L", (W, H), 0)
    kp = kill.load()
    removed = []
    for y in range(bb[1], bb[3]):
        for x in range(bb[0], bb[2]):
            if px[x, y] != 255:
                continue
            stack, comp = [(x, y)], []
            px[x, y] = 100
            while stack:
                cx, cy = stack.pop()
                comp.append((cx, cy))
                for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1),
                               (cx + 1, cy + 1), (cx - 1, cy - 1), (cx + 1, cy - 1), (cx - 1, cy + 1)):
                    if 0 <= nx < W and 0 <= ny < H and px[nx, ny] == 255:
                        px[nx, ny] = 100
                        stack.append((nx, ny))
            if lo <= len(comp) <= hi:
                for p in comp:
                    kp[p] = 255
                removed.append({"at": [comp[0][0], comp[0][1]], "px": len(comp)})
    if not removed:
        return img, removed
    # the piece and its own faint rim
    halo = ImageChops.multiply(kill.filter(ImageFilter.MaxFilter(5)), a.point(lambda v: 255 if v <= t else 0))
    kill = ImageChops.lighter(kill, halo)
    out = img.copy()
    out.putalpha(ImageChops.subtract(a, kill))
    return out, removed


# ------------------------------------------------------------------ colour and light


def lut(f):
    return [max(0, min(255, round(f(v)))) for v in range(256)]


def gradient(direction):
    """0–255 light map: 'upper-left' bright at the light source, 'lower' heavier toward the ground."""
    small = Image.new("L", (60, 75))
    px = small.load()
    for y in range(75):
        for x in range(60):
            u, v = x / 59, y / 74
            t = 1 - (0.55 * u + 0.75 * v) / 1.3 if direction == "upper-left" else v
            px[x, y] = round(255 * ss(t))
    return small.resize((W, H), Image.BICUBIC)


def mood(img, m):
    """Light and colour stay secondary to posture: small, even shifts, never a grey filter."""
    if not m:
        return img
    a = img.getchannel("A")
    rgb = img.convert("RGB")
    rgb = ImageEnhance.Color(rgb).enhance(m.get("saturation", 1.0))
    if m.get("brightness", 1.0) != 1.0:
        rgb = ImageEnhance.Brightness(rgb).enhance(m["brightness"])
    if m.get("contrast", 1.0) != 1.0:
        k, piv = m["contrast"], m.get("pivot", 140)
        rgb = rgb.point(lut(lambda v: piv + (v - piv) * k) * 3)
    if m.get("balance"):
        r, g, b = m["balance"]
        rgb = Image.merge("RGB", [ch.point(lut(lambda v, f=f: v * f)) for ch, f in zip(rgb.split(), (r, g, b))])
    if m.get("warm_light"):  # sunlight from the upper left, as in the painting
        tint = Image.new("RGB", (W, H), (255, 238, 204))
        lit = ImageChops.screen(rgb, tint)
        rgb = Image.composite(lit, rgb, gradient("upper-left").point(lambda v: round(v * m["warm_light"])))
    if m.get("quiet_shade"):  # the lower plant settles a little further into shade
        shade = ImageChops.multiply(rgb, Image.new("RGB", (W, H), (226, 230, 232)))
        rgb = Image.composite(shade, rgb, gradient("lower").point(lambda v: round(v * m["quiet_shade"])))
    return Image.merge("RGBA", (*rgb.split(), a))


# ------------------------------------------------------------------ paper and boards


def paper(size=(W, H)):
    """Warm ivory sheet with a quiet, fixed-seed grain matched to the f8f28 paper (σ ≈ 2)."""
    rnd = random.Random(60611)
    t = 256
    fine = Image.new("L", (t, t))
    fine.putdata([max(0, min(255, round(128 + rnd.gauss(0, 30)))) for _ in range(t * t)])
    fine = fine.filter(ImageFilter.GaussianBlur(0.8))
    tile = Image.new("L", size)
    for y in range(0, size[1], t):
        for x in range(0, size[0], t):
            tile.paste(fine, (x, y))
    mw, mh = size[0] // 24 + 2, size[1] // 24 + 2
    mid = Image.new("L", (mw, mh))
    mid.putdata([max(0, min(255, round(128 + rnd.gauss(0, 40)))) for _ in range(mw * mh)])
    mid = mid.resize(size, Image.BICUBIC).filter(ImageFilter.GaussianBlur(6))
    df = tile.point(lambda v: round((v - 128) * 0.10 + 128))
    dm = mid.point(lambda v: round((v - 128) * 0.05 + 128))
    return Image.merge("RGB", [ImageChops.add(df, dm, 1.0, round(b) - 256) for b in PAPER])


def on_paper(img, sheet):
    return Image.alpha_composite(sheet.convert("RGBA"), img).convert("RGB")


def label_block(d, x, y, w, state, sub=None):
    small = w < 600
    d.text((x + w // 2, y), TITLES[state], fill=INK, font=font(28 if small else 34), anchor="ma")
    f = font(16 if small else 19)
    words = WORDS[state].split(" · ")
    lines = [WORDS[state]]
    if d.textlength(WORDS[state], font=f) > w - 24:  # narrow panel: two lines
        k = (len(words) + 1) // 2
        lines = [" · ".join(words[:k]), " · ".join(words[k:])]
    for i, line in enumerate(lines):
        d.text((x + w // 2, y + (40 if small else 48) + i * 24), line, fill=SOFT, font=f, anchor="ma")
    if sub:
        d.text((x + w // 2, y + (40 if small else 48) + len(lines) * 24 + 6), sub, fill=SOFT, font=font(17), anchor="ma")


def board(sheets, path, cell=(800, 1000), gap=56, title=None, subs=None):
    n = len(sheets)
    top = 90 if title else gap
    bw, bh = n * cell[0] + (n + 1) * gap, top + cell[1] + 150
    b = Image.new("RGB", (bw, bh), MOUNT)
    d = ImageDraw.Draw(b)
    if title:
        d.text((gap, 34), title, fill=INK, font=font(26))
    for i, (state, im) in enumerate(sheets):
        x = gap + i * (cell[0] + gap)
        b.paste(im.resize(cell, Image.LANCZOS), (x, top))
        label_block(d, x, top + cell[1] + 26, cell[0], state, subs[i] if subs else None)
    b.save(path, optimize=True)


def details(sheets, path, boxes, width=560, gap=40):
    """Same crop box on every state, so position changes read as posture. Every row
    is scaled to the same panel width."""
    cols = len(sheets)
    rows = []
    for name, box in boxes:
        rows.append((name, box, width, round((box[3] - box[1]) * width / (box[2] - box[0]))))
    bw = gap + cols * (width + gap) + 160
    bh = gap + sum(r[3] + gap for r in rows) + 60
    b = Image.new("RGB", (bw, bh), MOUNT)
    d = ImageDraw.Draw(b)
    y = gap + 50
    for i, (state, _) in enumerate(sheets):
        d.text((160 + gap + i * (rows[0][2] + gap) + rows[0][2] // 2, gap), TITLES[state], fill=INK, font=font(26), anchor="ma")
    for name, box, w, h in rows:
        d.text((gap, y + h // 2), name, fill=SOFT, font=font(20), anchor="lm")
        for i, (_, im) in enumerate(sheets):
            x = 160 + gap + i * (w + gap)
            b.paste(im.crop(box).resize((w, h), Image.LANCZOS), (x, y))
        y += h + gap
    b.save(path, optimize=True)


def round_compare(prev_dir, sheets, path, prev, cur, cell=(560, 700), gap=40):
    """Previous round above, this round below, same states in the same columns."""
    rows = [(f"round {prev}", [(st, Image.open(prev_dir / f"sunflower-06-{st}-paper.png")) for st, _ in sheets]),
            (f"round {cur}", sheets)]
    left = 170
    bw = left + len(sheets) * (cell[0] + gap)
    bh = gap + 50 + len(rows) * (cell[1] + gap) + 20
    b = Image.new("RGB", (bw, bh), MOUNT)
    d = ImageDraw.Draw(b)
    for i, (st, _) in enumerate(sheets):
        d.text((left + i * (cell[0] + gap) + cell[0] // 2, gap), TITLES[st], fill=INK, font=font(28), anchor="ma")
    y = gap + 50
    for label, row in rows:
        d.text((gap, y + cell[1] // 2), label, fill=SOFT, font=font(24), anchor="lm")
        for i, (_, im) in enumerate(row):
            b.paste(im.resize(cell, Image.LANCZOS), (left + i * (cell[0] + gap), y))
        y += cell[1] + gap
    b.save(path, optimize=True)


def outline(alpha, colour, width=2):
    m = binary(alpha, 96)
    edge = ImageChops.subtract(m.filter(ImageFilter.MaxFilter(2 * width + 1)), m)
    layer = Image.new("RGBA", (W, H), colour + (0,))
    layer.putalpha(edge)
    return layer


def silhouettes(states, path, sheet):
    """Poised as a pale field; Flourishing and Resting as outlines on the same anchor."""
    base = sheet.convert("RGBA")
    pale = Image.new("RGBA", (W, H), (200, 196, 182, 0))
    pale.putalpha(binary(states["poised"].getchannel("A"), 96).point(lambda v: v * 150 // 255))
    out = Image.alpha_composite(base, pale)
    out = Image.alpha_composite(out, outline(states["flourishing"].getchannel("A"), (196, 128, 32)))
    out = Image.alpha_composite(out, outline(states["resting"].getchannel("A"), (64, 92, 126)))
    d = ImageDraw.Draw(out)
    d.text((40, 40), "silhouettes on one anchor", fill=INK, font=font(26))
    d.text((40, 80), "pale field  Poised", fill=SOFT, font=font(20))
    d.text((40, 108), "amber line  Flourishing", fill=(160, 100, 20), font=font(20))
    d.text((40, 136), "blue line  Resting", fill=(64, 92, 126), font=font(20))
    out.convert("RGB").save(path, optimize=True)


def enclosed_gaps(alpha):
    """Transparent pixels not reachable from the sheet edge: new ones mean uncovered holes."""
    small = binary(alpha, 64).resize((W // 2, H // 2), Image.NEAREST)
    work = small.point(lambda v: 0 if v else 128)
    for corner in [(0, 0), (W // 2 - 1, 0), (0, H // 2 - 1), (W // 2 - 1, H // 2 - 1)]:
        if work.getpixel(corner) == 128:
            ImageDraw.floodfill(work, corner, 0)
    return work.histogram()[128] * 4


# ------------------------------------------------------------------ run


def verify_originals():
    rows = []
    for line in MANIFEST.read_text().splitlines():
        parts = line.split(maxsplit=1)
        if len(parts) == 2 and len(parts[0]) == 64 and all(c in "0123456789abcdef" for c in parts[0]):
            rel = parts[1].strip().lstrip("*")
            rows.append((rel, sha(ROOT / rel) == parts[0]))
    return rows


def main():
    global SOURCE_RGB
    rnd = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    spec_all = ROUNDS[rnd]
    out = HERE / f"round-{rnd}"
    for sub in ("states", "on-paper", "comparisons", "debug"):
        shutil.rmtree(out / sub, ignore_errors=True)
        (out / sub).mkdir(parents=True)
    t0 = time.time()
    before = verify_originals()
    if not all(ok for _, ok in before):
        raise SystemExit("an original asset changed; stopping")
    src_sha = sha(SRC)
    if src_sha != sha(FORMAL):
        raise SystemExit("working source differs from the formal 06 asset; stopping")
    src = Image.open(SRC).convert("RGBA")
    SOURCE_RGB = src.convert("RGB")
    master = Image.open(MASTER).convert("RGB")
    inner = src.crop((120, 220, 1080, 1500))
    painted = binary(inner.getchannel("A"))
    same_rgb = ImageChops.multiply(binary(ImageChops.difference(master, inner.convert("RGB")).convert("L")), painted).getbbox() is None

    own, own_report = ownership(src.getchannel("A"))
    clean, unmixed = unmix(src)
    textured = OPTIONS.get(rnd, {}).get("textured_fill", False)
    layers, zones = part_layers(clean, own, textured)
    ext = {n: count(z) for n, z in zones.items()}
    # the untouched layers must rebuild the painting exactly where nothing moves
    rebuilt = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for n in sorted(PARTS, key=lambda n: PARTS[n]["z"]):
        rebuilt = Image.alpha_composite(rebuilt, layers[n])
    sheet = paper()
    # unmoved layers must give back the painting on paper (tiny edge rounding aside)
    diff = ImageChops.difference(on_paper(rebuilt, sheet), on_paper(src, sheet)).convert("L")
    hist = diff.histogram()
    rebuild = {"px_differing": sum(hist[1:]), "px_over_8_levels": sum(hist[9:]), "max_level": max(i for i, v in enumerate(hist) if v)}

    states = {"poised": src}
    specks = {}
    for st in ("flourishing", "resting"):
        posed, specks[st] = drop_specks(pose(layers, spec_all[st]))
        states[st] = mood(posed, spec_all[st].get("mood"))
    cols = [(196, 128, 32), (64, 92, 126), (120, 140, 60), (150, 70, 120), (60, 140, 150), (170, 90, 50), (90, 90, 170),
            (40, 40, 40), (130, 160, 40), (200, 170, 40), (140, 80, 30), (90, 120, 90), (210, 60, 60), (60, 180, 90),
            (230, 120, 170), (30, 110, 200), (160, 160, 160), (110, 50, 20), (240, 200, 110), (20, 150, 140)]
    flat = {n: cols[i % len(cols)] for i, n in enumerate(sorted(PARTS))}
    for st in ("flourishing", "poised", "resting"):
        spec = spec_all[st] if st != "poised" else {"head": {"angle": 0.0}, "branch": {"angle": 0.0}, "leaves": {}}
        on_paper(pose(layers, spec, flat), sheet).save(out / "debug" / f"owners-{st}.png", optimize=True)
    # where filled-in colour (never painted, only carried under a front part) becomes visible
    synth = synth_layers(layers, zones)
    fill_visible = {}
    neutral = {"head": {"angle": 0.0}, "branch": {"angle": 0.0}, "leaves": {}}
    for st in STATES:  # poised = baseline: soft edges of front parts let a little fill through
        img = pose(synth, spec_all[st] if st != "poised" else neutral)
        vis = visible_fill(img)
        fill_visible[st] = count(vis)
        dbg = Image.alpha_composite(Image.new("RGBA", (W, H), (255, 255, 255, 255)), img)
        dbg.paste((255, 0, 255), mask=vis.filter(ImageFilter.MaxFilter(5)))
        dbg.convert("RGB").save(out / "debug" / f"visible-fill-{st}.png", optimize=True)
    for st in STATES:
        p = out / "states" / f"sunflower-06-{st}.png"
        if st == "poised":
            shutil.copyfile(SRC, p)  # the approved painting itself, byte for byte
        else:
            states[st].save(p, optimize=True)
        on_paper(states[st], sheet).save(out / "on-paper" / f"sunflower-06-{st}-paper.png", optimize=True)
    sheets = [(st, on_paper(states[st], sheet)) for st in STATES]

    board(sheets, out / "comparisons" / "three-states.png",
          title=f"Petalya · Sunflower 06 Blooming · three living states · round {rnd}")
    board(sheets, out / "comparisons" / "three-states-phone.png", cell=(400, 500), gap=36)
    details(sheets, out / "comparisons" / "three-states-details.png", [
        ("head", (380, 180, 1010, 730)),
        ("branch", (250, 470, 650, 860)),
        ("right leaves", (560, 640, 1000, 1080)),
        ("left leaves", (230, 780, 640, 1200)),
    ])
    silhouettes(states, out / "comparisons" / "silhouettes.png", sheet)
    prev_dir = HERE / f"round-{rnd - 1}" / "on-paper"
    if rnd > 1 and prev_dir.is_dir():
        round_compare(prev_dir, sheets, out / "comparisons" / f"round-{rnd - 1}-vs-round-{rnd}.png", rnd - 1, rnd)

    # part map for the record
    pm = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for i, n in enumerate(sorted(PARTS)):
        tint = Image.new("RGBA", (W, H), cols[i % len(cols)] + (0,))
        tint.putalpha(own[n].point(lambda v: v * 110 // 255))
        pm = Image.alpha_composite(pm, tint)
    pmap = Image.alpha_composite(Image.alpha_composite(sheet.convert("RGBA"), src), pm)
    d = ImageDraw.Draw(pmap)
    for n, p in PARTS.items():
        x, y = at(p["pivot"])
        d.ellipse((x - 6, y - 6, x + 6, y + 6), fill=(255, 255, 255), outline=(40, 40, 40))
        bb = own[n].getbbox()
        d.text(((bb[0] + bb[2]) // 2, (bb[1] + bb[3]) // 2), n, fill=(30, 30, 30), font=font(22), anchor="mm")
    pmap.convert("RGB").save(out / "debug" / "part-map.png", optimize=True)

    after = verify_originals()
    report = {
        "round": rnd,
        "options": OPTIONS.get(rnd, {}),
        "seconds": round(time.time() - t0, 1),
        "source": {"file": str(SRC.relative_to(ROOT)), "sha256": src_sha, "same_as_formal_asset": True,
                   "rgb_identical_to_f8f28_where_painted": same_rgb, "size": list(src.size), "mode": src.mode},
        "originals_before": all(ok for _, ok in before),
        "originals_after": all(ok for _, ok in after),
        "ownership": own_report,
        "edge_pixels_unmixed_from_paper": unmixed,
        "parts": {n: {"pixels": count(own[n]), "extended_under_front_px": ext[n]} for n in PARTS},
        "unmoved_layers_vs_painting_on_paper": rebuild,
        "filled_in_px_visible": fill_visible,
        "floating_specks_removed": specks,
        "enclosed_gaps_px": {st: enclosed_gaps(states[st].getchannel("A")) for st in STATES},
        "painted_px": {st: count(binary(states[st].getchannel("A"), 0)) for st in STATES},
        "alpha_bbox": {st: states[st].getchannel("A").getbbox() for st in STATES},
        "params": spec_all,
        "outputs": {str(p.relative_to(HERE)): sha(p) for p in sorted(out.rglob("*.png"))},
    }
    (out / "build-log.json").write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n")
    brief = {k: report[k] for k in ("seconds", "originals_before", "originals_after", "filled_in_px_visible",
                                    "unmoved_layers_vs_painting_on_paper", "enclosed_gaps_px", "alpha_bbox")}
    brief["ownership"] = dict(own_report, fragments_rejoined=len(own_report["fragments_rejoined"]))
    print(json.dumps(brief, indent=1))


SOURCE_RGB = None


if __name__ == "__main__":
    main()
