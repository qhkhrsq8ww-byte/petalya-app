"""Sunflower in-stage growth keyframes, derived from each stage's posture paintings."""

import hashlib
import json
import math
import sys
from pathlib import Path

sys.dont_write_bytecode = True

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
PUBLIC = ROOT / "public/assets"
W, H = 1200, 1500
PAPER = (237, 235, 227)
BLUR = 22
POSTURES = ("flourishing", "poised", "resting")

STAGES = {
    "01": {
        "files": {"flourishing": "sunflower-01-flourishing.png", "poised": "sunflower-01-germination.png", "resting": "sunflower-01-resting.png"},
        "mode": "root",
        "anchor": (615, 772),
        "keyframes": {
            "k1": {"length": 0.52, "thickness": 0.88},
            "k2": {"length": 0.76, "thickness": 0.95},
        },
    },
    "02": {
        "files": {"flourishing": "sunflower-02-flourishing.png", "poised": "sunflower-02-emergence.png", "resting": "sunflower-02-resting.png"},
        "lean": {"flourishing": -0.4, "poised": 0.0, "resting": 1.4},
        "base": (575, 1499),
        "stem": [(575, 1500), (585, 1310), (605, 1120), (627, 1022)],
        "parts": {
            "left": {"node": (627, 1022), "poly": [(330, 835), (625, 835), (655, 1020), (610, 1100), (330, 1100)]},
            "right": {"node": (627, 1022), "poly": [(610, 835), (955, 835), (955, 1130), (660, 1130), (605, 1050)]},
            "bud": {"node": (627, 990), "poly": [(585, 925), (670, 925), (680, 1035), (580, 1035)]},
        },
        "keyframes": {
            "k1": {"height": 0.72, "scale": 0.80, "scales": {"bud": 0.72}},
            "k2": {"height": 0.86, "scale": 0.90, "scales": {"bud": 0.86}},
        },
    },
    "03": {
        "files": {"flourishing": "sunflower-03-flourishing.png", "poised": "sunflower-03-leaves.png", "resting": "sunflower-03-resting.png"},
        "lean": {"flourishing": -0.6, "poised": 0.0, "resting": 1.2},
        "base": (583, 1499),
        "stem": [(583, 1500), (583, 1274), (584, 1004), (585, 839), (586, 737), (586, 650)],
        "parts": {
            "cotyledons": {"node": (583, 1274), "poly": [(420, 1140), (735, 1140), (735, 1310), (430, 1310)]},
            "lower": {"node": (585, 1004), "poly": [(255, 855), (910, 855), (910, 1185), (270, 1185)]},
            "middle": {"node": (586, 839), "poly": [(310, 675), (850, 675), (850, 910), (310, 910)]},
            "top": {"node": (586, 737), "poly": [(410, 590), (760, 590), (760, 790), (410, 790)]},
        },
        "keyframes": {
            "k1": {"height": 0.78, "scale": 0.78, "scales": {"cotyledons": 0.90}},
            "k2": {"height": 0.90, "scale": 0.90, "scales": {"cotyledons": 0.96}},
        },
    },
    "04": {
        "files": {"flourishing": "sunflower-04-flourishing.png", "poised": "sunflower-04-stem.png", "resting": "sunflower-04-resting.png"},
        "lean": {"flourishing": -0.5, "poised": 0.0, "resting": 1.1},
        "base": (570, 1499),
        "stem": [(570, 1500), (568, 1242), (562, 1017), (558, 905), (555, 805), (552, 690), (551, 586), (548, 520), (556, 400)],
        "parts": {
            "apex": {"node": (552, 470), "poly": [(400, 315), (720, 315), (720, 452), (400, 452)]},
            "bottom_l": {"node": (568, 1242), "poly": [(240, 1090), (565, 1090), (585, 1240), (550, 1300), (240, 1470)]},
            "bottom_r": {"node": (570, 1242), "poly": [(570, 1090), (920, 1090), (920, 1480), (610, 1430), (565, 1280)]},
            "lower_l": {"node": (558, 905), "poly": [(215, 770), (558, 770), (590, 900), (545, 980), (420, 1090), (205, 1100)]},
            "lower_r": {"node": (566, 1017), "poly": [(560, 920), (900, 920), (900, 1180), (620, 1160), (555, 1050)]},
            "middle_l": {"node": (552, 690), "poly": [(350, 590), (555, 590), (580, 690), (540, 750), (345, 840)]},
            "middle_r": {"node": (558, 805), "poly": [(550, 690), (870, 690), (870, 955), (620, 935), (545, 835)]},
            "upper_l": {"node": (548, 520), "poly": [(280, 452), (550, 452), (575, 520), (535, 575), (280, 590)]},
            "upper_r": {"node": (551, 586), "poly": [(545, 455), (760, 455), (760, 670), (595, 655), (540, 610)]},
        },
        "keyframes": {
            "k1": {"height": 0.80, "scale": 0.86, "scales": {"apex": 0.90}},
            "k2": {"height": 0.90, "scale": 0.93, "scales": {"apex": 0.95}},
        },
    },
    "05": {
        "files": {"flourishing": "sunflower-05-flourishing.png", "poised": "sunflower-05-bud.png", "resting": "sunflower-05-resting.png"},
        "lean": {"flourishing": -0.35, "poised": 0.0, "resting": 0.8},
        "base": (570, 1499),
        "stem": [(575, 1500), (580, 1200), (585, 1000), (590, 800), (595, 620), (605, 520), (618, 474)],
        "parts": {
            "main_bud": {"node": (618, 474), "poly": [(540, 270), (616, 205), (790, 212), (915, 335), (905, 470), (815, 570), (680, 555), (612, 500), (550, 420)]},
            "side_bud": {"node": (494, 465), "poly": [(285, 280), (410, 280), (482, 345), (505, 420), (468, 480), (345, 465), (290, 410)]},
            "top_leaf_l": {"node": (603, 454), "poly": [(440, 345), (600, 345), (622, 452), (585, 488), (432, 452)]},
            "upper_l": {"node": (576, 612), "poly": [(225, 455), (560, 455), (600, 610), (550, 655), (220, 615)]},
            "upper_r": {"node": (608, 620), "poly": [(612, 505), (800, 505), (800, 705), (630, 695), (604, 645)]},
            "middle_l": {"node": (572, 790), "poly": [(195, 625), (566, 625), (604, 790), (550, 855), (195, 1000)]},
            "middle_r": {"node": (606, 790), "poly": [(612, 650), (930, 650), (930, 880), (640, 868), (606, 822)]},
            "lower_r": {"node": (600, 996), "poly": [(610, 812), (930, 870), (930, 1165), (640, 1145), (604, 1030)]},
            "bottom_l": {"node": (566, 1188), "poly": [(205, 905), (562, 905), (600, 1190), (545, 1265), (210, 1460)]},
            "bottom_r": {"node": (604, 1215), "poly": [(606, 1075), (930, 1075), (930, 1500), (630, 1500), (604, 1250)]},
        },
        "keyframes": {
            "k1": {"height": 0.95, "scale": 0.97, "scales": {"main_bud": 0.74, "side_bud": 0.72}},
            "k2": {"height": 0.98, "scale": 0.99, "scales": {"main_bud": 0.87, "side_bud": 0.86}},
        },
    },
    "06": {
        "files": {"flourishing": "sunflower-06-flourishing.png", "poised": "sunflower-06-blooming.png", "resting": "sunflower-06-resting.png"},
        "lean": {"flourishing": -0.4, "poised": 0.0, "resting": 0.9},
        "base": (575, 1499),
        "stem": [(575, 1500), (580, 1200), (585, 950), (590, 730), (610, 590), (690, 430)],
        "parts": {
            "main_head": {"node": (700, 440), "poly": [(500, 190), (965, 190), (965, 660), (540, 660)]},
            "side_head": {"node": (500, 520), "poly": [(210, 250), (540, 250), (600, 590), (250, 650)]},
            "upper": {"node": (595, 650), "poly": [(250, 510), (900, 510), (900, 820), (260, 830)]},
            "middle": {"node": (585, 900), "poly": [(210, 720), (940, 720), (940, 1130), (210, 1130)]},
            "lower": {"node": (580, 1170), "poly": [(230, 1040), (920, 1040), (920, 1490), (230, 1490)]},
        },
        "keyframes": {
            "k1": {"height": 0.965, "scale": 0.96, "scales": {"main_head": 0.72, "side_head": 0.76}},
            "k2": {"height": 0.985, "scale": 0.985, "scales": {"main_head": 0.86, "side_head": 0.88}},
        },
    },
    "07": {
        "files": {"flourishing": "sunflower-07-flourishing.png", "poised": "sunflower-07-seed.png", "resting": "sunflower-07-resting.png"},
        "lean": {"flourishing": -0.4, "poised": 0.0, "resting": 0.9},
        "base": (577, 1499),
        "stem": [(577, 1500), (579, 1200), (585, 900), (590, 750), (612, 565)],
        "parts": {
            "main_head": {"node": (720, 520), "poly": [(500, 280), (1000, 280), (1000, 780), (510, 780)]},
            "side": {"node": (566, 690), "poly": [(250, 300), (580, 300), (620, 730), (250, 730)]},
            "upper": {"node": (590, 820), "poly": [(250, 650), (920, 650), (920, 1010), (250, 1010)]},
            "lower": {"node": (585, 1120), "poly": [(280, 920), (1000, 920), (1000, 1490), (280, 1490)]},
        },
        "keyframes": {
            "k1": {"height": 0.975, "scale": 0.97, "scales": {"main_head": 0.82, "side": 0.86}},
            "k2": {"height": 0.99, "scale": 0.99, "scales": {"main_head": 0.91, "side": 0.93}},
        },
    },
    "08": {
        "files": {"flourishing": "sunflower-08-flourishing.png", "poised": "sunflower-08-maturation.png", "resting": "sunflower-08-resting.png"},
        "lean": {"flourishing": -0.5, "poised": 0.0, "resting": 1.1},
        "base": (573, 1499),
        "stem": [(573, 1500), (572, 1100), (575, 800), (578, 625)],
        "parts": {
            "main_head": {"node": (700, 680), "poly": [(500, 470), (1010, 470), (1010, 940), (500, 940)]},
            "side_head": {"node": (556, 692), "poly": [(230, 600), (590, 600), (590, 980), (230, 980)]},
            "upper": {"node": (580, 800), "poly": [(350, 560), (850, 560), (850, 1050), (350, 1050)]},
            "lower": {"node": (575, 1120), "poly": [(320, 900), (820, 900), (820, 1490), (320, 1490)]},
        },
        "keyframes": {
            "k1": {"height": 0.985, "scale": 0.975, "scales": {"main_head": 0.88, "side_head": 0.90}},
            "k2": {"height": 0.995, "scale": 0.99, "scales": {"main_head": 0.95, "side_head": 0.96}},
        },
    },
}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def rotate(point, base, angle):
    a = math.radians(angle)
    dx, dy = point[0] - base[0], point[1] - base[1]
    return base[0] + math.cos(a) * dx - math.sin(a) * dy, base[1] + math.sin(a) * dx + math.cos(a) * dy


def prepare(stage, posture):
    """Masks and nodes in this posture's coordinates (its whole-plant lean)."""
    base, lean = stage["base"], stage["lean"][posture]
    move = lambda pts: [rotate(p, base, lean) for p in pts]
    guard = Image.new("L", (W, H), 0)
    ImageDraw.Draw(guard).line(move(stage["stem"]), fill=255, width=56, joint="curve")
    guard = guard.filter(ImageFilter.GaussianBlur(10)).load()
    parts = []
    for name, part in stage["parts"].items():
        poly = move(part["poly"])
        mask = Image.new("L", (W, H), 0)
        ImageDraw.Draw(mask).polygon(poly, fill=255)
        xs, ys = [p[0] for p in poly], [p[1] for p in poly]
        m = BLUR * 3
        parts.append({
            "name": name,
            "node": rotate(part["node"], base, lean),
            "weight": mask.filter(ImageFilter.GaussianBlur(BLUR)).load(),
            "box": (min(xs) - m, min(ys) - m, max(xs) + m, max(ys) + m),
        })
    return parts, guard


def grow(image, stage, parts, guard, frame, cell=8):
    base_y = stage["base"][1]
    lift = 1 - frame["height"]
    scales = {p["name"]: frame["scales"].get(p["name"], frame["scale"]) for p in parts}

    def forward(x, y):
        ix, iy = min(W - 1, max(0, int(x))), min(H - 1, max(0, int(y)))
        dx_default, dy_default = 0.0, lift * (base_y - y)
        free = 1 - guard[ix, iy] / 255
        total = 0.0
        mx = my = 0.0
        for part in parts:
            x0, y0, x1, y1 = part["box"]
            if not (x0 <= x <= x1 and y0 <= y <= y1):
                continue
            w = part["weight"][ix, iy] / 255 * free
            if w <= 0:
                continue
            nx, ny = part["node"]
            s = scales[part["name"]]
            tx = nx + s * (x - nx)
            ty = ny + lift * (base_y - ny) + s * (y - ny)
            mx += w * (tx - x)
            my += w * (ty - y)
            total += w
        if total > 1:
            mx, my, total = mx / total, my / total, 1.0
        return x + mx + (1 - total) * dx_default, y + my + (1 - total) * dy_default

    def inverse(x, y):
        qx, qy = x, y
        for _ in range(20):
            fx, fy = forward(qx, qy)
            qx += x - fx
            qy += y - fy
        return qx, qy

    xs = list(range(0, W, cell)) + [W]
    ys = list(range(0, H, cell)) + [H]
    grid = {(x, y): inverse(x, y) for y in ys for x in xs}
    mesh = []
    for j in range(len(ys) - 1):
        for i in range(len(xs) - 1):
            x0, y0, x1, y1 = xs[i], ys[j], xs[i + 1], ys[j + 1]
            ul, ll, lr, ur = grid[(x0, y0)], grid[(x0, y1)], grid[(x1, y1)], grid[(x1, y0)]
            mesh.append(((x0, y0, x1, y1), (*ul, *ll, *lr, *ur)))
    return image.convert("RGBa").transform((W, H), Image.MESH, mesh, resample=Image.Resampling.BICUBIC).convert("RGBA")


def grow_root(image, stage, frame, cell=8):
    ax, ay = stage["anchor"]

    def forward(x, y):
        if y <= ay - 28:
            return x, y
        depth = y - ay
        w = max(0.0, min(1.0, depth / 360))
        w = w * w * (3 - 2 * w)
        return ax + (x - ax) * (1 + (frame["thickness"] - 1) * w), ay + depth * (1 + (frame["length"] - 1) * w)

    def inverse(x, y):
        qx, qy = x, y
        for _ in range(16):
            fx, fy = forward(qx, qy)
            qx += x - fx
            qy += y - fy
        return qx, qy

    xs = list(range(0, W, cell)) + [W]
    ys = list(range(0, H, cell)) + [H]
    grid = {(x, y): inverse(x, y) for y in ys for x in xs}
    mesh = []
    for j in range(len(ys) - 1):
        for i in range(len(xs) - 1):
            x0, y0, x1, y1 = xs[i], ys[j], xs[i + 1], ys[j + 1]
            ul, ll, lr, ur = grid[(x0, y0)], grid[(x0, y1)], grid[(x1, y1)], grid[(x1, y0)]
            mesh.append(((x0, y0, x1, y1), (*ul, *ll, *lr, *ur)))
    return image.convert("RGBa").transform((W, H), Image.MESH, mesh, resample=Image.Resampling.BICUBIC).convert("RGBA")


def paper(image):
    bg = Image.new("RGBA", image.size, PAPER + (255,))
    return Image.alpha_composite(bg, image).convert("RGB")


def board(rows, path):
    """Rows: postures. Columns: keyframes in growth order."""
    cell, gap = (300, 375), 20
    cols = len(rows[0][1])
    out = Image.new("RGB", (gap + cols * (cell[0] + gap) + 110, gap + len(rows) * (cell[1] + gap) + 30), (228, 225, 216))
    draw = ImageDraw.Draw(out)
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
    for r, (posture, frames) in enumerate(rows):
        y = gap + r * (cell[1] + gap)
        draw.text((gap, y + cell[1] // 2), posture.title(), font=font, fill=(58, 62, 50), anchor="lm")
        for c, (label, image) in enumerate(frames):
            x = 110 + gap + c * (cell[0] + gap)
            out.paste(paper(image).resize(cell, Image.Resampling.LANCZOS), (x, y))
            if r == len(rows) - 1:
                draw.text((x + cell[0] // 2, y + cell[1] + 15), label, font=font, fill=(58, 62, 50), anchor="mm")
    out.save(path, optimize=True)


def build(key, stage):
    final = HERE / "final" / key
    final.mkdir(parents=True, exist_ok=True)
    sources = {p: PUBLIC / f for p, f in stage["files"].items()}
    before = {p: sha(path) for p, path in sources.items()}
    outputs, rows = {}, []
    for posture in POSTURES:
        source = Image.open(sources[posture]).convert("RGBA")
        parts, guard = (None, None) if stage.get("mode") == "root" else prepare(stage, posture)
        frames = []
        for name, frame in stage["keyframes"].items():
            image = grow_root(source, stage, frame) if stage.get("mode") == "root" else grow(source, stage, parts, guard, frame)
            path = final / f"sunflower-{key}-{name}-{posture}.png"
            image.save(path, optimize=True)
            (PUBLIC / path.name).write_bytes(path.read_bytes())
            outputs[path.name] = {"sha256": sha(path), "alpha_bbox": list(image.getchannel("A").getbbox())}
            frames.append((name, image))
        frames.append(("standard", source))
        rows.append((posture, frames))
    board(rows, final / f"sunflower-{key}-growth.png")
    if {p: sha(path) for p, path in sources.items()} != before:
        raise SystemExit(f"stage {key} posture sources changed")
    report = {
        "sources": {p: {"file": str(path.relative_to(ROOT)), "sha256": before[p]} for p, path in sources.items()},
        "method": "posture paintings only · continuous growth deformation · stem guard",
        "keyframes": stage["keyframes"],
        "outputs": outputs,
    }
    (final / "build-log.json").write_text(json.dumps(report, indent=2) + "\n")
    return {name: v["alpha_bbox"] for name, v in outputs.items()}


def main():
    keys = sys.argv[1:] or list(STAGES)
    print(json.dumps({key: build(key, STAGES[key]) for key in keys}, indent=2))


if __name__ == "__main__":
    main()
