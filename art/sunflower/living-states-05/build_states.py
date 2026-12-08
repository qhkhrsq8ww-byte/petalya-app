"""Sunflower stage 05 · Bud Formation · three living states.

Flourishing and Resting are made only from the approved Poised painting's
pixels. Both buds and eight visible leaves move progressively from their
original attachment points while their maturity and count remain unchanged.
"""

import hashlib
import json
import math
import shutil
import sys
from pathlib import Path

sys.dont_write_bytecode = True

from PIL import Image, ImageDraw, ImageEnhance, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
FINAL = HERE / "final"
PUBLIC = ROOT / "public/assets"
FORMAL = PUBLIC / "sunflower-05-bud.png"
W, H = 1200, 1500
PAPER = (237, 235, 227)
BASE = (570, 1499)

# Distal polygons isolate each organ while the gradual warp keeps its node
# stable. The narrow central stem remains in the base layer.
PARTS = {
    "main_bud": {
        "pivot": (618, 474),
        "region": (724, 372, 190, 165),
        "poly": [(540, 282), (616, 220), (778, 228), (895, 340), (890, 465), (810, 555), (680, 540), (600, 490), (555, 420)],
        "inner": 52,
        "width": 220,
    },
    "side_bud": {
        "pivot": (494, 465),
        "region": (382, 374, 112, 96),
        "poly": [(300, 292), (405, 292), (478, 350), (500, 420), (465, 475), (350, 455), (305, 405)],
        "inner": 34,
        "width": 155,
    },
    "top_leaf_l": {
        "pivot": (603, 454),
        "region": (520, 399, 100, 66),
        "poly": [(440, 340), (605, 340), (625, 455), (585, 490), (430, 450)],
        "inner": 34,
        "width": 125,
    },
    "upper_l": {
        "pivot": (576, 612),
        "region": (414, 520, 195, 100),
        "poly": [(240, 430), (575, 430), (610, 610), (550, 650), (230, 610)],
        "inner": 42,
        "width": 185,
    },
    "upper_r": {
        "pivot": (608, 620),
        "region": (686, 603, 108, 100),
        "poly": [(600, 500), (790, 500), (790, 700), (630, 690), (590, 645)],
        "inner": 40,
        "width": 145,
    },
    "middle_l": {
        "pivot": (572, 790),
        "region": (398, 792, 205, 190),
        "poly": [(205, 620), (575, 620), (615, 790), (550, 850), (205, 990)],
        "inner": 44,
        "width": 205,
    },
    "middle_r": {
        "pivot": (606, 790),
        "region": (760, 752, 185, 115),
        "poly": [(595, 650), (915, 650), (915, 870), (640, 860), (590, 820)],
        "inner": 44,
        "width": 190,
    },
    "lower_r": {
        "pivot": (600, 996),
        "region": (760, 963, 178, 184),
        "poly": [(590, 810), (915, 810), (915, 1160), (640, 1140), (585, 1030)],
        "inner": 48,
        "width": 210,
    },
    "bottom_l": {
        "pivot": (566, 1188),
        "region": (400, 1170, 195, 270),
        "poly": [(220, 900), (570, 900), (610, 1190), (545, 1260), (225, 1450)],
        "inner": 52,
        "width": 235,
    },
    "bottom_r": {
        "pivot": (604, 1215),
        "region": (760, 1300, 185, 235),
        "poly": [(590, 1070), (920, 1070), (920, 1500), (630, 1500), (585, 1250)],
        "inner": 50,
        "width": 225,
    },
}

POSES = {
    "flourishing": {
        "angles": {
            "main_bud": -5.0,
            "side_bud": 0.0,
            "top_leaf_l": 0.0,
            "upper_l": 9.0,
            "upper_r": -8.0,
            "middle_l": 9.0,
            "middle_r": -9.0,
            "lower_r": -8.0,
            "bottom_l": 8.0,
            "bottom_r": -8.0,
        },
        "scales": {
            **{name: (1.015 if "bud" in name else 1.025) for name in PARTS},
            "side_bud": 1.0,
            "top_leaf_l": 1.0,
        },
        "regions": {"upper_l": (408, 535, 195, 72)},
        "lean": -0.35,
        "mood": {"saturation": 1.065, "brightness": 1.018, "contrast": 1.015, "balance": (1.015, 1.01, 0.99)},
    },
    "resting": {
        "angles": {
            "main_bud": 5.5,
            "side_bud": -6.0,
            "top_leaf_l": -2.0,
            "upper_l": -5.0,
            "upper_r": 6.0,
            "middle_l": 2.5,
            "middle_r": 7.0,
            "lower_r": 3.0,
            "bottom_l": -4.5,
            "bottom_r": 5.5,
        },
        "scales": {name: (0.995 if "bud" in name else 0.985) for name in PARTS},
        "lean": 0.8,
        "mood": {"saturation": 0.91, "brightness": 0.992, "contrast": 0.975, "balance": (0.992, 1.0, 1.018)},
    },
}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def smoothstep(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def transform_about(image, pivot, angle):
    cx, cy = pivot
    rad = math.radians(angle)
    c, s = math.cos(rad), math.sin(rad)
    inverse = (c, s, cx - c * cx - s * cy, -s, c, cy + s * cx - c * cy)
    return image.transform((W, H), Image.AFFINE, inverse, resample=Image.Resampling.BICUBIC)


def warp_scene(image, spec, cell=8):
    def part_displacement(x, y, name, part):
        cx, cy = part["pivot"]
        region = spec.get("regions", {}).get(name, part["region"])
        rx, ry = region[2:]
        region_x, region_y = region[:2]
        ellipse = math.hypot((x - region_x) / rx, (y - region_y) / ry)
        region_weight = smoothstep((1.08 - ellipse) / 0.34)
        if region_weight <= 0:
            return 0.0, 0.0

        dx, dy = x - cx, y - cy
        radius = math.hypot(dx, dy)
        anchor_weight = smoothstep((radius - part["inner"]) / part["width"])
        weight = region_weight * anchor_weight
        theta = math.radians(spec["angles"][name]) * weight
        local_scale = 1 + (spec["scales"][name] - 1) * weight
        c, s = math.cos(theta), math.sin(theta)
        tx = cx + local_scale * (c * dx - s * dy)
        ty = cy + local_scale * (s * dx + c * dy)
        return tx - x, ty - y

    def forward(x, y):
        move_x = move_y = 0.0
        for name, part in PARTS.items():
            dx, dy = part_displacement(x, y, name, part)
            move_x += dx
            move_y += dy
        px, py = x + move_x, y + move_y
        angle = math.radians(spec["lean"])
        dx, dy = px - BASE[0], py - BASE[1]
        c, s = math.cos(angle), math.sin(angle)
        return BASE[0] + c * dx - s * dy, BASE[1] + s * dx + c * dy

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
    channels = [channel.point(lambda v, k=k: max(0, min(255, round(v * k)))) for channel, k in zip(rgb.split(), spec["balance"])]
    return Image.merge("RGBA", (*channels, alpha))


def pose(source, spec):
    return mood(warp_scene(source, spec), spec["mood"])


def paper(image):
    bg = Image.new("RGBA", image.size, PAPER + (255,))
    return Image.alpha_composite(bg, image).convert("RGB")


def board(states):
    cell = (400, 500)
    gap = 32
    out = Image.new("RGB", (cell[0] * 3 + gap * 4, 580), (228, 225, 216))
    draw = ImageDraw.Draw(out)
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 18)
    for i, name in enumerate(("flourishing", "poised", "resting")):
        x = gap + i * (cell[0] + gap)
        out.paste(paper(states[name]).resize(cell, Image.Resampling.LANCZOS), (x, 24))
        draw.text((x + cell[0] // 2, 548), name.title(), font=font, fill=(58, 62, 50), anchor="mm")
    out.save(FINAL / "sunflower-05-three-states.png", optimize=True)


def main():
    FINAL.mkdir(parents=True, exist_ok=True)
    formal_sha = sha(FORMAL)
    source = Image.open(FORMAL).convert("RGBA")
    states = {"poised": source}
    for name, spec in POSES.items():
        states[name] = pose(source, spec)
    for name, image in states.items():
        path = FINAL / f"sunflower-05-{name}.png"
        if name == "poised":
            shutil.copyfile(FORMAL, path)
        else:
            image.save(path, optimize=True)
        paper(image).save(FINAL / f"sunflower-05-{name}-paper.png", optimize=True)
    board(states)
    if sha(FORMAL) != formal_sha:
        raise SystemExit("formal 05 changed")
    report = {
        "formal": str(FORMAL.relative_to(ROOT)),
        "formal_sha256_before": formal_sha,
        "formal_sha256_after": sha(FORMAL),
        "method": "approved painting pixels only",
        "base_anchor": list(BASE),
        "parts": {name: {"pivot": list(part["pivot"])} for name, part in PARTS.items()},
        "parameters": POSES,
        "alpha_bbox": {name: list(image.getchannel("A").getbbox()) for name, image in states.items()},
        "outputs": {p.name: sha(p) for p in sorted(FINAL.glob("*.png"))},
    }
    (FINAL / "build-log.json").write_text(json.dumps(report, indent=2) + "\n")
    for name in ("flourishing", "resting"):
        shutil.copyfile(FINAL / f"sunflower-05-{name}.png", PUBLIC / f"sunflower-05-{name}.png")
    print(json.dumps({"formal_unchanged": True, "alpha_bbox": report["alpha_bbox"]}, indent=2))


if __name__ == "__main__":
    main()
