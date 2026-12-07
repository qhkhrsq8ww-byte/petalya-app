"""
Petalya · sunflower round 2 — final repair & QA.

    python3 art/sunflower/round-2-final/build_final.py

* Reads art/sunflower/round-2/ (never writes there) and the protected originals.
* Unmodified candidates are byte-copied and hash-verified, never re-exported.
* Only one repair: the 08 main peduncle arch, warped inside an arch-only mask.
  The head, bracts, stem below the top leaf, leaves and side branch are untouched.
"""

import hashlib
import inspect
import json
import math
import shutil
import struct
import sys
from pathlib import Path

sys.dont_write_bytecode = True  # importing round 2 helpers must not write into round-2/
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
R2 = ROOT / "art" / "sunflower" / "round-2"
sys.path.insert(0, str(R2))
import build_round2 as r2  # noqa: E402

from PIL import Image, ImageChops, ImageDraw, ImageFont  # noqa: E402

OUT = HERE
ART_AT = r2.ART_AT
BG3 = {"warm paper #EDEBE3": (0xED, 0xEB, 0xE3, 255), "white #FFFFFF": (255, 255, 255, 255), "dark #252525": (0x25, 0x25, 0x25, 255)}
PAPER = BG3["warm paper #EDEBE3"]
RED, GREEN, OCHRE, INK = (157, 66, 47), (82, 116, 68), (172, 119, 36), (47, 60, 45)
NAMES = r2.NAMES


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def png_props(p):
    b = Path(p).read_bytes()[:26]
    w, h, depth, ctype = struct.unpack(">IIBB", b[16:26])
    return {"size": [w, h], "bit_depth": depth, "colour_type": {0: "Gray", 2: "RGB", 3: "Indexed", 4: "GrayA", 6: "RGBA"}[ctype]}


def font(n, bold=False):
    return r2.font(n, bold)


def label(d, xy, t, n=24, fill=INK, bold=False, anchor=None):
    d.text(xy, t, fill=fill, font=font(n, bold), anchor=anchor)


def save(img, rel):
    p = OUT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    img.save(p, optimize=True)
    return p


def on(bg, img):
    return r2.on(bg, img)


# ------------------------------------------------------------- 1. freeze check

def freeze_check():
    originals = r2.verify_originals()
    listed = {}
    for line in (R2 / "checksums" / "round-2-candidates.sha256").read_text().splitlines():
        if line.strip() and not line.startswith("#"):
            h, rel = line.split(None, 1)
            listed[rel] = h
    bad = [rel for rel, h in listed.items() if sha(ROOT / rel) != h]
    if bad:
        raise SystemExit(f"STOP: round-2 candidate changed: {bad}")
    on_disk = sorted(str(p.relative_to(ROOT)) for p in R2.rglob("*.png"))
    unlisted = [p for p in on_disk if p not in listed]
    return originals, listed, unlisted


# ------------------------------------------------------------- 2. 08 peduncle

C = (530, 385)  # centre of the arch, measured on the round-2 08 candidate (960×1280)
PHI_START, PHI_END = 182.0, 8.0  # left limb above the top-leaf petiole → entry behind the bracts
# Chosen after comparing four settings (see reports): a gentle lean of the upper left limb
# toward the head plus a moderate drop of the crest, both easing to zero at each end.
LEAN, LEAN_EXP = 8.0, (2.4, 3.6)  # px toward the head, peak at t = 0.4
DROP, DROP_EXP = 18.0, (2.2, 2.2)  # px down, peak at t = 0.5 (crest)
SHIFT = LEAN
HEAD_POLY = [(598, 330), (616, 330), (640, 300), (960, 250), (960, 760), (556, 760), (556, 400), (588, 388), (596, 366)]


def phi_of(x, y):
    a = math.degrees(math.atan2(C[1] - y, x - C[0]))
    return a if a >= -90 else a + 360


def bump(t, a, b):
    if t <= 0 or t >= 1:
        return 0.0
    peak = (a / (a + b)) ** a * (b / (a + b)) ** b
    return t ** a * (1 - t) ** b / peak


def disp(x, y):
    f = phi_of(x, y)
    if not (PHI_END < f < PHI_START):
        return 0.0, 0.0
    t = (PHI_START - f) / (PHI_START - PHI_END)
    return LEAN * bump(t, *LEAN_EXP), DROP * bump(t, *DROP_EXP)


def inverse(px, py):
    qx, qy = px, py
    for _ in range(8):  # fixed point: q + d(q) = p
        dx, dy = disp(qx, qy)
        qx, qy = px - dx, py - dy
    return qx, qy


def arch_mask():
    m = Image.new("L", (r2.W, r2.H), 0)
    d = ImageDraw.Draw(m)
    r0, r1 = 35, 112
    pts_out = [(C[0] + r1 * math.cos(math.radians(a)), C[1] - r1 * math.sin(math.radians(a))) for a in range(int(PHI_END), 183)]
    pts_in = [(C[0] + r0 * math.cos(math.radians(a)), C[1] - r0 * math.sin(math.radians(a))) for a in range(182, int(PHI_END) - 1, -1)]
    d.polygon(pts_out + pts_in, fill=255)
    return ImageChops.subtract(m, r2.polygon_mask(HEAD_POLY))


def warp(layer, box=(404, 262, 660, 400), step=4):
    mesh = []
    for y in range(box[1], box[3], step):
        for x in range(box[0], box[2], step):
            x1, y1 = x + step, y + step
            quad = (*inverse(x, y), *inverse(x, y1), *inverse(x1, y1), *inverse(x1, y))
            mesh.append(((x, y, x1, y1), quad))
    return layer.convert("RGBa").transform(layer.size, Image.MESH, mesh, resample=Image.BICUBIC).convert("RGBA")


def repair_08(before):
    from PIL import ImageFilter

    am = arch_mask()
    hm = r2.polygon_mask(HEAD_POLY)
    arch = r2.masked(before, am)
    rest = r2.masked(before, ImageChops.invert(ImageChops.lighter(am, hm)))
    head = r2.masked(before, hm)
    moved = warp(arch)
    out = rest.copy()
    out.alpha_composite(moved)
    out.alpha_composite(head)  # bracts stay in front of the peduncle, exactly as painted
    dch = ImageChops.difference(out, before).split()  # all four channels, so alpha-only changes count too
    diff = ImageChops.lighter(ImageChops.lighter(dch[0], dch[1]), ImageChops.lighter(dch[2], dch[3])).point(lambda v: 255 if v else 0)
    # Allowed: the original arch strip, and wherever the bent arch itself now lies (incl. behind bracts).
    allowed = ImageChops.lighter(am.filter(ImageFilter.MaxFilter(5)), r2.alpha_mask(moved))
    outside = ImageChops.multiply(diff, ImageChops.invert(allowed)).getbbox()
    return out, {"changed_bbox": diff.getbbox(), "pixels_changed_outside_arch_mask": outside, "arch_mask_bbox": am.getbbox()}


def unscaled_08_preview():
    """Round-2 08 with its side head but WITHOUT the 0.78 scale — evaluation only."""
    src = inspect.getsource(r2.stage08).replace("    s = 0.78\n", "    s = 1.0\n").replace("target = (451, H - 1)", "target = (437, H - 1)")
    ns = dict(vars(r2))
    exec(src, ns)
    img, _, _ = ns["stage08"]()
    return img


# ------------------------------------------------------------- helpers for boards

def phone(img, bg=PAPER):
    """Normal viewing size: the 400 × 500 pt canvas at 1 pt = 1 px, uncropped."""
    return on(bg, img).resize((400, 500), Image.LANCZOS)


def zoom(img, box, k, bg=PAPER, resample=Image.LANCZOS):
    w, h = box[2] - box[0], box[3] - box[1]
    return on(bg, img.crop(box)).resize((w * k, h * k), resample)


def board(tiles, title, rel, notes=(), gap=24, bg=PAPER, cap=22):
    rows = [tiles] if not isinstance(tiles[0], list) else tiles
    width = max(sum(t[1].width for t in r) + gap * (len(r) + 1) for r in rows)
    height = 90 + sum(max(t[1].height for t in r) + 50 for r in rows) + 40 * len(notes) + 20
    b = Image.new("RGBA", (width, height), bg)
    d = ImageDraw.Draw(b)
    label(d, (gap, 26), title, 30, bold=True)
    y = 90
    for r in rows:
        x = gap
        for caption, img in r:
            label(d, (x, y), caption, cap, fill=RED, bold=True)
            b.alpha_composite(img, (x, y + 36))
            x += img.width + gap
        y += max(t[1].height for t in r) + 50
    for i, n in enumerate(notes):
        label(d, (gap, y + i * 40), n, 22)
    return save(b, rel)


def C2F(box):  # 960×1280 stage coordinates → 1200×1500 canvas coordinates
    return (box[0] + ART_AT[0], box[1] + ART_AT[1], box[2] + ART_AT[0], box[3] + ART_AT[1])


# ------------------------------------------------------------- main

def main():
    log = {}
    originals, listed, unlisted = freeze_check()
    log["step1_freeze"] = {
        "originals_ok": all(ok for _, ok in originals),
        "round2_listed_png": len(listed),
        "round2_listed_all_match": True,
        "round2_png_not_in_list": unlisted,
    }

    # Technical baseline of every round-2 PNG.
    props = {str(p.relative_to(ROOT)): png_props(p) for p in sorted(R2.rglob("*.png"))}
    finals_r2 = {n: R2 / "final" / f"sunflower-{n:02d}-{NAMES[n]}.png" for n in NAMES}
    base = {k: v for k, v in props.items() if "/final/" in k or "/layers/" in k}
    log["step1_tech_baseline"] = sorted({(v["size"][0], v["size"][1], v["colour_type"], v["bit_depth"]) for v in base.values()})

    # Coordinate relation check: final = stage candidate placed at ART_AT.
    cand08 = Image.open(R2 / "stage-08" / "candidate-08-maturation.png").convert("RGBA")
    rel_ok = ImageChops.difference(r2.canvas(cand08), Image.open(finals_r2[8]).convert("RGBA")).getbbox() is None
    log["step1_coordinates_final_eq_canvas(stage)"] = rel_ok
    if not rel_ok:
        raise SystemExit("STOP: round-2 final 08 does not match its stage candidate placement")

    # ---- step 2: peduncle
    new08, rep = repair_08(cand08)
    log["step2_peduncle"] = {"centre": C, "drop_px": DROP, "lean_px": LEAN, "phi_range": [PHI_END, PHI_START], "settings_compared": ["round-2", "lean10/drop20 (knee on left limb)", "lean8/drop18 (chosen)", "lean6/drop20"], **rep}
    if rep["pixels_changed_outside_arch_mask"]:
        raise SystemExit("STOP: peduncle repair touched pixels outside the arch mask")
    save(cand08, "stage-08/before-08-round2-candidate.png")
    save(new08, "stage-08/final-08-maturation.png")

    # ---- final transparent PNGs: byte copies for unmodified, export for 08
    copies = []
    for n in NAMES:
        dst = OUT / "final" / f"sunflower-{n:02d}-{NAMES[n]}.png"
        dst.parent.mkdir(parents=True, exist_ok=True)
        if n == 8:
            r2.canvas(new08).save(dst, optimize=True)
        else:
            shutil.copyfile(finals_r2[n], dst)
            copies.append({"file": str(dst.relative_to(ROOT)), "source": str(finals_r2[n].relative_to(ROOT)), "sha_before": sha(finals_r2[n]), "sha_after": sha(dst)})
    finals = {n: Image.open(OUT / "final" / f"sunflower-{n:02d}-{NAMES[n]}.png").convert("RGBA") for n in NAMES}

    # ---- layers: copy 05/06/07, rebuild 08 with the round-2 partition rules
    layer_log = {}
    for n, folder in [(5, "stage-05"), (6, "stage-06-alpha"), (7, "stage-07")]:
        for p in sorted((R2 / folder / "layers").glob("*.png")):
            dst = OUT / "layers" / f"{n:02d}" / p.name
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(p, dst)
            copies.append({"file": str(dst.relative_to(ROOT)), "source": str(p.relative_to(ROOT)), "sha_before": sha(p), "sha_after": sha(dst)})
        stack = Image.new("RGBA", finals[n].size, (0, 0, 0, 0))
        for p in sorted((OUT / "layers" / f"{n:02d}").glob("*.png")):
            stack.alpha_composite(Image.open(p).convert("RGBA"))
        layer_log[f"{n:02d}"] = {"recomposites_to_final": ImageChops.difference(stack, finals[n]).getbbox() is None, "rebuilt": False}
    old_lat = Image.open(R2 / "stage-08" / "layers" / "08-lateral_branch_bud.png").getchannel("A").point(lambda v: 255 if v else 0)
    off = lambda pts: [(x + ART_AT[0], y + ART_AT[1]) for x, y in pts]  # noqa: E731
    size = finals[8].size
    parts = [
        ("lateral_branch_bud", old_lat),
        ("disk_florets_maturation", r2.polygon_mask(off([(625, 245), (812, 220), (845, 300), (775, 395), (640, 395), (600, 330)]), size)),
        ("stem_upper_and_head", r2.polygon_mask(off([(470, 20), (960, 20), (960, 470), (560, 470), (470, 300)]), size)),
    ]
    layers08, exact = r2.partition(finals[8], parts)
    for name, layer in layers08.items():
        save(layer, f"layers/08/08-{name}.png")
    layer_log["08"] = {"recomposites_to_final": exact, "rebuilt": True, "rule": "same masks as round 2 (lateral = round-2 lateral layer footprint; polygons copied from build_round2)"}
    log["layers"] = layer_log
    log["copies"] = copies
    log["copies_all_identical"] = all(c["sha_before"] == c["sha_after"] for c in copies)

    # ---- step 2 boards: peduncle before / after
    f_before, f_after = r2.canvas(cand08), finals[8]
    pz = C2F((400, 250, 700, 470))
    board(
        [("BEFORE · round 2", phone(f_before)), ("AFTER · final", phone(f_after))],
        "08 · main peduncle · normal viewing size (400 × 500 pt, uncropped)",
        "comparisons/08-peduncle-normal.png",
        ["The regular semicircle is lowered and becomes asymmetric; head, bracts, leaves and side branch are unchanged."],
    )
    board(
        [("BEFORE", zoom(f_before, pz, 3)), ("AFTER", zoom(f_after, pz, 3))],
        "08 · main peduncle · 3× detail",
        "comparisons/08-peduncle-zoom.png",
        [f"Crest lowered {DROP:.0f} px, upper left limb leaning {LEAN:.0f} px toward the head; connection to the head and the stem below the top-leaf petiole are fixed."],
    )

    # ---- step 3: main and side heads, 07 → 08
    f07 = finals[7]
    main07, main08 = C2F((470, 70, 900, 460)), C2F((500, 330, 900, 690))
    side07, side08 = C2F((140, 110, 350, 360)), C2F((150, 470, 380, 720))
    board(
        [[("07 · normal size", phone(f07)), ("08 · normal size", phone(f_after))],
         [("07 main head · 2×", zoom(f07, main07, 2)), ("08 main head · 2×", zoom(f_after, main08, 2))]],
        "07 → 08 · main head maturation",
        "comparisons/07-08-main-head.png",
        ["07: rays wilting, outer disc florets turned to achenes, centre still flowering, green bracts.",
         "08: rays dried and curled or shed, whole disc in achenes, bracts and head back golden-brown, head hanging."],
    )
    board(
        [[("07 · normal size", phone(f07)), ("08 · normal size", phone(f_after))],
         [("07 side head · 3×", zoom(f07, side07, 3)), ("08 side head · 3×", zoom(f_after, side08, 3))]],
        "07 → 08 · side head development (same head, no regression)",
        "comparisons/07-08-side-head.png",
        ["07: side head already past flowering — rays wilted, disc setting seed, bracts green.",
         "08: the same head, now hanging; bracts olive-gold, rays dry. Later and greener than the main head, never younger than in 07."],
    )

    # ---- step 4: side head legibility at normal size
    board(
        [("08 · normal size", phone(f_after)), ("08 · normal size, side head outlined", _outline(phone(f_after), (86, 236, 162, 312)))],
        "08 · side head legibility at normal viewing size",
        "comparisons/08-side-head-legibility.png",
        ["At 400 × 500 pt the side head is ≈45 pt across, in open space left of the mid-left leaf; the main head stays the dominant mass."],
    )

    # ---- step 4b: 08 scale evaluation (0.78 vs round-2 unscaled side-head variant)
    unscaled = r2.canvas(unscaled_08_preview())
    board(
        [("07 (reference)", phone(f07)), ("08 at 1.00 · evaluation only", phone(unscaled)), ("08 at 0.78 · final", phone(f_after))],
        "08 · plant scale evaluation in the same canvas",
        "comparisons/08-scale-evaluation.png",
        ["1.00: stem 66 px vs 07's 40 px and disc 285 px vs 07's 205 px — reads as a different, larger plant.",
         "0.78: stem 51 px, disc 222 px — continuous with 07. Kept; no visual gain from restoring 1.00."],
    )

    # ---- step 5: junction zooms (04 bud, 05 bud, 08 branch)
    board(
        [("04 axillary bud · 4×", zoom(finals[4], C2F((395, 360, 475, 440)), 4)),
         ("05 side bud · 2×", zoom(finals[5], C2F((150, 40, 470, 420)), 1)),
         ("08 branch at the axil · 3×", zoom(f_after, C2F((300, 420, 460, 540)), 3))],
        "Junctions · 04 axillary bud · 05 side bud · 08 branch origin",
        "comparisons/junctions-04-05-08.png",
    )

    # ---- step 6: three backgrounds for 06 and 08
    for n, crops in [(6, [(270, 300, 398, 428), (640, 520, 768, 648), (420, 120, 548, 248)]), (8, [(440, 290, 568, 418), (190, 520, 318, 648), (540, 560, 668, 688)])]:
        tiles = [[(name, phone(finals[n], bg)) for name, bg in BG3.items()]]
        for box in crops:
            tiles.append([(f"{name} · 3×", zoom(finals[n], C2F(box), 3, bg, Image.NEAREST)) for name, bg in BG3.items()])
        board(tiles, f"{n:02d} · transparency on #EDEBE3 / #FFFFFF / #252525", f"comparisons/{n:02d}-three-backgrounds.png", cap=18)

    # ---- step 7: lifecycle boards
    board([(f"{n:02d}", phone(finals[n])) for n in NAMES], "01 → 08 · normal viewing size (each 400 × 500 pt, uncropped)", "comparisons/overview-01-08-normal.png", gap=12)
    full = Image.new("RGBA", (1200 * 8, 1500), (0, 0, 0, 0))
    for i, n in enumerate(NAMES):
        full.alpha_composite(finals[n], (i * 1200, 0))
    save(full, "comparisons/overview-01-08-transparent.png")
    save(on(PAPER, full), "comparisons/overview-01-08-EDEBE3.png")
    board([(f"{n:02d}", phone(finals[n])) for n in (4, 5, 6)], "04 → 05 → 06 · side branch: axillary bud → side bud → side flower bud (normal size)", "comparisons/sequence-04-05-06-normal.png")
    board([(f"{n:02d} · 1×", zoom(finals[n], C2F(b), 1)) for n, b in [(4, (250, 250, 560, 560)), (5, (130, 20, 560, 450)), (6, (190, 280, 560, 650))]],
          "04 → 05 → 06 · side branch detail (1:1 pixels)", "comparisons/sequence-04-05-06-detail.png")
    board([(f"{n:02d}", phone(finals[n])) for n in (6, 7, 8)], "06 → 07 → 08 · normal size", "comparisons/sequence-06-07-08-normal.png")
    board([(f"{n:02d} · 1×", zoom(finals[n], C2F(b), 1)) for n, b in [(6, (150, 20, 800, 700)), (7, (130, 0, 960, 700)), (8, (60, 230, 900, 900))]],
          "06 → 07 → 08 · detail (1:1 pixels)", "comparisons/sequence-06-07-08-detail.png")
    # Two independent head timelines.
    main_tl = [("05 bud", finals[5], (440, 0, 790, 330)), ("06 open", finals[6], (330, 20, 760, 470)), ("07 seed set", finals[7], (470, 70, 900, 460)), ("08 mature", finals[8], (500, 330, 900, 690))]
    side_tl = [("04 axillary bud", finals[4], (395, 360, 475, 440)), ("05 side bud", finals[5], (180, 40, 360, 240)), ("06 side flower bud", finals[6], (215, 290, 380, 460)), ("07 side head, seed set", finals[7], (140, 110, 350, 360)), ("08 side head, maturing", finals[8], (150, 470, 380, 720))]
    def fit(img, box, h=300):
        c = on(PAPER, img.crop(C2F(box)))
        return c.resize((round(c.width * h / c.height), h), Image.LANCZOS)
    board([[(c, fit(i, b)) for c, i, b in main_tl], [(c, fit(i, b)) for c, i, b in side_tl]],
          "Two head timelines · main (top) and side (bottom) · each continuous, offset in time", "comparisons/head-timelines.png",
          ["Crops are scaled to equal height for reading the state, not the size. Each row only ever moves forward."])

    # ---- step 8: hashes and tech report
    final_files = sorted(p for p in OUT.rglob("*.png"))
    final_props = {str(p.relative_to(ROOT)): png_props(p) for p in final_files}
    diffs = []
    for n in NAMES:
        a = props[str(finals_r2[n].relative_to(ROOT))]
        b = final_props[f"art/sunflower/round-2-final/final/sunflower-{n:02d}-{NAMES[n]}.png"]
        diffs.append({"stage": f"{n:02d}", "round2": a, "final": b, "identical_properties": a == b})
    for n, folder in [(8, "stage-08")]:
        for p in sorted((R2 / folder / "layers").glob("*.png")):
            a = props[str(p.relative_to(ROOT))]
            b = final_props[f"art/sunflower/round-2-final/layers/08/{p.name}"]
            diffs.append({"layer": p.name, "round2": a, "final": b, "identical_properties": a == b})
    log["tech_diff"] = diffs
    log["tech_all_identical"] = all(d["identical_properties"] for d in diffs)

    ck = OUT / "checksums"
    ck.mkdir(exist_ok=True)
    (ck / "1-originals.sha256").write_text("".join(f"{sha(ROOT / rel)}  {rel}\n" for rel, _ in originals))
    (ck / "2-round-2-candidates.sha256").write_text("".join(f"{sha(p)}  {p.relative_to(ROOT)}\n" for p in sorted(R2.rglob("*")) if p.is_file()))
    (ck / "3-round-2-final.sha256").write_text("".join(f"{sha(p)}  {p.relative_to(ROOT)}\n" for p in final_files))
    log["originals_ok_after"] = all(ok for _, ok in r2.verify_originals())
    log["round2_unchanged_after"] = all(sha(ROOT / rel) == h for rel, h in listed.items())
    log["sha"] = {
        "08_round2_final": sha(finals_r2[8]),
        "08_final": sha(OUT / "final" / "sunflower-08-maturation.png"),
        "08_stage_before": sha(OUT / "stage-08/before-08-round2-candidate.png"),
        "08_stage_after": sha(OUT / "stage-08/final-08-maturation.png"),
    }
    (OUT / "reports").mkdir(exist_ok=True)
    write_tables(log, originals, finals_r2, final_files, final_props)
    (OUT / "reports" / "final-build-log.json").write_text(json.dumps(log, indent=2, ensure_ascii=False, default=list))
    print(json.dumps({k: log[k] for k in ["step1_freeze", "step1_tech_baseline", "step2_peduncle", "layers", "copies_all_identical", "tech_all_identical", "originals_ok_after", "round2_unchanged_after"]}, indent=1, default=list))


def write_tables(log, originals, finals_r2, final_files, final_props):
    L = ["# 三版本 SHA-256 追溯表", "", "由 `build_final.py` 根据实际文件生成。", "", "## 1. 原始冻结素材（执行前后一致）", "", "| 文件 | SHA-256 | 状态 |", "|---|---|---|"]
    for rel, ok in originals:
        L.append(f"| `{rel}` | `{sha(ROOT / rel)}` | {'未修改' if ok else '不一致'} |")
    L += ["", "## 2. 01–08 透明 PNG：第二轮候选 → 本轮最终", "", "| 阶段 | 第二轮候选 SHA-256 | 本轮最终 SHA-256 | 状态 |", "|---|---|---|---|"]
    for n in NAMES:
        a = sha(finals_r2[n])
        b = sha(OUT / "final" / f"sunflower-{n:02d}-{NAMES[n]}.png")
        L.append(f"| {n:02d} | `{a}` | `{b}` | {'检查通过，未修改（字节复制）' if a == b else '已修改：主花序梗'} |")
    L += ["", "## 3. 分层素材", "", "| 文件 | 第二轮 SHA-256 | 本轮 SHA-256 | 状态 |", "|---|---|---|---|"]
    for c in log["copies"]:
        if "/layers/" in c["file"]:
            L.append(f"| `{Path(c['file']).name}` | `{c['sha_before']}` | `{c['sha_after']}` | 检查通过，未修改（字节复制） |")
    for p in sorted((R2 / "stage-08" / "layers").glob("*.png")):
        L.append(f"| `{p.name}` | `{sha(p)}` | `{sha(OUT / 'layers' / '08' / p.name)}` | 按第二轮规则重建（08 已修改） |")
    L += ["", "## 4. 08 修改前后（960 × 1280 工作画布）", "", f"- 修改前（第二轮候选副本）：`{log['sha']['08_stage_before']}`", f"- 修改后：`{log['sha']['08_stage_after']}`", "",
          "完整清单：`checksums/1-originals.sha256`、`2-round-2-candidates.sha256`、`3-round-2-final.sha256`。"]
    (OUT / "reports" / "hash-trace.md").write_text("\n".join(L) + "\n")
    M = ["# 文件清单与技术属性", "", "| 文件 | 尺寸 | 颜色类型 | 位深 |", "|---|---|---|---|"]
    for f in final_files:
        pr = final_props[str(f.relative_to(ROOT))]
        M.append(f"| `{f.relative_to(OUT)}` | {pr['size'][0]} × {pr['size'][1]} | {pr['colour_type']} | {pr['bit_depth']} |")
    M += ["", "## 与第二轮候选的技术属性对比", "", "| 对象 | 第二轮 | 本轮 | 一致 |", "|---|---|---|---|"]
    for d in log["tech_diff"]:
        name = d.get("stage") or d.get("layer")
        fmt = lambda x: f"{x['size'][0]}×{x['size'][1]} {x['colour_type']} {x['bit_depth']}-bit"  # noqa: E731
        M.append(f"| {name} | {fmt(d['round2'])} | {fmt(d['final'])} | {'是' if d['identical_properties'] else '否'} |")
    (OUT / "reports" / "file-manifest.md").write_text("\n".join(M) + "\n")


def _outline(img, box):
    out = img.copy()
    d = ImageDraw.Draw(out)
    d.ellipse(box, outline=RED, width=2)
    return out


if __name__ == "__main__":
    main()
