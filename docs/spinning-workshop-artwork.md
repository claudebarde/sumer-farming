# Spinning workshop artwork

Placement approved after visual testing. Use the single fixed sprite at
`src/assets/sprite_assets/pngs/v2/isometric-test/wool-workshop/wool-spinning-workshop-idle.png`.

- 2×2 ordinary-ground footprint, connected road access from any side.
- Display size: 192×192 world pixels.
- Origin: (0.5, 0.92), positioned at `footprintFront(cell, 2, 2)`.
- This anchor keeps the pillar bases inside the footprint at the approved scale.
- Use the shared building texture preparation and brewery-style conical shadow (visual trial).

The temporary placement preview was removed after approval. The next visual step
is the farmer spinning wool with a wooden hand spindle and clay whorl, seated
on a stool near the open front, with a wool basket beside him.

## Base pose review

Approved base sprite: `farmer-spinning-idle.png` alongside the workshop image.
The temporary Start/Stop spinning preview renders it using `prepareFarmerTexture`
with the default sharpening and linear filtering, at 64×64 world pixels (matching the idle farmer display size),
origin (0.5, 120/128), offset (+28, -30) from the workshop footprint front.
Clicking a valid footprint locks the composition for review. No production
commands, materials, or saved buildings are involved. Position remains under review.

## Hand-motion preview

Eight transparent frames generated with the built-in image tool are saved in
`wool-workshop/spinning-frames/`; `generation.json` preserves each exact prompt
and original output path. Frames move the hands together and apart with wool
and thread attached. The preview traverses the poses forward and backward over
three seconds with cosine easing, keeping the approved 64×64 size and (+28, -30)
position. All frames share one alpha-bound crop and the idle farmer sharpening.
Reduced-motion mode displays the approved still pose. This remains a cosmetic
Start/Stop preview and does not start production or consume wool.

## Live production
The approved eight-frame hand movement loop now presents the saved spinning job. The temporary preview controls have been removed. The live workshop retains the approved 192px footprint scale, farmer 64px scale and (+28, -30) work offset. Yarn uses yarn-bundle.png; deliveries reuse the wool-carrying walk. See game-rules.md for playable rules.

The live worker switches from bottom-right to bottom-left (mirrored frames) when a tall building directly adjoins the workshop’s bottom-right footprint edge. Mills, oil mills and sheep pens are low-building exceptions. The farmhouse and fixed market count as blockers. There is no second-side visibility check or transparency fallback.
