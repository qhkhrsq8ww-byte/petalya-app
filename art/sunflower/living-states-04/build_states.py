"""Sunflower stage 04 · Stem Elongation · three living states.

Flourishing and Resting are made only from the approved Poised painting's
pixels. Eight expanded leaves move progressively from their original nodes;
the main stem, apical new-leaf cluster and leaf count remain unchanged.
"""

import hashlib
import json
import math
import shutil
import sys
from pathlib import Path

sys.dont_write_bytecode = True

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
FINAL = HERE / "final"
PUBLIC = ROOT / "public/assets"
FORMAL = PUBLIC / "sunflower-04-stem.png"
W, H = 1200, 1500
PAPER = (237, 235, 227)
BASE = (570, 1499)

# Large, fully expanded leaves only. The apical cluster and smallest upper pair
# stay with the stem so the lifecycle stage never changes.
LEAVES = {
    "bottom_l": {"pivot": (568, 1242), "poly": [(260, 1090), (565, 1090), (585, 1240), (550, 1300), (260, 1450)]},
    "bottom_r": {"pivot": (570, 1242), "poly": [(570, 1090), (900, 1090), (900, 1460), (610, 1420), (565, 1280)]},
    "lower_l": {"pivot": (558, 905), "poly": [(235, 770), (558, 770), (590, 900), (545, 980), (420, 1100), (215, 1110)]},
    "lower_r": {"pivot": (566, 1017), "poly": [(560, 920), (880, 920), (880, 1180), (620, 1155), (555, 1050)]},
    "middle_l": {"pivot": (552, 690), "poly": [(370, 600), (555, 600), (580, 690), (540, 750), (360, 830)]},
    "middle_r": {"pivot": (558, 805), "poly": [(550, 690), (850, 690), (850, 950), (620, 930), (545, 835)]},
    "upper_l": {"pivot": (548, 520), "poly": [(300, 430), (550, 430), (575, 520), (535, 570), (290, 580)]},
    "upper_r": {"pivot": (551, 586), "poly": [(545, 455), (735, 455), (735, 660), (595, 650), (540, 610)]},
}

# A narrow spine remains with the base layer at every node.
SPINE = [(532, 320), (590, 320), (596, 1500), (540, 1500)]

POSES = {
    "flourishing": {
        "angles": {
            "bottom_l": 9,
            "bottom_r": -9,
            "lower_l": 11,
            "lower_r": -10,
            "middle_l": 9,
            "middle_r": -8,
            "upper_l": 8,
            "upper_r": -6,
        },
        "scales": {"bottom_l": 1.035, "bottom_r": 1.035, "lower_l": 1.03, "lower_r": 1.03, "middle_l": 1.025, "middle_r": 1.025, "upper_l": 1.02, "upper_r": 1.02},
        "lean": -0.5,
        "mood": {"saturation": 1.075, "brightness": 1.02, "contrast": 1.02, "balance": (1.02, 1.01, 0.985)},
    },
    "resting": {
        "angles": {
            "bottom_l": -6,
            "bottom_r": -2,
            "lower_l": 3,
            "lower_r": 8,
            "middle_l": -4,
            "middle_r": -5,
            "upper_l": 2,
            "upper_r": 7,
        },
        "scales": {"bottom_l": 0.99, "bottom_r": 0.98, "lower_l": 0.99, "lower_r": 0.98, "middle_l": 0.985, "middle_r": 0.99, "upper_l": 0.99, "upper_r": 0.985},
        "lean": 1.1,
        "mood": {"saturation": 0.90, "brightness": 0.99, "contrast": 0.97, "balance": (0.99, 1.0, 1.02)},
    },
}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def poly_mask(points):
    mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask).polygon(points, fill=255)
    return mask


def smoothstep(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def transform_about(image, pivot, angle):
    cx, cy = pivot
    rad = math.radians(angle)
    c, s = math.cos(rad), math.sin(rad)
    inverse = (c, s, cx - c * cx - s * cy, -s, c, cy + s * cx - c * cy)
    return image.transform((W, H), Image.AFFINE, inverse, resample=Image.Resampling.BICUBIC)


def warp_leaf(image, pivot, angle, scale=1.0, inner=38.0, width=145.0, cell=8):
    cx, cy = pivot

    def forward(x, y):
        dx, dy = x - cx, y - cy
        r = math.hypot(dx, dy)
        w = smoothstep((r - inner) / width)
        rr = r * (1 + (scale - 1) * w)
        th = math.atan2(dy, dx) + math.radians(angle) * w
        return cx + rr * math.cos(th), cy + rr * math.sin(th)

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


def split(source):
    alpha = source.getchannel("A")
    spine = ImageChops.multiply(poly_mask(SPINE), alpha)
    claimed = Image.new("L", (W, H), 0)
    layers = {}
    for name, part in LEAVES.items():
        mask = ImageChops.multiply(poly_mask(part["poly"]), alpha)
        mask = ImageChops.subtract(mask, spine)
        layer = source.copy()
        layer.putalpha(mask)
        layers[name] = layer
        claimed = ImageChops.lighter(claimed, mask)
    base = source.copy()
    base.putalpha(ImageChops.subtract(alpha, claimed))
    return base, layers


def mood(image, spec):
    alpha = image.getchannel("A")
    rgb = ImageEnhance.Color(image.convert("RGB")).enhance(spec["saturation"])
    rgb = ImageEnhance.Brightness(rgb).enhance(spec["brightness"])
    rgb = ImageEnhance.Contrast(rgb).enhance(spec["contrast"])
    channels = [channel.point(lambda v, k=k: max(0, min(255, round(v * k)))) for channel, k in zip(rgb.split(), spec["balance"])]
    return Image.merge("RGBA", (*channels, alpha))


def pose(base, layers, spec):
    image = base.copy()
    for name, part in LEAVES.items():
        image = Image.alpha_composite(image, warp_leaf(layers[name], part["pivot"], spec["angles"][name], spec["scales"].get(name, 1.0)))
    image = transform_about(image, BASE, spec["lean"])
    return mood(image, spec["mood"])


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
    out.save(FINAL / "sunflower-04-three-states.png", optimize=True)


def main():
    FINAL.mkdir(parents=True, exist_ok=True)
    formal_sha = sha(FORMAL)
    source = Image.open(FORMAL).convert("RGBA")
    base, layers = split(source)
    states = {"poised": source}
    for name, spec in POSES.items():
        states[name] = pose(base, layers, spec)
    for name, image in states.items():
        path = FINAL / f"sunflower-04-{name}.png"
        if name == "poised":
            shutil.copyfile(FORMAL, path)
        else:
            image.save(path, optimize=True)
        paper(image).save(FINAL / f"sunflower-04-{name}-paper.png", optimize=True)
    board(states)
    if sha(FORMAL) != formal_sha:
        raise SystemExit("formal 04 changed")
    report = {
        "formal": str(FORMAL.relative_to(ROOT)),
        "formal_sha256_before": formal_sha,
        "formal_sha256_after": sha(FORMAL),
        "method": "approved painting pixels only",
        "base_anchor": list(BASE),
        "parts": {name: {"pivot": list(part["pivot"])} for name, part in LEAVES.items()},
        "parameters": POSES,
        "alpha_bbox": {name: list(image.getchannel("A").getbbox()) for name, image in states.items()},
        "outputs": {p.name: sha(p) for p in sorted(FINAL.glob("*.png"))},
    }
    (FINAL / "build-log.json").write_text(json.dumps(report, indent=2) + "\n")
    for name in ("flourishing", "resting"):
        shutil.copyfile(FINAL / f"sunflower-04-{name}.png", PUBLIC / f"sunflower-04-{name}.png")
    print(json.dumps({"formal_unchanged": True, "alpha_bbox": report["alpha_bbox"]}, indent=2))


if __name__ == "__main__":
    main()
