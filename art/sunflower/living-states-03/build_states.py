"""Sunflower stage 03 · Leaf Development · three living states.

Only pixels from the approved stage-03 painting are used. Leaves move about
their original nodes; no leaf is added, removed, generated or redrawn.
"""

import hashlib
import json
import math
import shutil
import sys
from pathlib import Path

sys.dont_write_bytecode = True

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SOURCE = ROOT / "public/assets/sunflower-03-leaves.png"
OUT = HERE / "final"
PUBLIC = ROOT / "public/assets"
W, H = 1200, 1500
PAPER = (237, 235, 227)

# Back-to-front polygons. Each includes the leaf blade and its petiole up to the
# node. Coordinates are on the approved 1200×1500 canvas.
LEAVES = {
    "cotyledon_l": {
        "pivot": (583, 1274),
        "poly": [(583, 1285), (558, 1262), (450, 1230), (450, 1175), (540, 1180), (580, 1248)],
    },
    "cotyledon_r": {
        "pivot": (583, 1274),
        "poly": [(583, 1285), (592, 1248), (630, 1180), (705, 1175), (710, 1235), (610, 1265)],
    },
    "lower_l": {
        "pivot": (584, 1004),
        "poly": [(584, 985), (535, 900), (350, 885), (285, 955), (285, 1170), (460, 1145), (550, 1075), (584, 1025)],
    },
    "lower_r": {
        "pivot": (586, 1004),
        "poly": [(586, 985), (635, 900), (820, 890), (885, 955), (885, 1160), (710, 1140), (620, 1070), (586, 1025)],
    },
    "middle_l": {
        "pivot": (585, 839),
        "poly": [(585, 825), (530, 710), (390, 700), (330, 765), (340, 850), (500, 870), (585, 855)],
    },
    "middle_r": {
        "pivot": (588, 839),
        "poly": [(588, 825), (640, 710), (775, 710), (825, 765), (825, 850), (665, 870), (588, 855)],
    },
    "top_l": {
        "pivot": (585, 737),
        "poly": [(585, 750), (545, 620), (450, 620), (450, 700), (540, 755)],
    },
    "top_r": {
        "pivot": (587, 737),
        "poly": [(587, 750), (625, 620), (730, 610), (730, 700), (635, 755)],
    },
}

POSES = {
    "flourishing": {
        "angles": {"cotyledon_l": 3, "cotyledon_r": -3, "lower_l": 11, "lower_r": -11, "middle_l": 9, "middle_r": -9, "top_l": 7, "top_r": -7},
        "scales": {"lower_l": 1.035, "lower_r": 1.035, "middle_l": 1.025, "middle_r": 1.025, "top_l": 1.02, "top_r": 1.02},
        "lean": -0.6,
        "mood": {"saturation": 1.08, "brightness": 1.025, "contrast": 1.025, "balance": (1.025, 1.012, 0.98)},
    },
    "resting": {
        "angles": {"cotyledon_l": -2, "cotyledon_r": -4, "lower_l": -7, "lower_r": -2, "middle_l": 4, "middle_r": 8, "top_l": -3, "top_r": -7},
        "scales": {"lower_l": 0.985, "lower_r": 0.98, "middle_l": 0.99, "middle_r": 0.975, "top_l": 0.99, "top_r": 0.985},
        "lean": 1.2,
        "mood": {"saturation": 0.88, "brightness": 0.985, "contrast": 0.96, "balance": (0.985, 1.0, 1.02)},
    },
}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def poly_mask(points):
    out = Image.new("L", (W, H), 0)
    ImageDraw.Draw(out).polygon(points, fill=255)
    return out


def transform_about(image, pivot, angle, scale=1.0):
    """Affine transform around one fixed node; positive angle is clockwise."""
    cx, cy = pivot
    rad = math.radians(angle)
    c, s = math.cos(rad) / scale, math.sin(rad) / scale
    # PIL asks for output -> input.
    data = (c, s, cx - c * cx - s * cy, -s, c, cy + s * cx - c * cy)
    return image.transform((W, H), Image.AFFINE, data, resample=Image.Resampling.BICUBIC)


def fill_node(base, pivot):
    """Continue the stem under a leaf's tiny attachment area using nearby stem paint."""
    x, y = pivot
    src = base.crop((x - 5, y + 8, x + 6, y + 25)).resize((12, 32), Image.Resampling.BICUBIC)
    mask = Image.new("L", (12, 32), 0)
    ImageDraw.Draw(mask).ellipse((1, 1, 10, 29), fill=220)
    base.paste(src, (x - 6, y - 15), mask)


def layers(source):
    alpha = source.getchannel("A")
    masks = {}
    claimed = Image.new("L", (W, H), 0)
    # Front-most later leaves win where polygons touch.
    for name, leaf in LEAVES.items():
        mask = ImageChops.multiply(poly_mask(leaf["poly"]), alpha)
        masks[name] = mask
        claimed = ImageChops.lighter(claimed, mask)
    base_mask = ImageChops.subtract(alpha, claimed)
    base = source.copy()
    base.putalpha(base_mask)
    for leaf in LEAVES.values():
        fill_node(base, leaf["pivot"])
    result = {}
    for name, mask in masks.items():
        layer = source.copy()
        layer.putalpha(mask)
        result[name] = layer
    return base, result, masks


def mood(image, spec):
    alpha = image.getchannel("A")
    rgb = image.convert("RGB")
    rgb = ImageEnhance.Color(rgb).enhance(spec["saturation"])
    rgb = ImageEnhance.Brightness(rgb).enhance(spec["brightness"])
    rgb = ImageEnhance.Contrast(rgb).enhance(spec["contrast"])
    channels = [c.point(lambda v, k=k: max(0, min(255, round(v * k)))) for c, k in zip(rgb.split(), spec["balance"])]
    return Image.merge("RGBA", (*channels, alpha))


def pose(source, base, leaf_layers, spec):
    image = base
    for name, leaf in LEAVES.items():
        layer = transform_about(leaf_layers[name], leaf["pivot"], spec["angles"][name], spec["scales"].get(name, 1.0))
        image = Image.alpha_composite(image, layer)
    if spec["lean"]:
        image = transform_about(image, (583, 1498), spec["lean"])
    return mood(image, spec["mood"])


def on_paper(image):
    paper = Image.new("RGBA", (W, H), PAPER + (255,))
    return Image.alpha_composite(paper, image).convert("RGB")


def board(states):
    cell = (480, 600)
    gap = 32
    out = Image.new("RGB", (gap * 4 + cell[0] * 3, 690), (228, 225, 216))
    draw = ImageDraw.Draw(out)
    labels = [("flourishing", "Flourishing"), ("poised", "Poised"), ("resting", "Resting")]
    for i, (key, label) in enumerate(labels):
        x = gap + i * (cell[0] + gap)
        out.paste(on_paper(states[key]).resize(cell, Image.Resampling.LANCZOS), (x, 32))
        draw.text((x + cell[0] // 2, 654), label, fill=(58, 62, 50), anchor="mm")
    out.save(OUT / "sunflower-03-three-states.png", optimize=True)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    source_sha = sha(SOURCE)
    source = Image.open(SOURCE).convert("RGBA")
    base, leaf_layers, masks = layers(source)
    states = {"poised": source}
    for name, spec in POSES.items():
        states[name] = pose(source, base.copy(), leaf_layers, spec)
    for name, image in states.items():
        image.save(OUT / f"sunflower-03-{name}.png", optimize=True)
        on_paper(image).save(OUT / f"sunflower-03-{name}-paper.png", optimize=True)
    board(states)
    report = {
        "source": str(SOURCE.relative_to(ROOT)),
        "source_sha256": source_sha,
        "source_after_sha256": sha(SOURCE),
        "size": list(source.size),
        "alpha_bbox": {name: image.getchannel("A").getbbox() for name, image in states.items()},
        "parts": list(LEAVES),
        "parameters": POSES,
        "outputs": {p.name: sha(p) for p in sorted(OUT.glob("*.png"))},
    }
    (OUT / "build-log.json").write_text(json.dumps(report, indent=2) + "\n")
    if report["source_sha256"] != report["source_after_sha256"]:
        raise SystemExit("source changed")
    for posture in ("flourishing", "resting"):
        shutil.copyfile(OUT / f"sunflower-03-{posture}.png", PUBLIC / f"sunflower-03-{posture}.png")
    print(json.dumps({"source_unchanged": True, "alpha_bbox": report["alpha_bbox"]}, indent=2))


if __name__ == "__main__":
    main()
