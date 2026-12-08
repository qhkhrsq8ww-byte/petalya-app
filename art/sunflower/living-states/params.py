"""Pose and mood per state. Angles in degrees.
Leaves have two joints: `spread` opens (+) or closes (-) the petiole at its node;
`lift` raises (+) or lets fall (-) the blade at the petiole tip; `curl` bends the
blade's far end (deg per 100 px past rb); `turn` < 1 narrows a blade as if turned
a little edge-on, > 1 spreads it flat; `scale` grows the blade from its base."""

ROUND_1 = {
    # 喜 · 奋发: leaves lifted toward the horizontal and opened outward, blades fuller
    # and flatter, side branch reaching out, neck lengthened so the head rides higher.
    "flourishing": {
        "leaves": {
            "L4": {"spread": 6, "lift": 22, "curl": 3, "scale": 1.07, "turn": 1.05},
            "L5": {"spread": 6, "lift": 22, "curl": 3, "scale": 1.07, "turn": 1.05},
            "L6": {"spread": 2, "lift": 6, "curl": 2, "scale": 1.03},
            "R1": {"spread": 5, "lift": 9, "curl": 2, "scale": 1.05},
            "R2": {"spread": 6, "lift": 20, "curl": 3, "scale": 1.07, "turn": 1.05},
            "R3": {"spread": 6, "lift": 22, "curl": 3, "scale": 1.07, "turn": 1.05},
            "R4": {"spread": 5, "lift": 16, "curl": 3, "scale": 1.06, "turn": 1.04},
            "R5": {"spread": 4, "lift": 14, "curl": 2, "scale": 1.05},
        },
        "branch": {"angle": -8, "curl": 5, "rb": 120, "scale": 1.07},
        "head": {"angle": -3, "r0": 150, "scale": 1.04, "expand": 1.08, "droop": -4},
        "mood": {"saturation": 1.10, "brightness": 1.03, "contrast": 1.05, "warm_light": 0.20},
    },
    # 舒展: the approved painting itself.
    "poised": {},
    # 丧 · 凌乱: order loosens. Leaves fall, lift, turn or bend unevenly (never all
    # down): of the three big leaves one lets go (L4), one twists a little edge-on and
    # bends at the tip (R2), one rises (R4). The side branch leans away, the head bows
    # a little, rays fall out of rhythm.
    "resting": {
        "leaves": {
            "L4": {"spread": 5, "lift": -7, "curl": -4, "turn": 0.88},
            "L5": {"spread": -6, "lift": 4, "curl": -3, "turn": 0.8},
            "L6": {"spread": 2, "lift": 3, "curl": -5},
            "R1": {"spread": 3, "lift": -1, "curl": -3},
            "R2": {"spread": 3, "lift": -2, "curl": -7, "turn": 0.84},
            "R3": {"spread": 10, "lift": -12, "curl": -4, "turn": 0.78},
            "R4": {"spread": -4, "lift": 6, "curl": -3, "turn": 0.86},
            "R5": {"spread": 6, "lift": 8, "curl": 2},
        },
        "branch": {"angle": -16, "curl": -8, "rb": 110},
        "head": {"angle": 8, "r0": 160, "scale": 0.98, "expand": 0.96, "droop": 10, "jitter": 5, "squash": 0.93},
        "lean": 1.8,
        "mood": {"saturation": 0.84, "brightness": 0.98, "contrast": 0.94, "balance": (0.985, 1.0, 1.02), "quiet_shade": 0.35},
    },
}

# Round 2 · refinement. One direction per state, carried on from round 1:
# - neighbouring leaves that overlap (R1 over R2) move together, so nothing painted
#   only underneath gets uncovered; L6's lobe stays tucked behind the stem;
# - Resting: L4 lets go less and turns a little edge-on instead, so the big leaves
#   read loose and uneven rather than collapsed; R3 eases slightly;
# - Flourishing: the head opens a little less (posture carries the joy, not size);
#   R1 rises together with R2;
# - any uncovered fill borrows the leaf's own brush texture (see OPTIONS).
ROUND_2 = {
    "flourishing": {
        "leaves": {
            "L4": {"spread": 6, "lift": 22, "curl": 3, "scale": 1.07, "turn": 1.05},
            "L5": {"spread": 6, "lift": 22, "curl": 3, "scale": 1.07, "turn": 1.05},
            "L6": {"spread": 2, "lift": 6, "curl": 2, "scale": 1.03},
            "R1": {"spread": 2, "lift": 9, "curl": 2},  # solved so its tip moves with R2 beneath it
            "R2": {"spread": 6, "lift": 20, "curl": 3, "scale": 1.07, "turn": 1.05},
            "R3": {"spread": 6, "lift": 22, "curl": 3, "scale": 1.07, "turn": 1.05},
            "R4": {"spread": 5, "lift": 16, "curl": 3, "scale": 1.06, "turn": 1.04},
            "R5": {"spread": 4, "lift": 14, "curl": 2, "scale": 1.05},
        },
        "branch": {"angle": -8, "curl": 5, "rb": 120, "scale": 1.07},
        "head": {"angle": -3, "r0": 150, "scale": 1.03, "expand": 1.06, "droop": -4},
        "mood": {"saturation": 1.10, "brightness": 1.03, "contrast": 1.05, "warm_light": 0.20},
    },
    "poised": {},
    "resting": {
        "leaves": {
            "L4": {"spread": 4, "lift": -4, "curl": -4, "turn": 0.84},
            "L5": {"spread": -6, "lift": 4, "curl": -3, "turn": 0.8},
            "L6": {"spread": -1, "lift": 3, "curl": -5},
            "R1": {"spread": 4, "lift": 2, "curl": -3},  # solved so its tip moves with R2 beneath it
            "R2": {"spread": 1, "lift": -2, "curl": -7, "turn": 0.9},
            "R3": {"spread": 9, "lift": -10, "curl": -4, "turn": 0.84},  # milder: keeps the thin lobe-tip hook attached
            "R4": {"spread": -4, "lift": 6, "curl": -3, "turn": 0.86},
            "R5": {"spread": 6, "lift": 8, "curl": 2},
        },
        "branch": {"angle": -16, "curl": -8, "rb": 110},
        "head": {"angle": 8, "r0": 160, "scale": 0.98, "expand": 0.96, "droop": 10, "jitter": 5, "squash": 0.93},
        "lean": 1.8,
        "mood": {"saturation": 0.84, "brightness": 0.98, "contrast": 0.94, "balance": (0.985, 1.0, 1.02), "quiet_shade": 0.35},
    },
}

ROUNDS = {1: ROUND_1, 2: ROUND_2}
OPTIONS = {1: {}, 2: {"textured_fill": True}}
