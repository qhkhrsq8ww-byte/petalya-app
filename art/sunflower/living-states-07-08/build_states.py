"""Sunflower stages 07 & 08 · three living states from the approved paintings."""

import hashlib
import json
import math
import shutil
import sys
from pathlib import Path

sys.dont_write_bytecode = True

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
PUBLIC = ROOT / "public/assets"
W, H = 1200, 1500
PAPER = (237, 235, 227)
BLUR = 14

FLOURISH_MOOD = {"saturation": 1.07, "brightness": 1.02, "contrast": 1.02, "balance": (1.02, 1.01, 0.985)}
REST_MOOD = {"saturation": 0.91, "brightness": 0.99, "contrast": 0.975, "balance": (0.99, 1.0, 1.02)}

STAGES = {
    "07": {
        "formal": "sunflower-07-seed.png",
        "base": (577, 1499),
        "stem": [(577, 1500), (579, 1200), (585, 900), (590, 750), (596, 640), (612, 565)],
        "parts": {
            "main_head": {"pivot": (612, 565), "inner": 30, "width": 210, "protect": False,
                          "poly": [(590, 325), (955, 325), (955, 735), (640, 735), (604, 610), (636, 470)]},
            "side_branch": {"pivot": (566, 690), "inner": 36, "width": 260,
                            "poly": [(262, 335), (500, 335), (568, 560), (574, 688), (470, 692), (310, 690), (262, 600)]},
            "big_l": {"pivot": (578, 875), "inner": 34, "width": 210,
                      "poly": [(300, 668), (640, 688), (640, 760), (594, 880), (420, 1012), (300, 905)]},
            "mid_r": {"pivot": (608, 900), "inner": 30, "width": 170,
                      "poly": [(612, 800), (852, 800), (852, 952), (700, 962), (616, 915)]},
            "big_r": {"pivot": (606, 1065), "inner": 34, "width": 230,
                      "poly": [(630, 922), (988, 922), (988, 1298), (780, 1298), (640, 1100), (616, 1060)]},
            "lower_l": {"pivot": (573, 1125), "inner": 30, "width": 180,
                        "poly": [(358, 1018), (566, 1018), (579, 1130), (452, 1212), (358, 1212)]},
            "bottom_l": {"pivot": (576, 1250), "inner": 32, "width": 200,
                         "poly": [(338, 1194), (562, 1194), (581, 1262), (522, 1462), (338, 1462)]},
            "small_r": {"pivot": (603, 1236), "inner": 22, "width": 90,
                        "poly": [(606, 1174), (702, 1174), (702, 1256), (610, 1252)]},
            "bottom_r": {"pivot": (601, 1336), "inner": 30, "width": 180,
                         "poly": [(606, 1258), (792, 1258), (792, 1478), (650, 1478), (606, 1352)]},
        },
        "poses": {
            "flourishing": {
                "angles": {"main_head": -6.5, "side_branch": 6.0, "big_l": 7.0, "mid_r": -8.0, "big_r": -6.0,
                           "lower_l": 8.0, "bottom_l": 6.0, "small_r": -6.0, "bottom_r": -7.0},
                "scale": 1.02, "lean": -0.4, "mood": FLOURISH_MOOD,
            },
            "resting": {
                "angles": {"main_head": 6.0, "side_branch": -4.5, "big_l": -3.5, "mid_r": 6.5, "big_r": 3.0,
                           "lower_l": 2.5, "bottom_l": -4.5, "small_r": 4.0, "bottom_r": 5.0},
                "scale": 0.985, "lean": 0.9, "mood": REST_MOOD,
            },
        },
    },
    "08": {
        "formal": "sunflower-08-maturation.png",
        "base": (573, 1499),
        "stem": [(573, 1500), (572, 1100), (575, 800), (578, 625)],
        "parts": {
            "main_head": {"pivot": (642, 566), "inner": 30, "width": 230, "protect": False,
                          "poly": [(662, 538), (982, 538), (982, 882), (630, 882), (622, 700), (690, 600)]},
            "side_head": {"pivot": (556, 692), "inner": 30, "width": 200,
                          "poly": [(250, 660), (560, 680), (560, 702), (455, 760), (445, 885), (380, 935), (250, 935)]},
            "top_l": {"pivot": (568, 606), "inner": 28, "width": 170,
                      "poly": [(380, 568), (566, 568), (571, 616), (470, 700), (384, 732)]},
            "mid_l": {"pivot": (582, 820), "inner": 30, "width": 190,
                      "poly": [(452, 752), (612, 768), (602, 852), (500, 1012), (405, 1012), (410, 900)]},
            "r1": {"pivot": (598, 916), "inner": 28, "width": 190,
                   "poly": [(600, 888), (798, 888), (798, 1158), (700, 1158), (600, 950)]},
            "l2": {"pivot": (555, 1040), "inner": 28, "width": 190,
                   "poly": [(360, 1004), (558, 1004), (560, 1060), (432, 1248), (360, 1248)]},
            "l3": {"pivot": (556, 1136), "inner": 30, "width": 230,
                   "poly": [(394, 1118), (602, 1118), (602, 1300), (502, 1472), (394, 1472)]},
            "r3": {"pivot": (600, 1140), "inner": 28, "width": 210,
                   "poly": [(598, 1118), (782, 1118), (782, 1412), (700, 1412), (600, 1200)]},
        },
        "poses": {
            "flourishing": {
                "angles": {"main_head": -11.0, "side_head": 10.0, "top_l": 9.0, "mid_l": 6.0, "r1": -10.0,
                           "l2": 10.0, "l3": 4.5, "r3": -9.0},
                "scale": 1.025, "lean": -0.5, "mood": FLOURISH_MOOD,
            },
            "resting": {
                "angles": {"main_head": 7.5, "side_head": -8.0, "top_l": -6.0, "mid_l": 3.0, "r1": 8.0,
                           "l2": -5.0, "l3": 4.0, "r3": 7.0},
                "scale": 0.98, "lean": 1.1, "mood": REST_MOOD,
            },
        },
    },
}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def smoothstep(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def soft_polygon(points):
    mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask).polygon(points, fill=255)
    return mask.filter(ImageFilter.GaussianBlur(BLUR))


def stem_guard(points):
    mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask).line(points, fill=255, width=54, joint="curve")
    return mask.filter(ImageFilter.GaussianBlur(10))


def prepare(stage):
    guard = stem_guard(stage["stem"]).load()
    parts = []
    for name, part in stage["parts"].items():
        xs = [p[0] for p in part["poly"]]
        ys = [p[1] for p in part["poly"]]
        m = BLUR * 3
        parts.append({
            **part,
            "name": name,
            "weight": soft_polygon(part["poly"]).load(),
            "box": (min(xs) - m, min(ys) - m, max(xs) + m, max(ys) + m),
        })
    return parts, guard


def warp_scene(image, stage, parts, guard, spec, cell=8):
    base = stage["base"]

    def forward(x, y):
        ix, iy = min(W - 1, max(0, int(x))), min(H - 1, max(0, int(y)))
        mx = my = 0.0
        for part in parts:
            x0, y0, x1, y1 = part["box"]
            if not (x0 <= x <= x1 and y0 <= y <= y1):
                continue
            region = part["weight"][ix, iy] / 255
            if region <= 0:
                continue
            if part.get("protect", True):
                region *= 1 - guard[ix, iy] / 255
            cx, cy = part["pivot"]
            dx, dy = x - cx, y - cy
            w = region * smoothstep((math.hypot(dx, dy) - part["inner"]) / part["width"])
            if w <= 0:
                continue
            theta = math.radians(spec["angles"][part["name"]]) * w
            k = 1 + (spec["scale"] - 1) * w
            c, s = math.cos(theta), math.sin(theta)
            mx += cx + k * (c * dx - s * dy) - x
            my += cy + k * (s * dx + c * dy) - y
        px, py = x + mx, y + my
        a = math.radians(spec["lean"])
        dx, dy = px - base[0], py - base[1]
        return base[0] + math.cos(a) * dx - math.sin(a) * dy, base[1] + math.sin(a) * dx + math.cos(a) * dy

    def inverse(x, y):
        qx, qy = x, y
        for _ in range(12):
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


def mood(image, spec):
    alpha = image.getchannel("A")
    rgb = ImageEnhance.Color(image.convert("RGB")).enhance(spec["saturation"])
    rgb = ImageEnhance.Brightness(rgb).enhance(spec["brightness"])
    rgb = ImageEnhance.Contrast(rgb).enhance(spec["contrast"])
    channels = [ch.point(lambda v, k=k: max(0, min(255, round(v * k)))) for ch, k in zip(rgb.split(), spec["balance"])]
    return Image.merge("RGBA", (*channels, alpha))


def paper(image):
    bg = Image.new("RGBA", image.size, PAPER + (255,))
    return Image.alpha_composite(bg, image).convert("RGB")


def board(states, path):
    cell, gap = (400, 500), 32
    out = Image.new("RGB", (cell[0] * 3 + gap * 4, 580), (228, 225, 216))
    draw = ImageDraw.Draw(out)
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 18)
    for i, name in enumerate(("flourishing", "poised", "resting")):
        x = gap + i * (cell[0] + gap)
        out.paste(paper(states[name]).resize(cell, Image.Resampling.LANCZOS), (x, 24))
        draw.text((x + cell[0] // 2, 548), name.title(), font=font, fill=(58, 62, 50), anchor="mm")
    out.save(path, optimize=True)


def build(key, stage):
    final = HERE / "final" / key
    final.mkdir(parents=True, exist_ok=True)
    formal = PUBLIC / stage["formal"]
    formal_sha = sha(formal)
    source = Image.open(formal).convert("RGBA")
    parts, guard = prepare(stage)
    states = {"poised": source}
    for name, spec in stage["poses"].items():
        states[name] = mood(warp_scene(source, stage, parts, guard, spec), spec["mood"])
    for name, image in states.items():
        path = final / f"sunflower-{key}-{name}.png"
        if name == "poised":
            shutil.copyfile(formal, path)
        else:
            image.save(path, optimize=True)
        paper(image).save(final / f"sunflower-{key}-{name}-paper.png", optimize=True)
    board(states, final / f"sunflower-{key}-three-states.png")
    if sha(formal) != formal_sha:
        raise SystemExit(f"formal {key} changed")
    report = {
        "formal": str(formal.relative_to(ROOT)),
        "formal_sha256_before": formal_sha,
        "formal_sha256_after": sha(formal),
        "method": "approved painting pixels only · continuous mesh deformation · stem guard",
        "base_anchor": list(stage["base"]),
        "parts": {name: {"pivot": list(p["pivot"])} for name, p in stage["parts"].items()},
        "poses": stage["poses"],
        "alpha_bbox": {name: list(image.getchannel("A").getbbox()) for name, image in states.items()},
        "outputs": {p.name: sha(p) for p in sorted(final.glob("*.png"))},
    }
    (final / "build-log.json").write_text(json.dumps(report, indent=2) + "\n")
    for name in ("flourishing", "resting"):
        shutil.copyfile(final / f"sunflower-{key}-{name}.png", PUBLIC / f"sunflower-{key}-{name}.png")
    return report["alpha_bbox"]


def main():
    keys = sys.argv[1:] or list(STAGES)
    print(json.dumps({key: build(key, STAGES[key]) for key in keys}, indent=2))


if __name__ == "__main__":
    main()
