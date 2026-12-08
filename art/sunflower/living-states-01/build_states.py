"""Stage 01 living states, rebuilt only from the approved germination painting."""

import hashlib
import json
import math
import shutil
import sys
from pathlib import Path

sys.dont_write_bytecode = True

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
PUBLIC = ROOT / "public/assets"
FINAL = HERE / "final"
FORMAL = PUBLIC / "sunflower-01-germination.png"
W, H = 1200, 1500
PAPER = (237, 235, 227)
ANCHOR = (615, 772)

STATES = {
    "flourishing": {"straighten": 0.42, "reach": 1.035, "sway": -8},
    "resting": {"straighten": -0.34, "reach": 0.965, "sway": 18},
}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def smoothstep(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def root_pose(image, spec, cell=8):
    ax, ay = ANCHOR

    def forward(x, y):
        if y <= ay - 26:
            return x, y
        depth = max(0.0, y - ay)
        w = smoothstep(depth / 420)
        # Pull the existing S-curve toward or away from its anchor line. The
        # fade at the seed opening keeps the shell/radicle join continuous.
        centre = ax + 28 * math.sin(min(1.0, depth / 470) * math.pi)
        nx = x + (centre - x) * spec["straighten"] * w + spec["sway"] * w
        ny = ay + (y - ay) * (1 + (spec["reach"] - 1) * w)
        return nx, ny

    def inverse(x, y):
        qx, qy = x, y
        for _ in range(14):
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


def board(states):
    cell, gap = (400, 500), 32
    out = Image.new("RGB", (cell[0] * 3 + gap * 4, 580), (228, 225, 216))
    draw = ImageDraw.Draw(out)
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 18)
    for i, name in enumerate(("flourishing", "poised", "resting")):
        x = gap + i * (cell[0] + gap)
        out.paste(paper(states[name]).resize(cell, Image.Resampling.LANCZOS), (x, 24))
        draw.text((x + cell[0] // 2, 548), name.title(), font=font, fill=(58, 62, 50), anchor="mm")
    out.save(FINAL / "sunflower-01-three-states.png", optimize=True)


def main():
    FINAL.mkdir(parents=True, exist_ok=True)
    before = sha(FORMAL)
    source = Image.open(FORMAL).convert("RGBA")
    states = {"poised": source}
    states.update({name: root_pose(source, spec) for name, spec in STATES.items()})
    for name, image in states.items():
        path = FINAL / f"sunflower-01-{name}.png"
        if name == "poised":
            shutil.copyfile(FORMAL, path)
        else:
            image.save(path, optimize=True)
            shutil.copyfile(path, PUBLIC / path.name)
        paper(image).save(FINAL / f"sunflower-01-{name}-paper.png", optimize=True)
    board(states)
    if sha(FORMAL) != before:
        raise SystemExit("formal 01 changed")
    report = {
        "formal": str(FORMAL.relative_to(ROOT)),
        "formal_sha256": before,
        "method": "approved painting pixels only · continuous root mesh · fixed seed coat",
        "anchor": list(ANCHOR),
        "parameters": STATES,
        "alpha_bbox": {name: list(image.getchannel("A").getbbox()) for name, image in states.items()},
        "outputs": {p.name: sha(p) for p in sorted(FINAL.glob("*.png"))},
    }
    (FINAL / "build-log.json").write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps(report["alpha_bbox"], indent=2))


if __name__ == "__main__":
    main()
