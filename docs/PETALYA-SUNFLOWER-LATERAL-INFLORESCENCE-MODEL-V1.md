# Petalya Sunflower Lateral Inflorescence Model v1

Status: **architecture contract / implementation gate**  
Branch: `docs/petalya-botanical-engine-v1.1`  
Scope: optional cultivar-scoped axillary branch + secondary capitulum; no production Garden changes.

## 1. Botanical decision

A sunflower side branch is not a decorative duplicate of the terminal flower. It is a secondary shoot axis arising from an axillary meristem associated with a leaf axil; when reproductive, it can terminate in its own capitulum.

Branching is a genotype / cultivar architecture trait, not a universal property of *Helianthus annuus*. The literature describes a continuum from single-stem cultivated types with one terminal head to branched forms with heads arising from axils of many leaves. Studies also distinguish axillary meristem initiation from subsequent bud outgrowth: a meristem can be initiated and remain dormant or arrest rather than becoming a visible branch.

Consequences for Petalya:

- Do not add a side branch to every sunflower.
- Do not infer branch presence from health, sleep, exercise, heart rate, posture, or other user rhythm inputs.
- Store branch architecture in an explicit cultivar / artwork profile.
- The current stage-06 watercolor is evidence for the selected artwork profile only. It does not establish a universal sunflower branching schedule.
- Keep the branch absent or dormant before its profile-defined initiation window; preserve stable IDs across the full timeline in canonical snapshots.

## 2. Evidence and provenance

1. Seiler, G.J. (1997), “Anatomy and Morphology of Sunflower,” *Sunflower Technology and Production*, DOI: https://doi.org/10.2134/agronmonogr35.c3  
   Describes the range from a single stem with one large solitary inflorescence in cultivated types to multiple branches from leaf axils in wild species.
2. Nambeesan et al. (2015), “Association mapping in sunflower (*Helianthus annuus* L.) reveals independent control of apical vs. basal branching,” *BMC Plant Biology* 15:84. https://pmc.ncbi.nlm.nih.gov/articles/PMC4407831/  
   Describes branching from axillary meristems in leaf axils and the distinction between meristem initiation, dormant buds, and branch outgrowth.
3. “Integrative GWAS and transcriptomic analyses reveal regulatory genes controlling shoot branching in sunflower” (2025). https://pmc.ncbi.nlm.nih.gov/articles/PMC12497784/  
   Compares multi-branched MH15 (3–5 terminal capitula) with unbranched SH18; visible axillary buds and their development differ by genotype.
4. UPOV TG/81/7 (proj.3), Sunflower (2021), https://www.upov.int/edocs/mdocs/upov/en/twa_50/tg_81_7_proj_3.pdf  
   Defines branching architecture classes: only basal, predominantly basal, overall, predominantly apical, and only apical.

These sources justify an optional, profile-driven architecture model. They do not supply exact GDD onset, node index, branch length, or angle for the Petalya watercolor cultivar. Those values must be measured or explicitly marked provisional.

## 3. Profile contract

Add an optional profile object alongside the existing sunflower morphology profile. Do not hard-code branch geometry into generic leaf or primary-flower code.

Proposed shape (illustrative schema; values remain unset until source measurement):

```ts
interface LateralInflorescenceProfile {
  profileId: string;
  architecture: "unbranched" | "axillary";
  branches: Array<{
    branchId: string;              // stable semantic ID, e.g. "branch.01"
    axilNodeIndex: number;          // measured leaf axil / stem node
    initiationGdd: number;          // cultivar/reference calibrated
    outgrowthGdd: number;           // may follow initiation
    branchLength: number;           // normalized plant-local units
    branchAngleRad: number;        // plant-local Y-up
    head: {
      initiationGdd: number;
      scaleRatioToPrimary: number;
      anthesisOffsetGdd: number;
      maturityOffsetGdd: number;
    };
  }>;
}
```

Rules:

- `architecture: "unbranched"` yields no lateral branch organs.
- `architecture: "axillary"` lists one or more explicit branch instances. Do not generate arbitrary branch counts from a random number.
- Each branch references a real stem node / leaf axil. A branch may not attach to a leaf lamina, leaf tip, or arbitrary nearest anchor.
- The source-art profile may begin with exactly one measured branch/head pair if that is what the original watercolor master depicts.
- Branch profile identity is included in the canonical input and export provenance. Profile edits require a version bump.

## 4. Canonical organ model

Add explicit renderer-neutral organ descriptors:

- `LateralBranchOrgan`: stable id, axil node, emergence, elongation, angle, curvature, radius/taper, senescence.
- `LateralFlowerOrgan`: stable id, branch id, visibility, bud scale, head scale, openness, anthesis, ray abscission, disc maturity, seed fill, senescence and droop.
- `LateralInflorescenceOrgan`: branch + terminal head pair; optional dormant descriptors remain present when `includeDormant: true`.

Do not reuse the primary `FlowerOrgan` object by overwriting it. Primary and secondary inflorescences have separate state channels and stable IDs.

Suggested stable IDs:

- `branch.01.segment.00..N`
- `branch.01.node.00..N`
- `branch.01.flower.head`
- `branch.01.flower.bracts`
- `branch.01.flower.ray.00..`
- `branch.01.flower.disc.000..`

The primary IDs (`flower.head`, `flower.bracts`, `flower.ray.*`, `flower.disc.*`) remain unchanged.

## 5. Growth functions and continuity

Branch biology is evaluated from the same immutable GDD snapshot as the main stem:

- Axillary meristem initiation is a smooth, profile-defined GDD window.
- Bud outgrowth is a separate smooth function; a profile can keep an initiated bud dormant.
- Branch length uses a monotone smooth growth envelope between its calibrated start and mature GDD.
- Branch curvature is parameterized in plant-local coordinates and must join the measured axil anchor exactly.
- The secondary head has its own bud → expansion → anthesis → seed-fill → senescence curves. It must not inherit the primary head's stage by assumption.
- Every channel is deterministic for the same seed, profile, GDD and posture.
- Posture modifies presentation only (branch flex / head tilt); it cannot change branch initiation, organ count, GDD, phenology, or canonical biological state.

Use smoothstep or another C1-continuous envelope for every onset and transition. Do not create organs only after a hard threshold in the rig pose. For the full canonical snapshot, include dormant branch IDs so the identity set does not pop at the initiation boundary.

## 6. Rig and anchor contract

The rig must export:

- `branch.01.axil` at the exact measured stem-node / leaf-axil coordinate;
- `branch.01.node.*` anchors for branch segments;
- `branch.01.flower.peduncle` and `branch.01.flower.center`;
- branch segments with start and end anchors, mirroring the primary stem-segment contract;
- independent depth and occlusion groups for branch stem, branch leaves (if any), bracts, ray florets and disc florets.

The branch base must be coincident with its axil anchor at every GDD and posture. No free-floating transform is allowed. Branches must not alter the primary stem centerline or shift existing leaf attachments.

## 7. Stage-06 watercolor calibration gate

Source: `public/assets/f8f28.png`, 960×1280, SHA-256 pinned in `SUN-004-watercolor-stage-06-registration-v1/registration.json`.

The current approximate lateral-branch origin is source pixel (443, 573), which maps under the provisional global similarity transform to approximately (487.23, 445.95) on the 1024×1024 rig canvas. The current nearest leaf attachment is ~21.26 px away; this is not an acceptable substitute for an axil anchor.

Before assigning `axilNodeIndex`:

1. Measure the branch's exact painted junction from the original master, not a scaled screenshot.
2. Measure all candidate stem-node / petiole-base coordinates on that same source canvas.
3. Fit the global source-to-rig transform from shared anatomical landmarks.
4. Compare the branch junction against each candidate axil after transform.
5. Select the anatomical axil supported by source geometry; if no current node aligns within tolerance, revise stem node topology or mark a new axil node explicitly.
6. Measure the secondary flower peduncle base and head center independently.
7. Record residuals and tolerances in a versioned registration file.

Do not choose a node based only on its nearest Euclidean distance if it is not the correct leaf axil.

## 8. Test gates

Required automated tests before enabling the profile:

1. Unbranched profile exports no lateral branch / head and keeps current primary organ IDs.
2. Axillary profile exports stable branch and secondary-head IDs at every checkpoint, including dormant states.
3. Same seed + profile + GDD + posture gives byte-stable organ descriptors and pose hash.
4. Branch base equals its declared axil anchor at all GDD samples and all three postures.
5. Branch segment endpoints are continuous and adjacent segments meet without gaps.
6. Branch length, head scale, anthesis, maturity and senescence are continuous during 1-GDD scrubbing.
7. Secondary head channels progress independently from primary head channels.
8. Posture changes branch flex / head presentation but preserves biological state hash, GDD, stage and organ identity.
9. Dense GDD sampling produces no coordinate jump above the rig's existing 2 px per 1-GDD bound.
10. The stage-06 source-art landmark validator reports a measured axil and lateral-head residual within the agreed ≤2 px final registration tolerance.

## 9. Rollout sequence

1. **Measurement only:** precise source landmarks and branch-to-axil assignment.
2. **Profile schema:** optional cultivar profile with no production default change.
3. **Canonical descriptors:** dormant branch and head records, deterministic and hash-versioned.
4. **Rig export:** branch segments, axil and secondary-head anchors.
5. **Visual validation:** render the stage-06 watercolor composite with primary + lateral organs; compare at 100% and app display size.
6. **Figmake handoff:** only after topology and registration pass, request individual branch and secondary-head cutouts with measured pivots and paint-under masks.
7. **Profile activation:** enable only for the matching artwork/cultivar profile; leave unbranched profiles unchanged.

## 10. Non-goals

- No universal branch count or branch timing.
- No health-signal-driven creation or removal of branches.
- No synthetic duplicate flower head used to hide missing geometry.
- No 3D or geometric proxy replacement for the watercolor production art.
- No changes to the formal Garden during this research-branch phase.
