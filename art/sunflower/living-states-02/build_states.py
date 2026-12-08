"""Sunflower stage 02 · Emergence · three living states.

The external AI candidates under source/ are motion references only. Final
states are rebuilt exclusively from the approved stage-02 painting's pixels:
the two cotyledons turn about their original node while the central true-leaf
bud and main stem retain the approved painting.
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
SOURCE = HERE / "source"
FINAL = HERE / "final"
PUBLIC = ROOT / "public/assets"
FORMAL = PUBLIC / "sunflower-02-emergence.png"
W, H = 1200, 1500
PAPER = (237, 235, 227)
NODE = (627, 1022)
BASE = (575, 1499)

LEAVES = {
    "left": [(340, 870), (620, 870), (642, 1010), (622, 1080), (555, 1080), (340, 1080)],
    "right": [(620, 880), (940, 880), (940, 1110), (650, 1110), (610, 1050)],
}

# Kept still and painted last so leaf bases stay tucked naturally into the node.
CORE = [(626, 950), (647, 970), (654, 995), (650, 1024), (656, 1052), (645, 1080), (609, 1073), (601, 1042), (597, 1010), (603, 978)]

POSES = {
    "flourishing": {
        "left": {"angle": 14, "scale": 1.045},
        "right": {"angle": -14, "scale": 1.045},
        "lean": -0.4,
        "mood": {"saturation": 1.08, "brightness": 1.025, "contrast": 1.02, "balance": (1.025, 1.012, 0.98)},
    },
    "resting": {
        "left": {"angle": -4, "scale": 0.99},
        "right": {"angle": 22, "scale": 0.975},
        "lean": 1.4,
        "mood": {"saturation": 0.90, "brightness": 0.99, "contrast": 0.97, "balance": (0.99, 1.0, 1.02)},
    },
}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def poly_mask(points):
    mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask).polygon(points, fill=255)
    return mask


def transform_about(image, pivot, angle, scale=1.0):
    """Affine transform about a fixed node; positive angles turn clockwise."""
    cx, cy = pivot
    rad = math.radians(angle)
    c, s = math.cos(rad) / scale, math.sin(rad) / scale
    inverse = (c, s, cx - c * cx - s * cy, -s, c, cy + s * cx - c * cy)
    return image.transform((W, H), Image.AFFINE, inverse, resample=Image.Resampling.BICUBIC)


def smoothstep(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def warp_leaf(image, pivot, angle, scale=1.0, inner=40.0, width=140.0, cell=8):
    """Turn a cotyledon progressively: its node stays fixed and the blade reaches
    the full requested turn away from the central bud."""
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
    core_mask = ImageChops.multiply(poly_mask(CORE), alpha)
    leaf_masks = {}
    claimed = Image.new("L", (W, H), 0)
    for name, polygon in LEAVES.items():
        mask = ImageChops.multiply(poly_mask(polygon), alpha)
        mask = ImageChops.subtract(mask, core_mask)
        leaf_masks[name] = mask
        claimed = ImageChops.lighter(claimed, mask)
    base_mask = ImageChops.subtract(alpha, claimed)
    base = source.copy()
    base.putalpha(base_mask)
    core = source.copy()
    core.putalpha(core_mask)
    leaves = {}
    for name, mask in leaf_masks.items():
        layer = source.copy()
        layer.putalpha(mask)
        leaves[name] = layer
    return base, core, leaves


def mood(image, spec):
    alpha = image.getchannel("A")
    rgb = ImageEnhance.Color(image.convert("RGB")).enhance(spec["saturation"])
    rgb = ImageEnhance.Brightness(rgb).enhance(spec["brightness"])
    rgb = ImageEnhance.Contrast(rgb).enhance(spec["contrast"])
    channels = [channel.point(lambda v, k=k: max(0, min(255, round(v * k)))) for channel, k in zip(rgb.split(), spec["balance"])]
    return Image.merge("RGBA", (*channels, alpha))


def pose(base, core, leaves, spec):
    image = base.copy()
    for name in ("left", "right"):
        p = spec[name]
        image = Image.alpha_composite(image, warp_leaf(leaves[name], NODE, p["angle"], p["scale"]))
    image = Image.alpha_composite(image, core)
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
    out.save(FINAL / "sunflower-02-three-states.png", optimize=True)


def main():
    FINAL.mkdir(parents=True, exist_ok=True)
    formal_sha = sha(FORMAL)
    source = Image.open(FORMAL).convert("RGBA")
    base, core, leaves = split(source)
    states = {"poised": source}
    for name, spec in POSES.items():
        states[name] = pose(base, core, leaves, spec)
    for name, image in states.items():
        path = FINAL / f"sunflower-02-{name}.png"
        if name == "poised":
            shutil.copyfile(FORMAL, path)
        else:
            image.save(path, optimize=True)
        paper(image).save(FINAL / f"sunflower-02-{name}-paper.png", optimize=True)
    board(states)
    if sha(FORMAL) != formal_sha:
        raise SystemExit("formal 02 changed")
    references = {
        p.name: {"sha256": sha(p), "format": Image.open(p).format, "mode": Image.open(p).mode, "size": list(Image.open(p).size)}
        for p in sorted(SOURCE.iterdir())
        if p.is_file()
    }
    report = {
        "formal": str(FORMAL.relative_to(ROOT)),
        "formal_sha256_before": formal_sha,
        "formal_sha256_after": sha(FORMAL),
        "method": "approved painting pixels only; external AI files are motion references",
        "node": list(NODE),
        "base_anchor": list(BASE),
        "parts": ["left cotyledon", "right cotyledon", "central true-leaf bud + main stem"],
        "parameters": POSES,
        "references": references,
        "alpha_bbox": {name: list(image.getchannel("A").getbbox()) for name, image in states.items()},
        "outputs": {p.name: sha(p) for p in sorted(FINAL.glob("*.png"))},
    }
    (FINAL / "build-log.json").write_text(json.dumps(report, indent=2) + "\n")
    for name in ("flourishing", "resting"):
        shutil.copyfile(FINAL / f"sunflower-02-{name}.png", PUBLIC / f"sunflower-02-{name}.png")
    print(json.dumps({"formal_unchanged": True, "alpha_bbox": report["alpha_bbox"]}, indent=2))


if __name__ == "__main__":
    main()
