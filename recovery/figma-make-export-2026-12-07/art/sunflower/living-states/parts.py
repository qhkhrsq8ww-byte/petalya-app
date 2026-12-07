"""Part map of the approved Blooming painting (f8f28 / sunflower-06-blooming).

Coordinates are measured on the 960 x 1280 master; the 1200 x 1500 working canvas
places that master at ART_AT. Every part is moved about the node where it joins
its parent, so stems, petioles and the neck stay attached.
"""

ART_AT = (120, 220)

# z: larger = in front. pivot: the node the part turns about (on its parent).
PARTS = {
    # bottom-left leaf; its right lobe tucks behind the main stem
    "L6": dict(z=1, side="L", pivot=(449, 1192), poly=[
        (452, 1200), (440, 1172), (426, 1142), (413, 1112), (436, 1098), (452, 1078), (458, 1046), (452, 1012),
        (430, 994), (400, 986), (366, 982), (328, 992), (302, 1026), (294, 1080), (302, 1132), (322, 1172),
        (338, 1202), (360, 1172), (384, 1132), (402, 1112), (420, 1152), (437, 1198)]),
    # big upper-right leaf (behind R1's tip)
    "R2": dict(z=2, side="R", pivot=(463, 658), poly=[
        (462, 664), (468, 640), (480, 615), (494, 592), (503, 574), (503, 553), (520, 546), (544, 551),
        (568, 524), (590, 510), (606, 500), (650, 494), (700, 502), (735, 530), (764, 578), (784, 630),
        (796, 694), (762, 676), (722, 646), (684, 616), (644, 596), (604, 586), (566, 580), (532, 578),
        (508, 592), (488, 616), (472, 642), (468, 664)]),
    "L4": dict(z=3, side="L", pivot=(441, 764), poly=[
        (446, 772), (438, 748), (430, 722), (426, 694), (423, 662), (425, 648), (423, 636), (422, 626),
        (420, 618), (416, 610), (402, 600),
        (362, 590), (300, 586), (248, 598), (198, 638), (170, 690), (158, 760), (166, 842), (186, 902),
        (208, 922), (240, 882), (290, 832), (332, 790), (368, 744), (398, 706), (414, 734), (430, 768)]),
    "L5": dict(z=3, side="L", pivot=(444, 924), poly=[
        (450, 932), (440, 904), (433, 876), (440, 848), (432, 826), (410, 814), (378, 816), (338, 838),
        (306, 870), (286, 906), (278, 948), (302, 944), (342, 908), (380, 884), (408, 882), (424, 908),
        (439, 936)]),
    "R3": dict(z=3, side="R", pivot=(463, 860), poly=[
        (462, 868), (467, 836), (478, 806), (490, 782), (478, 762), (463, 742), (463, 712), (478, 698),
        (510, 700), (542, 710), (582, 718), (622, 744), (648, 774), (658, 808), (630, 798), (598, 782),
        (560, 762), (536, 752), (516, 772), (496, 806), (481, 836), (471, 868)]),
    "R4": dict(z=3, side="R", pivot=(466, 990), poly=[
        (464, 998), (469, 962), (479, 936), (477, 902), (490, 874), (520, 864), (560, 860), (585, 843),
        (612, 830), (652, 832), (702, 858), (738, 898), (754, 960), (756, 1032), (746, 1102), (740, 1154),
        (700, 1112), (660, 1062), (620, 1022), (580, 1002), (542, 988), (510, 980), (490, 994), (476, 1006)]),
    "R5": dict(z=3, side="R", pivot=(465, 1106), poly=[
        (462, 1114), (467, 1082), (474, 1056), (480, 1030), (500, 1016), (532, 1020), (552, 1044), (559, 1080),
        (556, 1128), (536, 1102), (516, 1078), (496, 1072), (486, 1092), (472, 1116)]),
    # main stem below the neck; in front of the bottom-left lobe and the petiole bases
    "stem": dict(z=4, side="C", pivot=(451, 1280), poly=[
        (425, 562), (422, 600), (422, 630), (424, 650), (427, 662), (430, 690), (433, 718), (436, 730),
        (439, 800), (440, 900), (440, 1000), (438, 1100), (436, 1200),
        (434, 1282), (468, 1282), (468, 1200), (471, 1100), (472, 1000), (472, 900), (471, 800), (463, 745),
        (463, 700), (464, 640), (466, 562)]),
    # the neck: upper stem from the node below R1 to where it slips behind the petals
    "neck": dict(z=5, side="C", pivot=(451, 562), poly=[
        (427, 566), (428, 530), (431, 490), (436, 460), (440, 440), (445, 412), (448, 392), (472, 392), (478, 408),
        (474, 440), (468, 470), (463, 500), (462, 530), (465, 566)]),
    # lower edge and tip traced closely: the dark green just below it is R2
    "R1": dict(z=6, side="R", pivot=(456, 546), poly=[
        (461, 556), (464, 528), (468, 500), (465, 478), (471, 461), (492, 455), (522, 461), (552, 470),
        (580, 490), (588, 500), (594, 522), (599, 546), (602, 566), (598, 571), (586, 552), (572, 537),
        (560, 529), (540, 521), (515, 509), (500, 497), (488, 488), (483, 490), (476, 528), (470, 556)]),
    # side branch with its bud, bracts and its own three leaves
    "branch": dict(z=7, side="L", pivot=(434, 600), poly=[
        (440, 604), (426, 601), (414, 576), (405, 551), (396, 529), (380, 515), (350, 508), (310, 510),
        (260, 522), (215, 535), (186, 547), (196, 520), (228, 495), (260, 475), (284, 462), (268, 459),
        (244, 463), (222, 451), (204, 430), (208, 400), (214, 370), (231, 340), (257, 311), (284, 292),
        (314, 290), (340, 298), (360, 320), (368, 345), (376, 371), (400, 376), (428, 381), (445, 386),
        # right edge runs down the paper gap beside the neck, then the seam into the node
        (442, 420), (436, 452), (430, 476), (428, 500), (428, 525), (425, 540), (423, 550), (426, 560),
        (430, 570), (434, 580), (437, 590), (440, 600)]),
    # flower head: rays, disc, bracts and the dark leaf tucked behind the lower-left rays
    "head": dict(z=9, side="C", pivot=(451, 562), poly=[
        (520, 12), (620, 22), (700, 55), (765, 115), (795, 195), (805, 270), (795, 335), (772, 385),
        (740, 425), (700, 456), (650, 468), (605, 463), (565, 461), (530, 462), (500, 458), (482, 448),
        (478, 405), (470, 393), (446, 392), (430, 385), (410, 378), (390, 376), (377, 368), (371, 345),
        (369, 318), (350, 298), (322, 276), (318, 230), (320, 170), (350, 125), (400, 80), (450, 40)]),
}

# Where a part continues behind a part in front of it. Only these areas are filled
# in from the part's own colours, so a moved front part never uncovers a hole.
HIDDEN = {
    "L6": [[(437, 1000), (450, 1000), (450, 1096), (437, 1096)]],
    # under R1's tip, bounded by R2's own upper edge
    "R2": [[(548, 545), (606, 507), (612, 586), (566, 580), (548, 556)]],
    "neck": [[(436, 392), (452, 392), (452, 470), (436, 470)]],
}

# Two joints per leaf. The petiole (centre line measured from the painting's alpha
# cross-sections, node -> where it meets the blade) turns at the node; the whole
# blade turns rigidly where it meets the petiole, so heart-shaped bases never
# shear. `tip` gives the blade's long axis.
LEAVES = {
    "L4": dict(petiole=[(446, 768), (437, 752), (428, 736), (421, 721), (414, 711), (407, 700), (403, 694)], tip=(205, 918)),
    "L5": dict(petiole=[(447, 920), (441, 910), (437, 900), (432, 893), (428, 885), (422, 878), (416, 870)], tip=(282, 945)),
    "L6": dict(petiole=[(449, 1196), (441, 1178), (432, 1158), (426, 1142), (419, 1126), (412, 1112), (408, 1106)],
               tip=(338, 1198)),
    "R1": dict(petiole=[(456, 546), (458, 530), (462, 514), (467, 503), (474, 494), (482, 484)], tip=(604, 575)),
    "R2": dict(petiole=[(462, 662), (462, 648), (467, 634), (473, 623), (480, 611), (487, 600), (496, 590), (506, 580),
                        (514, 569), (520, 563)], tip=(792, 692)),
    "R3": dict(petiole=[(464, 862), (470, 846), (476, 831), (480, 819), (485, 807), (490, 795), (497, 783), (504, 771),
                        (510, 764), (515, 753), (519, 748)], tip=(655, 806)),
    "R4": dict(petiole=[(464, 1000), (470, 986), (477, 976), (482, 968), (486, 959), (490, 951)], tip=(740, 1152)),
    "R5": dict(petiole=[(468, 1102), (472, 1088), (476, 1074), (480, 1064), (485, 1057)], tip=(555, 1125)),
}
PETIOLE_HALF_WIDTH = 8


def band(path, half):
    """Polygon around a polyline."""
    import math

    left, right = [], []
    for i, (x, y) in enumerate(path):
        a = path[max(0, i - 1)]
        b = path[min(len(path) - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        n = math.hypot(dx, dy) or 1.0
        nx, ny = -dy / n, dx / n
        left.append((x + nx * half, y + ny * half))
        right.append((x - nx * half, y - ny * half))
    return left + right[::-1]

# Small junctions where a polygon cannot separate a ray tip from the leaf it
# touches: inside the box, yellow-orange pixels belong to the head, the rest to `other`.
COLOUR_SPLITS = [
    ((478, 434, 616, 478), "R1"),
    ((428, 380, 447, 412), "branch"),
]

# where the neck slips behind the rays: ray deformation fades to nothing here
NECK_JOIN = (462, 392)

DISC_CENTRE = (552, 242)
DISC_RADIUS = 88


def at(pt):
    """Master coordinates to working-canvas coordinates."""
    return (pt[0] + ART_AT[0], pt[1] + ART_AT[1])
