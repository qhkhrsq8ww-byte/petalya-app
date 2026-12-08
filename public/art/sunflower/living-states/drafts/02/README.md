# Sunflower 02 living-states drafts (2026-12-07)

## Status
| File | Status |
|------|--------|
| sunflower-02-flourishing | Draft direction approved |
| sunflower-02-resting | Draft v3 approved (more droop + bend) |
| sunflower-02-poised | Existing master — do not replace |

## Why `.b64`?
GitHub connector push is text-safe only; binary PNG would be corrupted.
Decode locally, then place real PNGs under `public/art/sunflower/living-states/`:

```bash
cd public/art/sunflower/living-states/drafts/02
python3 decode_b64_assets.py
# writes sunflower-02-flourishing.png / sunflower-02-resting.png
```

## Formal note
These are generative drafts from the Poised master for posture direction.
Prefer the pixel-deform pipeline (`build_states.py`) for final production assets.
