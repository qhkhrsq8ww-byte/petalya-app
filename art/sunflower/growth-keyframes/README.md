# Sunflower · in-stage growth keyframes

Each lifecycle stage can carry earlier keyframes so the plant changes day by
day inside the stage. The approved painting stays the stage's standard frame
(its later part); earlier keyframes are derived only from that stage's three
posture paintings, so every keyframe exists for Flourishing, Poised and Resting.

Growth deformation (one continuous mesh per image, no layers or seams):

- the main stem is shortened from the stem base upward (internodes compress);
- every leaf, bud and the apical cluster rides with its own node and is scaled
  around that node, so leaves are smaller but never squashed;
- a stem guard keeps stem pixels on the stem's own compression;
- coordinates follow each posture's whole-plant lean.

| stage | keyframe | stem/root length | organs |
| --- | --- | --- | --- |
| 01 | k1 / k2 | root 52% / 76% | root width 88% / 95% |
| 02 | k1 / k2 | 72% / 86% | cotyledons 80% / 90% |
| 03 | k1 / k2 | 78% / 90% | true leaves 78% / 90% |
| 04 | k1 | 80% | leaves 86%, apex 90% |
| 04 | k2 | 90% | leaves 93%, apex 95% |
| 05 | k1 | 95% | leaves 97%, main bud 74%, side bud 72% |
| 05 | k2 | 98% | leaves 99%, main bud 87%, side bud 86% |
| 06 | k1 / k2 | 96.5% / 98.5% | flower heads 72–76% / 86–88% |
| 07 | k1 / k2 | 97.5% / 99% | seed heads 82–86% / 91–93% |
| 08 | k1 / k2 | 98.5% / 99.5% | mature heads 88–90% / 95–96% |

```sh
cd art/sunflower/growth-keyframes
python3 build_keyframes.py        # all stages
python3 build_keyframes.py 05     # one stage
```
