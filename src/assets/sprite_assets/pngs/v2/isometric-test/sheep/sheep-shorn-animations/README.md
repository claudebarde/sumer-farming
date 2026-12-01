# Shorn sheep animation

Generated with the built-in image generation tool on 2026-11-23, using
`../sheep-shorn-idle.png` as the reference. Lower-01 is the approved idle.

- Eight walking frames at 180 ms/frame.
- Eight head-lowering frames at 140 ms/frame, reversed for raising the head.
- Four subtle chewing frames at 220 ms/frame, based on lower-08.
- Full transparent square canvases, shared origin and adult display size.
- Shared farmer texture preparation and linear filtering, identical to the flock.
- Production rendering selects these frames from the saved shearing/fleece state.
  The existing wandering position and phase continue across appearance changes.

Generation prompt set: preserve the reference's exact canvas, body placement,
scale, brown face, ears, smooth brown body with no visible fleece, fat tail,
lighting and painterly style.
For walking, articulate only the four legs through eight natural left-facing
contact/support/passing poses. For lowering, keep the feet and torso fixed and
lower the head from upright to grazing in seven successive increments. For
chewing, keep the lowered head fixed and subtly move the jaw left, closed/right,
then back to centre. No ground, shadow, scenery, text or recentering.

## Brown revision

The idle and animation artwork was regenerated with the built-in image tool to
make shorn animals distinguishable at pen scale. Brown across the body is an
intentional visual cue, not a claim about the exact skin colour of ancient sheep.
The broad tail remains: its bulk is stored fat beneath the skin, not wool.
Reference: [FAO, The Awassi sheep](https://www.fao.org/4/aj003e/aj003e04.htm).

The base edit removes cream curls and fleece everywhere, matching the face and
legs' warm brown, while preserving the original pose, proportions and transparent
canvas. Walking uses eight leg poses; grazing keeps the feet and torso fixed,
with progressively lowered head poses and subtle jaw-only chewing edits.

## Visual review — November 23, 2026

The player approved the brown silhouette and animation for gameplay. The contrast
against olive-green pen grass is still weak at normal scale. Revisit palette/value
contrast during the final visual review before public release, retaining the
approved proportions and motion. The temporary Start/Stop preview is removed.
