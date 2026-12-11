# Petalya V1 implementation map

This document defines the first build sequence for the new app. It is an implementation map, not permission to invent missing product rules or artwork.

## Product experience

Petalya is a quiet botanical companion. The app should feel like entering a small, personal garden rather than operating a tracker or playing a cultivation game.

### Primary navigation

1. **Garden** — the living plant, its current lifecycle moment, posture, and a restrained path into its record.
2. **Archive** — the plant's timeline, stage history, remembered moments, and past visual states.
3. **Friends** — view plants shared by invited friends; no ranking, streaks, public health metrics, or competitive mechanics.
4. **You** — personal profile, health-data permissions, privacy, and app settings.

### First-run journey

1. Quiet welcome and emotional orientation.
2. A short reflection / stillness moment before choosing a plant.
3. Plant selection and species introduction.
4. Adoption as a shared moment of stillness and inward attention.
5. Explain the plant's time model without creating daily chores.
6. Ask permission to connect supported health data only after explaining the relationship and user control.

### Plant detail

- Species identity and botanical introduction.
- Lifecycle timeline with species-specific stages and time model.
- Current posture: Flourishing / Poised / Resting.
- Archive of dated visual moments.
- No diagnosis, health score, streak, task list, or guilt-based reminder.

## Domain model boundaries

Keep these dimensions separate:

- species: botanical identity and species-specific growth rules.
- lifecycleStage: where the plant is in its biological / authored experience timeline.
- posture: Flourishing, Poised, or Resting; a visual and emotional expression, not a biological lifecycle stage.
- growthPace: the time-scale adjustment informed by permitted long-term health trends.
- artworkVariant: approved art asset for a species, stage, and posture.

Health data may influence growth pace and posture through separately specified rules. It must not silently rewrite botanical facts or make a single day's anomaly determine a posture. If permission is absent or data is insufficient, default to Poised.

## Visual and interaction principles

- Art assets are the primary visual content. Do not substitute emoji, generic stock plants, CSS flowers, or generated placeholders for approved artwork.
- Keep motion slow, quiet, and purposeful. Avoid gamification patterns, noisy dashboards, progress pressure, and excessive controls.
- Use a restrained type hierarchy, generous whitespace, soft natural materials, and subtle transitions.
- Keep the main plant visually dominant once the approved asset is integrated.
- Respect reduced-motion preferences and provide accessible labels for icon controls.
- Responsive behavior must prioritize the mobile experience while remaining composed on desktop.

## Build milestones

### M0 — Foundation
- Next.js app shell, typography/color tokens, navigation, route conventions, quality checks.
- Frozen product contract and tests.

### M1 — Garden vertical slice
- Garden layout and navigation.
- Approved sunflower artwork integration.
- Stage selection and stage metadata.
- Posture preview isolated to development; no manual posture control in production.
- Plant detail entry and archive entry.

### M2 — Lifecycle and archive
- Species-configurable lifecycle data.
- 8 sunflower visual key moments mapped to the 6 logical lifecycle stages where appropriate.
- Archive records and date-based visual playback.
- One natural-reference sunflower lifecycle only; GDD-driven stages with a North Dakota regional calendar fallback.

### M3 — Onboarding and adoption
- Complete first-run sequence.
- Adoption moment designed as sitting with the plant in stillness / inward attention.
- Species selection and clear explanation of the natural phenology reference, GDD input and regional fallback.

### M4 — Health data and privacy
- Permission explainer and explicit opt-in.
- Data minimization, local state boundaries, revocation, and missing-data behavior.
- Separate growth-pace and posture logic; no diagnosis or single-day overreaction.

### M5 — Friends and release readiness
- Invitation-based sharing and privacy controls.
- Empty, loading, error, and offline states.
- Accessibility, performance, device testing, and final content review.

## Current development status

- M0 scaffold and initial Garden shell are in the repository.
- Garden artwork slot is intentionally unfilled until the approved sunflower assets are available in this repository.
- Archive, Friends, and You are currently navigation shells, not completed product features.
- The posture selector currently exists only as a developer preview control and must not ship as a user-facing manual override.
