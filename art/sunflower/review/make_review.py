"""
Build Petalya's sunflower continuity review boards without modifying source art.

Outputs:
  sunflower-8-stage-structure.png  — eight 400×500 pt logical canvases at 3×
  sunflower-identity-anchors.png  — frozen 06 reference plus 04–08 inheritance trace

The script reads existing transparent display assets only. It never writes into
art/sunflower/source or public/assets.
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[3]
ASSETS = ROOT / "public" / "assets"
HERE = Path(__file__).resolve().parent

STAGES = [
    ("01", "GERMINATION", "sunflower-01-germination.webp"),
    ("02", "EMERGENCE", "sunflower-02-emergence.webp"),
    ("03", "LEAF DEVELOPMENT", "sunflower-03-leaves.webp"),
    ("04", "STEM ELONGATION", "sunflower-04-stem.webp"),
    ("05", "BUD FORMATION", "sunflower-05-bud.webp"),
    ("06", "BLOOMING · FROZEN MASTER", "sunflower-cutout.webp"),
    ("07", "SEED DEVELOPMENT", "sunflower-07-seed.webp"),
    ("08", "MATURATION", "sunflower-08-maturation.webp"),
]

INK = (47, 60, 45, 255)
OCHRE = (172, 119, 36, 255)
GREEN = (82, 116, 68, 255)
RED = (157, 66, 47, 255)
HAIRLINE = (47, 60, 45, 88)
FONT_PATH = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    path = (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
        if bold
        else FONT_PATH
    )
    return ImageFont.truetype(path, size)


def load(name: str) -> Image.Image:
    return Image.open(ASSETS / name).convert("RGBA")


def arrow(draw: ImageDraw.ImageDraw, a, b, color, width=8, head=22):
    draw.line((a, b), fill=color, width=width)
    x1, y1 = a
    x2, y2 = b
    dx, dy = x2 - x1, y2 - y1
    length = max((dx * dx + dy * dy) ** 0.5, 1)
    ux, uy = dx / length, dy / length
    px, py = -uy, ux
    p1 = (x2 - ux * head + px * head * 0.48, y2 - uy * head + py * head * 0.48)
    p2 = (x2 - ux * head - px * head * 0.48, y2 - uy * head - py * head * 0.48)
    draw.polygon((b, p1, p2), fill=color)


def label(draw, xy, text, *, fill=INK, size=28, bold=False, anchor=None):
    draw.text(xy, text, fill=fill, font=font(size, bold), anchor=anchor)


def build_structure_board():
    # One stage = 400×500 pt at 3×. The full 8-stage strip is 3200×500 pt.
    cell_w, cell_h = 1200, 1500
    board = Image.new("RGBA", (cell_w * 8, cell_h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(board)

    # Existing art is 960×1280. Keeping it at 1:1 leaves 220 px (14.7%) above
    # adult plants and preserves real size differences between younger stages.
    art_x, art_y = 120, 220
    for index, (number, name, filename) in enumerate(STAGES):
        x = index * cell_w
        board.alpha_composite(load(filename), (x + art_x, art_y))
        label(draw, (x + 56, 48), number, size=42, bold=True)
        label(draw, (x + 56, 105), name, size=25)
        draw.line(
            (x + 56, cell_h - 2, x + cell_w - 56, cell_h - 2),
            fill=HAIRLINE,
            width=3,
        )
        # The 15% adult top-space reference is a guide, not a crop or scale target.
        if index >= 3:
            draw.line(
                (x + 56, art_y, x + cell_w - 56, art_y),
                fill=(172, 119, 36, 92),
                width=2,
            )

    board.save(HERE / "sunflower-8-stage-structure.png", optimize=True)


def number_marker(draw, n, point, text, color=OCHRE, dx=42, dy=-42):
    x, y = point
    draw.ellipse((x - 13, y - 13, x + 13, y + 13), fill=color)
    draw.line((x, y, x + dx, y + dy), fill=color, width=5)
    bx, by = x + dx, y + dy
    draw.ellipse((bx - 22, by - 22, bx + 22, by + 22), fill=(255, 252, 241, 255), outline=color, width=4)
    label(draw, (bx, by), str(n), fill=color, size=24, bold=True, anchor="mm")
    label(draw, (bx + 34, by), text, fill=INK, size=22, anchor="lm")


def build_anchor_board():
    width, height = 6000, 3000
    board = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(board)

    label(draw, (80, 54), "PETALYA · SUNFLOWER IDENTITY ANCHORS", size=48, bold=True)
    label(draw, (80, 120), "06 BLOOMING IS THE FROZEN STRUCTURAL MASTER", fill=OCHRE, size=28, bold=True)

    # Frozen 06 at 1.75×. Coordinates below are measured in its original
    # 960×1280 canvas and transformed by this single matrix.
    scale = 1.75
    ox, oy = 120, 250
    master = load("sunflower-cutout.webp").resize(
        (round(960 * scale), round(1280 * scale)), Image.Resampling.LANCZOS
    )
    board.alpha_composite(master, (ox, oy))

    def p(x, y):
        return (round(ox + x * scale), round(oy + y * scale))

    # Nine identity anchors measured on the frozen 06 master.
    number_marker(draw, 1, p(454, 1268), "stem base", dx=-120, dy=-25)
    arrow(draw, p(454, 1225), p(471, 430), GREEN, width=8, head=28)
    number_marker(draw, 2, p(463, 790), "main growth axis", color=GREEN, dx=-220, dy=-20)

    # Anchor 3 uses three persistent lower/middle leaf directions rather than
    # implying that every leaf remains visible through senescence.
    arrow(draw, p(447, 1024), p(331, 1050), GREEN, width=6, head=20)
    arrow(draw, p(463, 906), p(624, 930), GREEN, width=6, head=20)
    arrow(draw, p(448, 681), p(260, 687), GREEN, width=6, head=20)
    number_marker(draw, 3, p(447, 1024), "stable lower leaf directions", color=GREEN, dx=-260, dy=70)

    # Main nodes: lower pair, middle pair and the upper branching node.
    for node in [(452, 1035), (460, 852), (451, 655), (445, 570)]:
        x, y = p(*node)
        draw.line((x - 24, y, x + 24, y), fill=GREEN, width=7)
    number_marker(draw, 4, p(460, 852), "principal node spacing", color=GREEN, dx=90, dy=25)

    number_marker(draw, 5, p(443, 573), "left branch origin", color=RED, dx=-205, dy=20)
    arrow(draw, p(443, 573), p(306, 375), RED, width=9, head=28)
    number_marker(draw, 6, p(306, 375), "left secondary bud + direction", color=RED, dx=-170, dy=-75)

    number_marker(draw, 7, p(548, 245), "main disc centre", dx=150, dy=-15)
    cx, cy = p(548, 245)
    radius = round(103 * scale)
    draw.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), outline=OCHRE, width=7)
    draw.line((cx - radius, cy, cx + radius, cy), fill=OCHRE, width=5)
    number_marker(draw, 8, p(651, 245), "disc diameter ≈ 206 px; ≈ 8× stem", dx=95, dy=90)
    number_marker(draw, 9, p(480, 399), "neck / head connection", dx=135, dy=35)

    # 04–08 inheritance trace, each using the same unscaled source canvas
    # transformed identically. No plant is stretched to fill its panel.
    trace_x0, trace_y = 2020, 620
    panel_w = 760
    trace_scale = 0.72
    trace = [
        ("04", "sunflower-04-stem.webp", None, "branch precursor absent"),
        ("05", "sunflower-05-bud.webp", None, "secondary bud absent"),
        ("06", "sunflower-cutout.webp", (443, 573, 306, 375), "identity feature established"),
        ("07", "sunflower-07-seed.webp", (466, 498, 257, 213), "branch retained; geometry shifts"),
        ("08", "sunflower-08-maturation.webp", None, "secondary branch disappears"),
    ]
    label(draw, (trace_x0, 260), "LEFT BRANCH INHERITANCE · 04 → 08", fill=RED, size=34, bold=True)
    for i, (number, filename, branch, note) in enumerate(trace):
        x = trace_x0 + i * panel_w
        im = load(filename).resize(
            (round(960 * trace_scale), round(1280 * trace_scale)),
            Image.Resampling.LANCZOS,
        )
        board.alpha_composite(im, (x, trace_y))
        label(draw, (x + 14, trace_y - 52), number, size=32, bold=True)
        label(draw, (x + 14, trace_y + 955), note, fill=RED if branch is None else INK, size=20)
        if branch:
            x1, y1, x2, y2 = branch
            arrow(
                draw,
                (x + x1 * trace_scale, trace_y + y1 * trace_scale),
                (x + x2 * trace_scale, trace_y + y2 * trace_scale),
                RED,
                width=6,
                head=20,
            )
        else:
            # Expected upper-left axillary zone, deliberately marked as missing.
            zone_x, zone_y = x + 330, trace_y + 390
            draw.ellipse(
                (zone_x - 55, zone_y - 55, zone_x + 55, zone_y + 55),
                outline=RED,
                width=5,
            )
            draw.line((zone_x - 38, zone_y - 38, zone_x + 38, zone_y + 38), fill=RED, width=5)
            draw.line((zone_x + 38, zone_y - 38, zone_x - 38, zone_y + 38), fill=RED, width=5)

    # Compact status summary on the lower right.
    sx, sy = 2050, 1810
    label(draw, (sx, sy), "STRUCTURAL VERDICT", size=34, bold=True)
    verdicts = [
        ("01→02", "plausible germination-to-emergence"),
        ("02→03", "cotyledon-to-true-leaf transition reads clearly"),
        ("03→04", "axis continues; exact node/leaf identity weakens"),
        ("04→05→06", "major break: left branch appears only in 06"),
        ("06→07→08", "07 inherits it; 08 loses it completely"),
    ]
    for i, (span, text) in enumerate(verdicts):
        y = sy + 70 + i * 68
        label(draw, (sx, y), span, fill=OCHRE, size=25, bold=True)
        label(draw, (sx + 210, y), text, size=25)

    label(draw, (sx, sy + 460), "RED = continuity break / required inheritance", fill=RED, size=24, bold=True)
    label(draw, (sx, sy + 505), "GREEN = retained axis, node or leaf-direction logic", fill=GREEN, size=24, bold=True)
    label(draw, (sx, sy + 550), "OCHRE = measured identity anchor on frozen 06", fill=OCHRE, size=24, bold=True)
    board.save(HERE / "sunflower-identity-anchors.png", optimize=True)


if __name__ == "__main__":
    HERE.mkdir(parents=True, exist_ok=True)
    build_structure_board()
    build_anchor_board()
    print("Review boards written to", HERE)
