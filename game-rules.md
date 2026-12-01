# Game rules

This is the living, player-facing reference for the game's implemented rules. Use it when explaining the game, preparing help text, or answering players' questions. Planned features are listed separately and are not promises of currently available gameplay.

Topic-specific player guides live in [game-rules/](game-rules/README.md).
[Player points](game-rules/points.md) are earned for completed work from level 1
and accumulate permanently. The Farmer tab and farmer’s map popup show the total
between Happiness and Next meal. Points are the default leaderboard ranking; equal totals share a rank,
with names ordered alphabetically. Each field or production batch earns one award,
including completed work reconciled after time away. Moving/storing goods, trading,
roads, canals, reeds, clay and water give no points. Ziggurat material contribution
points remain a separate score. Existing development progress starts at zero without
historical awards. The full action table and one-time construction limits are in
the points guide. Weekly competitions, seasonal rankings and login rewards remain planned.
The [ziggurat guide](game-rules/ziggurat.md) records its agreed design and separates
unconfirmed proposals. Ziggurat interest, material donations and all four construction stages are playable; festival crop-growth benefits are implemented. It is an optional
neighbourhood bonus project and must never gate farm levelling or individual progression.

Building production and construction progress bars appear above the building,
in front of trees and other world sprites. They stay inside the visible map view
near screen edges and disappear when their building is fully offscreen.

Each map remembers your chosen zoom in this browser across reloads: farm, market
and neighbourhood are saved separately. **Fit** remembers fitting the full map to
the screen. Clearing browser storage resets these preferences.

## Starting your farm

Click the hired porter on the farm map to open **Porter** and see his remaining
hire time. The countdown follows his saved 24-hour hire deadline; the progress
bar fills from left to right as that hire time elapses, including time away.

Background music loops quietly across the farm, market and neighbourhood. It loads
independently of the map and attempts automatic playback as soon as the music is loaded.
If the browser blocks autoplay, a click, tap or keypress starts it instead. Switching to another tab pauses it; returning resumes
from the same point with a short fade-in. Starting or resuming explicitly fades from
silence to the selected volume over 0.7 seconds. Music never affects production timers.
Settings → Music Control offers quieter, Stop/Play, and louder buttons. Volume changes
in 10% steps from 0–100%. Stop ends playback; Play restarts the track. Volume and the
stopped/playing preference are remembered in this browser. Returning to the tab never
overrides a deliberate Stop. The WAV test asset will be compressed before public release.

Construction sound loops during saved building construction and upgrades, sharing
the same sound rotation and controls as production. It stops at completion and
does not replay completed work after time away. Roads and canals do not use it.
Building work sounds play in the farm view: grinding loops during farmer or donkey
milling, baking loops during oven production, and stirring loops only while the farmer
prepares beer (not during supply travel or fermentation). Once stirring ends,
fermentation plays bubbling clips with a random 5–12-second pause after each full
clip. Bubbling never overlaps itself and stops when beer is ready. They follow the saved work
timestamps and the existing Music Control volume and Stop/Play preference. They stop
when leaving the farm or hiding the tab, returning only if work is still active.
When multiple buildings are working, their sounds take turns without overlapping:
each plays for 5–8 seconds with gentle fades, with 1–2 seconds of silence between
buildings and 3–5 seconds before the next round. The sequence follows current work,
including the brewery's stirring or bubbling phase, and removes finished jobs.
With only one active building, its usual loop or intermittent bubbling resumes.
Background music continues underneath. Returning from another tab starts a fresh
sequence using only work still active. Sounds never affect production.

Occasional wind gusts play over the music across the farm, market and neighbourhood,
with a random 20–60-second pause before the first gust and after each finished gust.
Gusts never overlap each other. For now they follow Music Control's volume and Stop/Play
setting, at 60% of the selected music volume. Leaving the tab stops a gust and clears
its timer; returning starts a fresh random wait, with no missed gusts replayed.

Harvesting sound loops only while the farmer is actively cutting barley in the
visible farm scene. It stops between fields, during deliveries, when harvesting
ends, and when leaving the farm scene or browser tab. Returning or reloading plays
it only if the saved job is currently in a harvesting phase, without replaying
missed work. For now it follows the existing Music Control volume and Stop/Play
setting, alongside the music and wind. Audio never controls harvest timing or yields.

Footsteps loop while the farmer walks in the farm or market, including carrying
goods and travelling to work. They stop when he stands still or works, and when
the tab is hidden. They follow the same volume and Stop/Play controls; walking
and harvesting sounds do not play simultaneously.

The donkey brays once when the farmer reaches him to lead him to the mill.
This follows the same volume and Stop/Play controls and stops when leaving the
farm view or browser tab. Missed brays are not replayed on return or reload.

Farm and market shadows subtly follow your device's local time. The sun travels
east through north to west between 08:00 and 20:00, with the shortest shadows at
14:00. Directional shadows fade in/out over the first/last half-hour; at night,
only faint contact shadows remain. This is cosmetic: sprites, production and
gameplay are unchanged. The temporary Shadows selector previews Morning (09:00),
Midday (14:00), Evening (19:00) and Night (22:00); Local time restores your clock.
Reloading returns to Local time, and returning to the tab uses the current time.
Buildings use flattened shadows shaped from their visible
artwork in morning and evening. Around midday, these become shallow contact
ovals beneath the buildings, extending slightly to the sides and south.
Characters and small objects retain their existing simple oval shadows.
The mill uses simple morning ellipses with the same sun-based length scale as
other shadows, retaining its midday contact ovals and evening silhouettes.
The mill shadow uses its stone body and visible idle bags; the bowl and moving
lever are excluded. Its bags' shadow disappears when the bags are hidden during work.

The former level-signpost tile beside the farm is ordinary ground. Roads, canals
and other ground actions follow their usual rules there; it is no longer reserved.

Clay and reeds can be dropped onto an existing pile of the same material, up to
five units per tile. Each drop adds one unit; mixed piles and barley stacking are
not allowed. Every clay or reed pile shows a small quantity-only chip, including
`1` for a single item, to indicate that it can be stacked. Picking up or
destroying materials removes one unit, removing the pile when its last unit is gone.
Picking up or destroying clay and reeds requires empty hands. Those buttons are
hidden while carrying any item; dropping onto a matching pile remains available.

Manage → Buildings opens Available by default when that section contains buildings,
including those missing materials. Otherwise it opens Already built instead.
The other sections start collapsed and can still be opened manually.

At level 6, Manage → Build Bread Oven uses the shared isometric placement and
confirmation flow. It needs a free 2×2 footprint beside a connected completed road
with loading access, 4 reeds, 6 clay and 2 stored baking tools. Construction takes
three minutes, with the existing farmer pickaxe animation, semi-transparent oven
and progress bar. Its saved timer continues offline. The completed oven popup
offers **Bake bread** when the farmer is available, empty-handed and has two
stored flour. The farmer collects flour at the farm and carries it to the oven.
The approved paddle animation, orange glow, white smoke and building progress bar
follow the real saved job. The table shows two dough portions during the first
third, one during the second third, and none during the final third.
On completion the farmer becomes idle, the oven returns to its inactive artwork,
and a selectable bread basket with a quantity chip remains until collected.
The toolbar test button and accelerated preview cycle have been removed.

The farm building popup shows **Claim level [number]** only when all requirements
and offerings for the next level are ready. It uses the same claim, offering costs,
unlock toast and celebration as the farm level dialog; otherwise the button is hidden.

The mill popup shows its saved **Lvl** badge and supports upgrades from estate
level 8. Its artwork is unchanged; the popup shows an upgrade progress bar and
countdown, then updates to **Lvl 2** at completion. Bread oven and brewery upgrade
controls remain deferred until their unlock levels are tested; their badges remain
**Lvl 1** in the isometric view. Output-item popups do not show building-level badges.

The active bread oven, mill (farmer or donkey), and brewery popups share the same
progress bar, percentage and minutes:seconds countdown to their saved completion
time instead of text-only baking, milling or fermentation status. During ingredient
collection and brewing preparation, the countdown includes the remaining approach
or preparation time and production progress stays at zero; the phase label remains.
Reopening the popup or returning to the tab uses the saved schedule;
it never restarts or delays production.

In the isometric farm, after 10 seconds without input, an idle, empty-handed farmer
anywhere on the reachable map walks to the nearest of the farm's two front road
tiles and sweeps, alternating between both tiles. Mouse movement, clicks, keyboard
input or scrolling requests a stop after two seconds; repeated input does not
extend that delay. Selecting an action or starting work cancels sweeping immediately.
It is cosmetic: no resources,
rewards or saved work timers change. The dog walks off the two sweeping tiles and
keeps clear while sweeping continues. It does not run while the page is hidden or
reduced motion is enabled. After at least 10 seconds in a hidden tab, a farmer who
was idle and empty-handed when leaving and is still available on return appears
already sweeping at the farmhouse. Active work, task travel and carried goods
are preserved. This cosmetic catch-up skips the approach, but still requires a
clear route and free sweeping tiles. Ordinary input retains the two-second stop
delay. For normal visible-tab inactivity, sweeping begins only after he arrives; if there is no
clear route, he waits and retries rather than teleporting. Sweeping takes priority
over the older idle strolling behaviour whenever the front road tiles are reachable.

After 20 seconds without player input, the dog wanders within three tiles of the
farmer's current position, including while the farmer works. It uses its normal
walking speed, pauses for 2–6 seconds, and avoids obstacles, crops, ground items
and the farmer's work area. Mouse movement, clicks, keyboard input, scrolling or
touch ends wandering and restores following, keeping clear of ongoing work.
During baking it uses this same walk–pause–walk routine around the oven's loading
point. The oven's 2×2 working footprint stays off limits, while nearby roads stay
available for wandering. The usual 20-second inactivity delay and 2–6-second
pauses apply; flour collection and the return to idle retain normal following.
The dog uses position-based depth sorting like the farmer: visible in front of
buildings and hidden when behind them. He still walks around their footprints.
Blocked routes are retried without teleporting. Wandering is cosmetic, resets
when leaving the scene, and is disabled while hidden or with reduced motion.

If a new building occupies the dog's tile, he immediately walks out along a short
clear route using his normal walking animation, then resumes following/wandering.
He may cross that construction footprint to exit, but not neighbouring buildings,
crops, canals or occupied exit tiles. Construction never waits for him. A trapped
dog, hidden tab or reduced motion uses safe instant relocation instead; if no
clear tile exists, he remains out of sight until one becomes available.

In the isometric farm, click the farmer to see his saved name, **Happiness** and
**Next meal** meters, whether or not he is carrying goods. Happiness is the
existing wellbeing measure; there is no separate health statistic. Carried goods
are listed beneath the meters, with available storage actions below.

Idle strolling is also available in the isometric farm. It pauses while a tile
popup or placement/field selection is open and is disabled by reduced-motion
preferences. It avoids crops and dropped goods as well as impassable tiles;
this does not change where the player may explicitly direct the farmer to walk.

Gathered clay and reeds remain carried cargo until dropped or deposited. In the
isometric view, a material drop's readiness toast waits until the farmer finishes
walking and placing the pile, then checks supplies automatically—no further click
is needed. Dropping does not also add the same material to stored inventory.

When you have enough construction materials for an unlocked building type you have not built, a **Ready to build…** toast appears. This covers the granary, mill, brewery, bread oven, warehouse and small shrine, including any required brewing jars or baking tools. Stored materials and ground stacks count; carried goods must first be deposited or dropped. Completed buildings and those under construction do not trigger it. Each building is announced once while its materials remain sufficient, remembered across reloads/devices. If available materials fall below its cost, the notification re-arms and appears again when supplies become sufficient. It confirms material availability, not valid placement or farmer availability; normal construction rules still apply. On the farm screen, **Open Build** opens the Build tab in Manage estate.

When idle and empty-handed, the farmer waits 60–120 seconds before a slow one-tile stroll. He follows roads, or takes safe short steps toward a nearby road, staying within two tiles of where he last finished a task. He avoids buildings, crops, reeds, the river and the resting porter. If no safe nearby route exists, he stays put. New work interrupts the stroll immediately; carrying goods or waiting on a delivery prevents wandering. This is cosmetic, with no happiness or production effects. The same browser remembers each farm's idle position; returning after an absence allows at most one small repositioning, without replaying missed walks. This cosmetic position is not synchronized between devices, and saved work always takes precedence.

While working toward level 2, **Build an irrigation canal** and **Plant your first barley field** receive green checks when a river-connected canal is completed and barley sowing finishes. Both achievements are permanent; removing the canal or harvesting the field does not undo them. Existing planting/harvest progress counts too. The usual harvest and barley-offering requirements remain unchanged.

Before entering an unnamed farm, choose a farmer name from the male names (Gudea, Ur-Nanshe, Meskalamdug, Lugalzagesi, Amar-Suen) or female names (Baranamtara, Geme-Bau, Enheduanna, Geme-Ninlila, Ninkalla). The name is saved separately from the player/account name and appears centered beneath the farmer portrait in **Manage estate → Farmer**. Happiness is shown by the meter below, without a mood emoji beside the name. The tab itself is still called **Farmer**. Names need not be unique between players. The existing primary farmer is named **Meskalamdug**. Unnamed existing farms also receive the name-selection step, without losing their city or progress.

Naming does not alter sprites, abilities, happiness, or resources. Renaming, appearance customization, biography, and personality options are planned, not playable yet.

Players without a saved home choose a city on the Sumer map before entering their farm. Neighbourhood assignment is automatic: join a public neighbourhood in that city with fewer than 10 players, or create a new public neighbourhood if none has space. A new public neighbourhood may initially have one player and will welcome subsequent arrivals. Each neighbourhood contains at most 10 players from the same city. City and membership persist across reloads; selecting a different map marker does not relocate the estate.

Onboarding does not offer neighbourhood selection, player-created neighbourhoods, or invitation codes. Automatic assignment costs no shekels. Existing memberships are preserved.

At level 7, **Neighbourhood** beneath Manage opens a read-only map:
ten fixed plots around a central market, populated from your saved neighbourhood's
real members, including offline neighbours. Each member's saved slot determines
their position for everyone. Names and farm levels refresh from the server each
time you open the map; unoccupied slots remain empty, with no sample farms.
Each plot has a one-tile arable border around a 2×2 centre. The overview uses the
farm's ground and connected-road tiles, building/character scale and local-time
shadows. A connected road loop runs directly beside the market footprint, keeping traffic outside the building. It opens focused on your farm at the farm view's initial magnification.
Drag to pan, use zoom or Fit to see the whole neighbourhood, and choose
**Back to your farm** to return. The farmer must be free and empty-handed to
enter the neighbourhood. Unattended donkey milling and beer fermentation do not
prevent entry once the farmer finishes preparing them. While your farmer has a
queued or active ziggurat delivery or interest visit, wait for his return before
switching back to the farm. Production continues on saved
server timers. Loading failures leave you on the farm with a retry message.
Custom farmer appearances and farm visits remain future work.

The level-7 neighbourhood toolbar includes **Leaderboard**, opening a compact
neighbourhood-only ranking of real saved members, including offline players.
It defaults to farm level and also offers available shekels and lifetime barley
harvested. Rows show rank, farmer name, farm level and the selected score; your
row is highlighted and ties share a rank. Sample farms never enter the rankings.
Refresh reloads saved standings; no rewards or penalties are attached.
The existing market leaderboard retains its neighbourhood/global tabs.

Nearby neighbours in the shared market greet you with a brief **Hello!** bubble.
If the entrance tile is occupied when you arrive, you appear on the next free
tile along the market road. Farmers already there stay in place.
The greeting does not interrupt walking or trading, and does not repeat while
you remain together. Each player sees the greeting above the other farmer.

The market also has ten decorative bushes and ten rocks in fixed scattered
positions clear of roads and stalls. Market and neighbourhood views share the
farm's soft, randomly arriving clouds, crossing over two minutes with up to three
at once. Clouds are cosmetic, pause while hidden or under reduced motion, and
never affect production, visibility permissions or interaction targets.

The **Sumer** button below **Manage** opens the map for established players. The home city has a green ring and the footer shows the saved city and neighbourhood. **Back to your farm** returns without spending resources. The existing primary development player's estate has been assigned to Lagash; other unassigned players choose for themselves.

Planned, not playable yet: later in the game, a player can propose a private neighbourhood and invite friends through a link. The founder stays in their current neighbourhood until the first invited friend creates an account and joins; then both move together into the new private neighbourhood. Two players are sufficient for this invitation-based founding, with the same-city rule and maximum of 10 still applying. This replaces the earlier four-member founding deadline; no solo private neighbourhood is activated. Relocation fees (shekels or real money, undecided), neighbourhood activities and Sumer-wide trading remain planned. Private neighbourhoods will not be isolated from future Sumer-wide activities. Current identity selection remains development-only, not production authentication.

For local testing, the header's test-player selector lists saved farmer names only.
Unnamed players are omitted until their name is confirmed. The separate
`?devPlayer=onboarding` playthrough starts with the normal level-1 economy and the
name/city onboarding screens; it does not reset any existing farm. The selector
updates after naming, and switching players preserves each farm's progress.

A one-tile-high strip of decorative ground above the farm's first row gives characters room to remain fully visible on top-row roads. This strip cannot be selected, built on, or used for walking; it does not add playable land or change existing tile coordinates.

The farm view scrolls vertically when it does not fit on screen, ending after three rows of desert beyond the river. Use the mouse wheel, trackpad, scrollbar or a vertical touch swipe. Ground beyond the river is scenery only, not selectable or walkable by the farmer or porter. Scrolling does not expand the estate. The market keeps its existing screen-sized view.

### Optional fetch game

In the isometric farm, the dog follows, sits roughly one tile from the farmer,
and faces the mouse while sitting. Its legs animate during walking. Fetch remains
deferred in this view; the fetch controls described below are legacy flat-view only.

- Available from level 1: click the farm dog, then **Play Fetch** while the farmer is idle.
- Clicking the dog opens a standard popup anchored to him, with a close button and **Play Fetch** action. It stays within the canvas edges. During a round, the separate gameplay controls show aiming instructions and **Stop playing**.
- Outside fetch, the dog follows the farmer toward a clear neighbouring tile, keeping roughly one tile away. It goes around buildings, fields, canals, and the river, or waits if no route exists. When the farmer stops (including to plant or harvest), the dog continues catching up before sitting beside him. Normal farm updates never teleport it; displacement by new construction has the safe-relocation exceptions described above.
- Fetch temporarily takes priority over following. If a round needs a different starting point, the dog walks there around obstacles before the run begins. It uses the standing pose while moving and sits when stopped.
- While sitting, the dog faces the mouse: left when the cursor is left of the dog, and right when it is right. Walking and fetch keep their movement-facing behaviour. Touch input does not trigger this cosmetic effect; a mobile idle animation is not implemented yet. Random idle turning has been removed.
- The dog runs along a randomly selected clear, straight route. Its stopping distance is hidden; each run lasts 6–8 seconds, with a visible slowdown during the final quarter.
- Aim the arrow from the farmer with the pointer and click to throw. On touchscreens, drag and release. Arrow keys adjust the aim and Space throws; Escape or **Stop playing** exits.
- The temporary stick takes 0.65 seconds to land. It must land ahead of the dog, close to its route, and be reached before the dog stops. Behind, sideways, and overly distant throws lose the round. Only one throw is allowed per round; replay is free.
- Fetch does not consume or grant goods, currency, happiness, or progression. Crops and brewing continue normally. Farm tile actions are blocked only while the fetch controls are open.
- Routes avoid buildings, fields, canals, ground items, the signpost, and canvas edges. Changes to the route or resizing cancel the round safely. Fetch is local entertainment; no score or round is persisted.

### Initial estate

At level 9, **Customize home** opens the home drawer. Its Exterior tab offers Natural earth, Pale plaster, Reed house and Red clay, plus pottery, baskets, a stool, a reed mat, or None. All doorstep decorations sit along the front wall: pottery left of the entrance, and the other decorations right of the doorway. Choices are saved with the farm and restored after reloading. The neighbourhood map shows each player’s saved house style and wall tablet; younger farms retain their level-specific appearance. A separate Wall tablet selector adds a Barley, Sky, Beer, or Cook clay tablet to the right-facing wall, clear of the ladder, or removes it with None. It is saved independently of the doorstep decoration. Decorations are cosmetic and do not consume resources or change storage. Interior options are not implemented yet.

In the isometric view, the farmhouse appearance evolves with the claimed farm
level: low open walls at levels 1–2, a simple roofed home at level 3, a striped
doorway awning at levels 4–8, and the
finished farmhouse from level 9 onward. The change is cosmetic: its 2 × 2 footprint,
entrance, storage rules and interactions remain unchanged. The market's return-to-farm
building uses the same stage. Intermediate visual upgrades are not implemented yet.

- Start at **level 1 — First plot**, with a farm building, two barley bundles on the ground, empty inventory, and zero shekels.
- Farmland is **8 tiles wide and 4 tiles deep**, entirely south of the main road and extending to the riverbank. There is no arable ground north of the road. Roads, canals and existing buildings occupy space that cannot also be planted. Gradual farmland expansion through farm levels is a future idea, not an implemented rule.
- The road crosses the sixth row from the top. Irrigation canals can cross it using a bridge.
- The default farm sits immediately right of the level signpost, above the road. The farmer starts on the road at the farm entrance; farm deliveries use this entrance too. Keep this entrance clear of other buildings' loading points and canals.
- In the isometric farm, use **Build roads** beside Manage and Neighbourhood. Buildings fade and their occupied footprints remain outlined. A translucent road tile follows the pointer: green when it can be added to the route, red when it cannot. Click each exact tile in order; dragging still pans the map. Start beside a completed road connected to the main road, then select edge-adjacent tiles extending the route (diagonal contact is not enough). Edit an unconfirmed plan by clicking selected tiles again. The lower container has only two buttons: **Build road** confirms the entire route, and **Dismiss** exits the tool without cancelling committed work. There is no cancellation after confirmation; unwanted completed roads can be destroyed subject to the normal access rules. The ground popup no longer offers road construction; canals keep their existing flow.
- While the confirmed road queue is being built, hide the cursor ghost and all lower-container buttons, showing only “Building roads…”. When the last saved deadline passes, automatically exit road-building mode, close the lower container and restore normal building visibility and controls. Returning after time away reconciles the saved deadlines rather than waiting for animations.
- Click a selected green road tile again to remove it from the unconfirmed plan, provided every remaining selected tile still has an edge-connected path to an existing completed road connected to the main road. That path may use other selected tiles. Removing the only tile is allowed; removing a necessary connection is refused with an explanation. The ghost is green for an allowed removal and red for a blocked one. The remaining steps are reordered when needed to build outward from their surviving road connections; no extra tiles are added.
- Dirt roads are free. With the farmer available and empty-handed, the entire plan is validated and saved atomically. The farmer walks to each site at his normal 180 ms per tile, then uses his pickaxe for five seconds per tile, in the displayed numbered order. Saved travel and work deadlines continue while the tab is hidden or closed; returning never restarts the queue. Roads stay within the farm map above the river and cannot replace fields, canals, buildings (including the market), reeds, or ground items. Decorative rocks and bushes are cleared when the plan is accepted.
- Completed player-built roads offer **Destroy** only when removal is allowed and the farmer is available and empty-handed. The button is hidden if removal would disconnect remaining roads from the main road, remove a building's reserved loading access, or affect the porter's active delivery or return route. The main road is permanent. The server checks these rules too. The farmer walks to the road, then uses his pickaxe for five seconds; saved removal completes even after reloading. Road and irrigation-canal removal provides no refund of materials or shekels.
- Buildings, roads and irrigation canals can replace decorative rocks and bushes/trees: confirmed construction clears scenery inside its footprint permanently. There is no standalone scenery-removal action and clearing gives no resources. Reeds, planted crops (including date palms), and placed decorations remain protected. Normal connectivity and other placement requirements still apply; cancelled or failed construction does not clear scenery.
- Newly created farms start with 6–8 randomly placed decorations, including at least 3 rocks and 3 bushes, plus two riverbank reed sources. All occupy distinct non-arable tiles above the river, avoiding the main road and permanent buildings. Reeds, bushes and rocks cannot occupy farmland. On existing farms, scenery displaced by the expanded southern farmland moves to vacant non-arable ground; reeds remain beside the river. Existing goods, buildings and work are preserved; cleared scenery does not respawn.
- New buildings can occupy ordinary **non-arable ground on either side of the main road**. Every tile of their footprint must be non-arable, empty and inside the map; even partial overlap with farmland, roads or water is forbidden. The building's footprint must border a completed connected road with an unobstructed access tile. Multiple buildings may share that tile; placement highlights it. Each building keeps its saved access point for routing and orientation. Access tiles remain walkable, and roads required by any building remain protected from removal. New canals cannot replace access points or player-built roads. Existing saved buildings are not moved by this placement rule.
- Finished flour/groats bags and bread baskets choose B or C inside the producing building's 2×2 footprint, whichever is nearest a connected adjacent road (ties prefer saved loading access, then B). Beer jars retain their bottom-left position. Goods show a quantity chip and do not occupy roads. Mill bags and bread are collected from the chosen nearby road; beer retains its saved loading tile.
- The farmer prefers connected roads, including for deliveries, but can leave them to reach fields and existing buildings. Buildings from older saves remain usable without road access and retain their existing output-placement fallback.
- Barley is both a crop and its own seed: keep some for planting rather than consuming or selling everything.

## Farm levels

In the isometric farm, the **Farm level N** button at the top opens the level dialog with current progression, next-level requirements, unlocks and the claim button. The farm popup also shows its current level. The granary automatically upgrades from **Lvl 1 (15 barley)** to **Lvl 2 (20 barley)** when farm level 7 is claimed, at no extra cost or construction time. Its label and capacity use the same farm-level rule, including existing saves already at level 7 or higher and granaries rebuilt later. Other buildings do not receive this automatic level upgrade. Neither an estate-level signpost nor a pennant is used in the isometric view.

Legacy flat view only: click the signpost on the left side of the estate, immediately above the road, to open the same level dialog. The following signpost presentation remains specific to that legacy view.

The signpost displays the current farm level in gold. The number changes to a large golden **+** when the next level can be claimed, including the spare-seed safety check. After claiming, it shows the new level number (or **+** if the following level is already ready); if requirements are no longer met, it returns to the current level number.

The signpost tile is permanently reserved. No part of a building's footprint may overlap it, and fields or irrigation canals cannot be placed on it.

The fixed market building's 2 × 2 footprint is not walkable. Farmer walking and work journeys route around it; its entrance on the main road remains accessible.

Leveling up is **manual**, not automatic. Meet every listed requirement, then press **Claim level**. The button stays disabled until the requirements and seed-safety check are satisfied. Required offerings are consumed when you claim the level, not while you are gathering them. Levels must be claimed in order.

### Playable levels

| Level reached | Requirements | Goods consumed on claim | Unlocks |
| --- | --- | --- | --- |
| 1 — First plot | Starting level | None | Irrigation, barley cultivation, farm storage |
| 2 — Grain keeper | Complete a river-connected irrigation canal; plant your first barley field; harvest at least 5 barley yourself; have 5 usable barley on the ground | 5 ground barley | First granary |
| 3 — Grain trader | Complete a granary; have 10 barley stored in granaries | 10 granary barley | Market entry and barley trading |
| 4 — River provider | Sell at least 5 barley; complete at least 20 crop harvests during level 3; have a full granary (15 barley), plus at least 1 unexpired ground barley or an already-planted barley field | 15 barley from the full granary | Fishing, fish storage, and normal happiness management |
| 5 — Caring household | Have 3 stored fish and 15 barley in completed granaries; have fed the farmer at least 1 fish; retain spare seed or an already-planted barley field | 3 stored fish and 15 granary barley | Mill, barley processing and hired porter |
| 6 — Brewer or Baker? | Complete a Mill; harvest 50 crop plantings during level 5; process 4 barley into either output; hold 2 processed goods in any combination | 2 Flour or Brewer's Groats, combined (Flour used first) | Brewery, Bread Oven, brewing supplies, bread making, beer and bread trading |
| 7 — Trusted supplier | During level 6, produce at least 15 bread or beer combined and sell at least 10 bread or beer combined; have 5 stored bread/beer combined | 5 bread/beer in any combination (bread used first) | Merchant requests, 20-barley capacity per granary, and the mill donkey (30 shekels) |
| 8 — Growing estate | Fulfil at least 3 merchant requests; have 20 barley stored in a completed granary; purchase a mill donkey; retain spare seed or an already-planted barley field | 20 granary barley | Warehouse and Small shrine |
| 9 — Established producer | Complete a warehouse; during level 8, harvest 100 barley and produce 30 beer/bread combined; store 10 bread or 10 beer | 10 bread, otherwise 10 beer (not mixed) | Date palms, dates treats, the produce and provisions market, and bread oven and brewery upgrades to building level 2 |
| 10 — Community member | Have 2 mature palms; during level 9, harvest and store 4 baskets of dates and produce 40 bread/beer combined; complete either a bread oven or brewery upgrade to level 2; hold the offering | 2 stored baskets of dates and 10 bread/beer combined (bread used first) | Mill upgrade to building level 3; barley withering; live market neighbours |

Unlocking a building gives permission to construct it; the level claim does not build it or pay its construction materials.

For level 4, the ground barley or planted field is retained. Farm-stored or carried barley does not satisfy this specific safeguard, and a field still being sown does not count yet.

Every playable level-up consumes resources. Reaching level 7 consumes 5 stored bread/beer in any combination, taking bread first and beer for the remainder. Pending, carried and listed goods do not count. Existing farms at level 7 or higher are not charged retroactively; retries do not consume the offering again.

Every successful level claim in either the isometric or legacy flat farm shows a congratulatory toast in the top-left corner with your new level, its name, and a short summary of unlocked features. It appears alongside the isometric procession without blocking play, disappears after 8 seconds, or can be dismissed manually. Reloading does not replay level-up toasts.

In the isometric farm, a successful claim also closes the level dialog and starts
a single celebratory procession: five evenly spaced lyre musicians cross the main
road from left to right in about 18 seconds. From the leader, positions 1, 3 and 5
are male and positions 2 and 4 are female. They do not block tiles, intercept clicks
or interrupt the farmer. Leaving the farm ends the procession; returning or
reloading does not replay it. A short lyre celebration plays once with the procession,
respecting the game's sound toggle and volume. Background music pauses during the
procession and resumes when it ends. Leaving the farm stops the celebration audio.

### How requirements are counted

- Level 10 counts date baskets only when a harvested load reaches warehouse storage, exactly once per saved job; merely picking fruit, current stock and purchased goods do not increment this counter. Bread/beer count when production completes. Both cumulative counters count activity during level 9 and remain earned after goods are used. Mature palms and the completed level-2-or-higher oven/brewery must still exist when claiming. Tending is optional. The offering consumes 2 stored date baskets and 10 stored bread/beer in any combination, taking bread first, in one transaction; retries cannot charge twice.
- New level-9 entrants receive baselines when claiming level 9. Existing level-9 saves without baselines begin tracking once on their first load after this update, before pending work settles; earlier level-9 activity cannot be reliably reconstructed. Existing palms, upgrades and stock are retained and count toward their respective requirements. Reloads never reset the counters.

- Level 8 checks current granary stock and permanent donkey ownership when claimed, alongside lifetime merchant requests. Farm storage, carried barley, ground barley, and unfinished granaries do not count toward the 20-barley offering. Claiming consumes 20 granary barley and keeps the donkey. Retain spare seed or an already-planted barley field, as with other barley offerings. Existing level-8 farms keep their level and are not charged retroactively.

- Lifetime totals are retained for harvests, harvested barley, production, fish fed, sales, and fulfilled requests. Level 4 counts only crop harvests completed during level 3; level 6 counts only crop harvests completed during level 5; level 7 counts only production and sales during level 6; level 9 counts only barley harvested and bread/beer produced during level 8. Bread and beer production can be mixed freely.
- The level-4 crop-harvest counter starts at zero when entering level 3 and increases once per harvested field, not per seed planted or unit of barley. Existing level-3 saves without an entry baseline start at zero on their first load after this update; earlier history cannot be reconstructed. Reloading does not reset it. The level-6 requirement similarly counts 50 fields harvested during level 5. Existing level-5 saves without a baseline start at zero on first load after this update; reloads preserve subsequent progress.
- Level 9 requires 100 barley (not 100 fields) harvested and 30 bread/beer produced after the level-7-to-8 claim. Existing level-8 saves without a baseline start the missing counter on their first load after this update; historical level-8 totals cannot be reconstructed. Adding the production baseline preserves existing barley progress and lifetime totals. The offering requires 10 of one kind in shared estate stock: bread is used first if at least 10 are available, otherwise beer. Pending or carried goods do not count toward the offering, and 5 bread plus 5 beer is not enough. Only the food offering is consumed; the warehouse is kept.
- Existing level-6 saves without a level-entry record start these two counters at zero when first loaded after this update; their lifetime totals and inventory are preserved. This one-time reset avoids treating older lifetime activity as current-level progress.
- Goods required as an offering must still be available in the specified location when you claim.
- Starting bundles and purchased barley do not count as barley you harvested yourself.
- A crop harvest currently produces 2 barley. Therefore, reaching the 5-barley harvest milestone requires at least 3 completed harvests.
- Bread and beer count as produced when their production batch completes, even before delivery to the farm. Purchased goods do not count as production.
- Sales requirements count completed NPC or player-market sales, not unsold listings. Merchant deliveries are a separate achievement.
- Previously sold goods and completed deliveries are not consumed or charged again by a level claim.

### Protecting your planting seed

- NPC barley sales, merchant boat deliveries and new player-market barley listings must leave at least **1 barley in estate storage** (farm, completed granary or warehouse combined), at every level, even with planted fields or enough shekels to buy more. Carried, ground, planted and already-listed barley do not replace this reserve. Selecting all stored barley disables confirmation with **You must keep 1 barley in your farm**; the server also rejects the sale, delivery or listing. This restriction protects against selling the last planting seed; it does not reserve barley against other uses such as meals or production. Existing listings are not cancelled.

A barley offering is blocked if it would leave you with no usable barley **and** no already-planted barley field.

- For level 2, exactly 5 ground barley with no other seed and no planted crop is **not enough**. Keep a sixth barley, or plant a field first.
- For level 3, the same rule applies to the 10-barley offering: keep an eleventh usable barley somewhere outside the offering, or have a planted field.
- For levels 2–3, spare seed can be on the ground, carried by the farmer, stored in the farm, or stored in a completed granary.
- Level 4 specifically requires at least one unexpired ground barley or an already-planted field, in addition to the full granary offering.
- Expired barley and barley delivered to a brewery do not count as spare seed.
- An already-planted field may be growing or ready to harvest. A sowing action that has not finished does not count yet.

### Level 10 feature direction and later levels

See [Features and economy by estate level](game-progression.md) for the separate
planning reference. Level 12, pen construction and lamb purchases are playable; feeding and growth are playable; shearing and wool storage are playable; processing and the proposed later features remain plans.
Sesame cultivation and oil milling are available at level 10. Sheep and wool production are
planned with processing for level 12, and flax is retained as a later idea.
Level 11 introduces kitchen meals using sesame oil. The four meal recipes and temporary benefits are defined in the Kitchen meals section below. NPC-market cedar resin and the scented-oil
workshop are deferred to a later level, not yet assigned. Cedar growing/imports
remain future ideas. A woven wool cushion can now be crafted after completing a spinning workshop; further craftable furnishings remain planned.

Level 12 is currently the highest claimable level.

- Level 10 is the intended milestone for access to most game systems, including the full core farm and social experience. Existing neighbourhood features remain available from level 7. Cooperative/social expansion remains planned. Barley withering applies to new planting jobs started at level 10; claiming level 10 does not activate unimplemented systems. Selected buildings, upgrades and additional features may unlock above level 10.
- Reaching level 11 requires a completed oil mill,
  a level-3 flour mill, 12 sesame fields harvested during level 10 and 12 oil jars
  produced during level 10. Claiming consumes 5 stored oil jars and 4 date baskets.
  Purchased goods may supply the offering, but activity objectives require the
  player's own work. Existing saves receive credit from verifiable saved history;
  otherwise the missing counters start at zero. The kitchen unlocks afterward
  and is not a prerequisite. Ziggurat construction is never required.

Levels above 11 cannot be claimed yet.

## Barley, irrigation, and storage

Seed collection uses the same walking pace as field-to-field planting travel,
including any applicable farmer wellbeing modifier. Short collection trips keep
their remaining collection time as a stationary pause at storage, not a slower
walk. Carrying some barley already does not change the travel speed.

- Batch planting uses the same happiness tiers as harvesting: **4 fields at 0–50%, 6 at above 50–90%, and 8 above 90%**. The available seed supply can reduce this limit. Selection and server validation both enforce it; unselected fields turn red when either limit is reached. Happiness is checked when starting the batch, so later changes do not shrink an accepted queue. Existing planting queues are preserved. This is a per-batch limit, not a limit on the estate's total planted fields.

The isometric harvest selection counter displays selected fields out of the
smaller of the happiness-based capacity and the number of currently ripe,
harvestable barley fields. For example, capacity 6 with 4 ripe fields shows
`1 / 4 fields` after selecting one. Once harvesting starts, progress uses the
accepted batch's total instead; the server's happiness limits are unchanged.

- Planting consumes 1 barley seed. Sowing takes 10 seconds, growth takes 30 minutes, and harvesting takes 10 seconds. A completed harvest normally yields 2 barley; eligible level-10 barley yields less if left ripe (see below).
- **Plant barley** opens field selection, including when only one empty irrigated field is available. It replaces the separate single-field planting button and is hidden on unirrigated tiles, even if other fields can be planted. Select one or more eligible fields (they need not touch), then confirm. Yellow stripes mark available fields; selected fields are green. Once all available carried and stored seeds are assigned, remaining fields turn red and cannot be selected until another is deselected.
- Each selected field reserves 1 barley, using carried barley first and stored barley only for the shortfall. With no other task underway and either empty hands or carried barley, the farmer collects any additional seeds from a stocked granary or otherwise the farm. If carried barley is sufficient, he goes directly to the fields. Each field takes 10 seconds plus travel and starts growing independently. The carry chip includes unused seeds and any excess carried barley. Other farmer actions and market visits are blocked during the job.
- Batch planting and reserved seeds survive reloads. The full planting queue continues while the tab is hidden or closed: server deadlines account for seed collection, travel and 10 seconds of sowing per field. On return, completed fields have already grown for the elapsed time since their individual planting deadlines; unfinished work resumes with only its remaining time. New batches save road-preferred routes from the farmer's current position to seed storage and then between fields, at his speed when the batch starts. The animation follows these same routes and deadlines rather than restarting a separate walk after each sync. **Stop after this field** finishes any active sowing and returns unused carried seeds to the farmer (with their original expiry), and unused stored seeds to storage; stopping before sowing returns all unused seeds immediately.
- Clicking growing barley shows a small horizontal progress bar beneath its description, indicating progress from planting to harvest readiness.
- Planting requires suitable irrigated ground. Connect canals to the river; an isolated canal does not provide a working water supply.
- Canal construction and removal each take 5 seconds.
- Select a completed canal and choose **Destroy** to have the farmer approach and
  use his pickaxe to remove it. The farmer must be idle and empty-handed. The
  button is hidden while any cardinally adjacent field contains crops (sown,
  growing or ripe), or if removal would disconnect another canal from the river.
  These crop/connectivity checks are also enforced by the server. Removal uses
  saved timestamps and completes even if the page is closed or reloaded.
- Exposed barley on the ground or carried by the farmer perishes after **3 days**. Store it to protect it.
- The farm popup has no manual barley-withdrawal button. It shows a storage action when carrying barley, disabled if the farm is full; task-driven collection from farm storage remains available.
- Ordinary pickups allow up to 2 barley at once. **Harvest multiple fields** allows **4 ripe fields at happiness 50% or below, 6 above 50% through 90%, and 8 above 90%**, not necessarily adjacent. The compact selection panel shows the selected count/limit and time estimate; its **Info** button opens a dialog with current happiness, capacity tiers, selection instructions, and harvesting details. Yellow stripes mark candidates and green stripes mark selected fields. At the limit, remaining ripe fields turn red; deselecting below the limit turns those candidates yellow again.
- Multi-field harvesting starts with empty hands. The farmer visits each field and harvests for **10 seconds per field plus travel**, accumulating **2 barley per fresh field, or 1 per withering field** in his hands (up to **8, 12, or 16 barley**, according to the batch's limit). The carried-item chip updates after each harvest. After the final field, he automatically delivers to completed, reachable storage: granary, then warehouse, then farm. Each stop deposits only what fits; surplus stays in his hands when all storage is full. Capacity is checked again on each arrival. Before any granary or warehouse exists, harvested barley remains carried for manual storage. Delivery legs are saved on the server and continue while away; animation callbacks cannot deposit early or twice. Stopping during a field finishes that field and delivers the barley already harvested.
- The whole harvest queue continues while the tab is hidden or closed, using server deadlines for travel and each field. Returning catches up completed harvests and resumes unfinished work with its remaining time. Harvested barley and achievement counts are credited once; its expiry starts at the first completed harvest, not when the player returns. **Stop after this field** also remains effective while away.
- The server locks the harvest limit using current happiness when the batch starts. Later happiness changes, including while offline, do not shrink or expand that accepted batch or discard carried barley. Existing saved batches keep their original four-field limit. Harvest batches survive reloads and continue offline. **Stop after this field** finishes the active harvest and keeps its barley carried, leaving the remaining fields untouched. Other farmer tasks are blocked during the batch.
- The farm stores 5 barley. The completed granary stores 15 barley before level 7, then automatically increases to 20 at level 7, with no rebuilding or extra cost. The warehouse adds another 20 barley, for 45 total storage at level 8 once constructed. Only one granary and one warehouse can be built.
- The brewery's barley supply is separate from general storage and cannot be used as a substitute granary.

Barley popup titles show a stage tag: Seeds, Growing, Ripe, or Withering.
Sesame uses the same tags, showing Growing once its seedlings emerge.
Date palms show Sapling, Growing, or Ripe beside their popup title, using the same tag style.

Floating numbers show **points earned**, not quantities of goods. Each barley
harvest shows **+10**, including reduced-yield withered barley; sesame shows **+20**.
The number rises from the harvested tile and fades over 1.5 seconds without
delaying the farmer. Keeping a caught fish shows **+5** at the storage destination,
after the confirmed deposit and visual arrival. Other farmer and porter deliveries,
including split deliveries, earn no points and show no floating number. Purchases
and ground drops do not trigger it. Effects do not replay work completed while away.

### Barley withering (level 10)

- Only barley from planting jobs started at estate level 10 or above can wither. Existing crops and planting queues remain protected, including older saves with no eligibility marker. Date palms and stored inventory are unaffected.
- For the first **24 hours after ripening**, a field yields **2 barley**. At exactly 24 hours it changes to the approved withering artwork and yields **1 barley**. At exactly **48 hours after ripening**, unharvested barley disappears automatically and the irrigated tile can be sown again; no clearing action or refund is required.
- The barley popup shows its crop stage and time until withering or automatic clearing. Both countdowns include progress bars that fill from left to right: “Withers in” covers the first 24 hours after ripening, then “Clears automatically in” covers the following 24 hours. Growth and decay continue while away, using saved server timestamps.
- Yield is fixed when the farmer actually starts harvesting that field, not when the player selects it or when its animation completes. A field that expires during travel is skipped and the accepted queue continues; already harvested barley is still delivered normally. Reloads cannot duplicate the yield. Crops already being harvested are not removed mid-job.

## Date palms (level 9)

The approved tending animation runs during real **Tend palm** jobs. The temporary
tending and date-delivery preview buttons and test scene objects have been removed.

The temporary date-harvesting preview has been removed. The approved sickle
animation remains active for real harvests. The main toolbar's shadow-testing
selector has also been removed; farm and market shadows follow local time.

After harvesting, the farmer carries two baskets using the approved carrying
sprites and walking frames along the saved warehouse route. The baskets disappear
on arrival and normal idle behaviour resumes. Reloading during delivery shows the
current position and carrying pose; reduced motion uses the still carrying sprite.
Delivery timing and exactly-once storage remain server-authoritative.

- Click empty, river-irrigated arable ground and choose **Plant date palm**. Each permanent, one-tile palm costs **25 shekels**, with an initial maximum of **2 palms**. The farmer needs empty hands and no other task underway. Planting takes 10 seconds plus travel; payment and the accepted job are saved immediately.
- In the isometric view, **Plant date palm** first opens a lower panel with the price, **Confirm** and **Cancel**. The chosen tile stays yellow while this panel is open; panning or clicking elsewhere does not change the planting target. Only Confirm submits the planting job and spends shekels; Cancel does neither. Availability is checked again at confirmation.
- Planting uses the farmer's sowing motion on the right side of the palm's tile, without changing the arable ground into barley seed rows. A small work bar and a lower circular progress meter/countdown follow the saved job. The sapling appears when planting finishes; the farmer remains beside it before normal idle behaviour resumes. Returning during work shows its current phase rather than restarting it.
- The sapling takes **24 hours after planting** to mature; its first **2 baskets of dates** are ready at that point. After harvesting, the same tree takes **24 hours** to ripen its next 2 baskets without care. Replanting is unnecessary. Unpicked ripe fruit waits without spoiling and does not accumulate additional batches. A basket, not an individual date, is the inventory unit; the dates-basket sprite represents it.
- During the **first 12 hours after harvest**, choose **Tend palm** once to halve the remaining ripening time. Tending immediately gives a 12-hour cycle; tending after 6 hours gives a 15-hour total cycle. At exactly 12 hours the window closes; no extra time is added. The farmer needs empty hands and must be available, walks beside the palm and works for 10 seconds. No water or shekels are consumed. The server records the reduction when the action is accepted, independently of animation, and prevents repeat tending in the same cycle. Initial sapling maturation cannot be accelerated. Existing saved ripening deadlines are preserved; those legacy cycles become eligible only after their next harvest.
- When tending is available, the isometric palm popup shows a live countdown to the end of its tending window and the time saved by tending now. Once unavailable, an info alert replaces that countdown and action. Tending sends the farmer to the right side of the palm's tile to kneel and loosen soil with a small hand hoe. A small work bar and the shared lower circular progress/countdown follow the saved schedule. He remains beside the tree afterward before resuming normal idle behaviour; returning during work resumes its current phase without reapplying the benefit.
- The popup shows maturity/ripening progress and remaining time. The isometric map uses distinct sapling, bare, flowering and ripe palm sprites. During initial growth it shows the sapling for 12 hours, bare palm for 6 hours, then flowers for 6 hours. After harvest, the palm is bare for the first half of growth and flowering for the second half; tending accelerates this visual progress too. These cosmetic stages never change the saved harvest deadline or yield. Returning after time away shows the current stage immediately.
- Harvest **one palm at a time**, taking 10 seconds plus travel and automatic delivery to the **warehouse only**. Each harvest collects exactly **2 baskets**, reserving both storage slots before starting. A completed, reachable warehouse with at least 2 free slots is required. With fewer than 2 free slots—including when there is only one—the button is disabled and reads **No storage space**; the server also rejects the action. There are no partial harvests, multi-palm queues or happiness-based barley field limits for palms. Finish delivery before selecting another palm.
- In the isometric palm popup, a left-to-right ripening bar and countdown show when dates will be ready. **Harvest dates** appears when ready and available; an info alert explains blocked actions, including insufficient storage. Starting a harvest closes the popup, saves the full job immediately, and sends the farmer to the right side of the palm's own tile. He performs the approved sickle motion with separate baskets appearing during the first stroke, a small work bar and a lower circular progress/countdown. Reloading or returning resumes the saved phase. After harvesting he walks to the warehouse on the saved delivery route; the approved two-basket carrying animation is active during this trip.
- The warehouse stores **5 baskets of dates**, separately from other goods. Neither the farm nor the granary stores dates. Resources shows baskets; only the warehouse popup shows their stock/capacity. There is no ground-dropping or manual storage step. Existing stock is preserved rather than truncated if it exceeds the new limit; consume it before harvesting again.
- Planting, growth, harvest and delivery continue while away. Saved server times, not animation completion, determine progress. Dates are credited once when the delivery arrives. Barley batch planting/harvesting and barley progression totals exclude palms.
- In **Manage estate → Farmer**, one stored basket of dates gives **+10 happiness**, capped at 100, with an independent **8-hour cooldown** (matching fish). It does not replace the automatic barley meal and does not count as feeding fish.
- The isometric arable-ground popup offers **Plant date palm** from level 9 when planting is available, after Plant barley. The Farmer tab displays dates alongside the other treats, with a basket icon, happiness benefit, availability and cooldown.
- The **Produce and provisions** market stand opens at **level 9**. Dates are its first tradable crop: buy one basket for **5 shekels** or sell one stored basket for **2 shekels** to the merchant. The stand also supports player listings using the existing trading rules. Other displayed produce is decorative for now.
- Purchased dates go directly into completed warehouse storage. Purchases cannot exceed its date capacity or occupy space reserved for a harvest already underway. Sales use stored dates only. Buying dates does not count toward the requirement to harvest and store dates for level 10.
- The stand sits beside the baking stand with a gap between them. Its merchant greets the farmer when approached, and clicking the stand or merchant opens the usual trading flow. Quantities reset to one whenever the market popup opens.
- Date recipes and automatic porter harvesting remain **not implemented**. Existing level-9 entry requirements are unchanged.

## Buildings

### Destroying buildings

- In the isometric farm, a completed player-built building's popup offers **Destroy the building** when demolition is safe. The starting farm cannot be destroyed. For the brewery and other buildings, this button is hidden while demolition is blocked and appears as the last action when available. All server demolition safeguards still apply. Once donkey milling preparation is finished, the donkey working at the mill does not block demolition of unrelated buildings; its own mill stays protected.
- A confirmation dialog asks **Are you sure you want to destroy [building name]?** Cancel leaves everything unchanged. Confirming removes the building immediately, frees its footprint/loading tile, and returns no construction materials or upgrade payments. Rebuilding requires paying the normal costs again.
- Granaries and warehouses must contain zero barley. Uncollected finished goods must be collected first. Buildings under construction or upgrade cannot be destroyed; active farming/production work and deliveries must finish first.
- Warehouse removal requires its own inventory to be empty, including dates, even if the farm has free space. Removal must not strand reserved production or deliveries. No stored inventory is silently discarded or moved to another building by demolition.
- Dates, sesame, oil and wool require a completed warehouse. Without one, date/sesame harvesting, oil production and shearing cannot start; rebuild the warehouse to resume. Growing crops and animals may remain, with their normal growth, feeding and expiry rules. An idle producer alone does not prevent warehouse demolition.
- Finished oil waiting at a mill continues to reserve warehouse space, as does oil being produced or delivered. Use or sell the stored goods and collect pending oil before removing the warehouse. There is no unlimited overflow storage. Resources that support farm storage can still use its remaining capacity without a warehouse.
- Unused supplies inside an idle brewery are lost with it, as stated in the confirmation dialog. A shrine cannot be destroyed while its blessing is active.
- The server checks ownership, the latest farm version, storage and work state again on confirmation. The initial farm and other players' buildings cannot be removed through the API.
- Granaries, mills, bread ovens and breweries can be built through Manage → Build in the isometric farm, paying the full construction cost. The mill unlocks at level 5, occupies 2×2 tiles and costs 2 reed and 4 clay; construction takes 2 minutes. The brewery unlocks at level 6, occupies 2×2 non-arable tiles and costs 4 reed, 6 clay and 2 stored brewing jars (not empty jars); construction takes 3 minutes. Its button checks materials, farmer availability and existing ownership like the bread oven. Choose a green placement beside a completed connected road, then confirm. Cancelling placement spends nothing. The farmer walks to the loading tile and works with his pickaxe; the saved construction timer continues after reloading. Brewery production controls and active artwork in the isometric view remain a separate migration step; other building placement remains planned.

Buildings occupy a 2 × 2 footprint, except the Small shrine (1 × 1). All require suitable free space.

Every player-built building, including the shrine, must border a completed road connected to the main road and have a free loading tile. Diagonal contact, disconnected road fragments, and unfinished roads do not qualify. Placement previews turn red whenever any requirement is unmet, including missing road access. This is the default rule for future buildings unless an explicit exception is introduced.

| Building | Materials | Construction time | Availability |
| --- | --- | --- | --- |
| Granary | 2 reeds + 3 clay | 2 minutes | Level 2; maximum 1 |
| Mill | 2 reeds + 4 clay | 2 minutes | Level 5 |
| Brewery | 4 reeds + 6 clay + 2 brewing jars | 3 minutes | Level 6 |
| Bread Oven | 4 reeds + 6 clay + 2 baking tools (6 shekels each at the NPC Baking market) | 3 minutes | Level 6 |
| Small shrine (1×1) | 2 reeds + 4 clay | 2 minutes | Level 8; maximum 1 |
| Warehouse | 4 reeds + 6 clay | 3 minutes | Level 8; maximum 1 |

Storage bonuses and completed-building milestones apply only after construction finishes. Reeds and clay each take 10 seconds to gather.

Every building under construction shows a small blue progress bar at the bottom of its footprint. The filled portion shows elapsed construction time and the unfilled portion shows the time remaining. It uses saved construction timestamps, resumes correctly after reloads, stays behind the farmer, and disappears when construction finishes.

### Production building upgrades

Building levels are separate from estate levels. The Mill, Bread Oven and Brewery support building levels 1–3. Existing buildings without upgrade history and newly built buildings start at building level 1.

| Building | Estate level required for building level 2 | Estate level required for building level 3 |
|---|---:|---:|
| Mill | 8 | 10 |
| Bread Oven | 9 | 11 |
| Brewery | 9 | 11 |

Estate progression currently reaches level 12. The level-3 mill upgrade unlocks at estate level 10; level-3 bread oven and brewery upgrades unlock at estate level 11. Previously purchased mill upgrades, including upgrades already in progress, are retained regardless of the new gates.

| Mill level | Upgrade price | Upgrade time | Farmer batch | Donkey batch |
|---|---:|---:|---:|---:|
| 1 | — | — | 5 minutes | 15 minutes |
| 2 | 100 shekels | 5 minutes | 4m 15s | 12m 45s |
| 3 | 200 additional shekels | 10 minutes | 3m 30s | 10m 30s |

All three buildings use the same upgrade prices and times above. Level 2 reduces base production time by 15%; level 3 reduces it by 30%, not cumulatively. Bread baking takes 5m / 4m 15s / 3m 30s, and beer brewing takes 15m / 12m 45s / 10m 30s at building levels 1/2/3.

Active mill, bread oven and brewery upgrades use the same construction-site animation with a separate bricklaying worker and a progress bar above the site. Finished goods remain available for collection. The normal building returns when the saved upgrade finishes, including after time away. Completed past upgrades do not replay the animation. The same renderer is registered for other buildings for future upgrades; this does not unlock their upgrade controls or change their level requirements.

Upgrade sequentially, with one building upgrade per estate at a time. Pay upfront; the farmer remains available. Finish the building's current production before upgrading. During an upgrade no new production can start there; finished goods can still be collected. Ingredients and output quantities are unchanged. The footprint and road access are unchanged.

The isometric mill, bread oven and brewery upgrades can be started while the farmer is idle, carrying goods,
working elsewhere, sowing or harvesting. It never interrupts or assigns work to
the farmer. Production in the building and other active building upgrades still block it.
All three hide their upgrade explanation and button until the next tier's estate
level is reached, and hide them at maximum building level. An upgrade already
underway still shows its progress and countdown.

The isometric bread oven reuses the mill's upgrade icon and layout, with the benefit explanation and upgrade button after production actions and before demolition. In every building popup, **Destroy the building** is always the last action button when available. At estate level 9, pay 100 shekels for a five-minute upgrade to oven level 2; baking then takes 4m 15s per batch. During the upgrade, the oven becomes a construction site with a separate animated builder and a left-to-right progress bar above it. The farmer remains available. The saved timer determines progress after reloads or time away; the normal oven artwork returns automatically at completion. Recipes and output capacity stay unchanged. The level badge updates when the saved upgrade completes.

The isometric mill, bread oven and brewery popups disable available upgrade buttons when requirements or funds are missing. During an upgrade they show progress and remaining time instead of production controls. Upgrades persist through reloads and finish offline; improved production times apply only to jobs started after completion. The brewery uses the same upgrade icon, explanation, construction animation and progress/countdown. At estate level 9, its level-2 upgrade costs 100 shekels and takes five minutes; fermentation then takes 12m 45s. Its level badge updates at completion, and the next upgrade stays hidden until estate level 11. Level 3 is the current maximum. Storage-building upgrades remain planned.

### Estate storage and warehouse

In the isometric scene, the farmer's **Store** action requires room for the whole pile, including capacity reserved for porter deliveries. Otherwise a disabled button explains the storage shortage. Partial pickup is a porter benefit, not a manual farmer action.

The same rule applies to flour and groats at the mill. For mixed stacks, **Store** remains available if either resource present can fit; it shows **No storage space** only when none of the available bags can be stored.

The warehouse uses four free non-arable ground tiles (2×2) and a connected road, just like other large buildings. It replaces the second granary unlock. Existing second granaries convert in place, retaining their barley and construction progress.

| Resource | Before warehouse | With completed warehouse |
| --- | --- | --- |
| Bread, beer, flour, groats | 10 each | 20 each |
| Reed, clay | 6 each | 16 each |
| Barley (at level 7+, including completed granary) | 25 total | 45 total |
| Fish | 5 | 5 |
| Baskets of dates (level 9) | 0 | 5 |

Warehouse construction is playable in the isometric farm at level 8 through Manage → Build Warehouse. Build one per estate using 4 reeds and 6 clay on an empty, non-arable 2×2 footprint beside a completed connected road. The shared red/green ghost and yellow loading-tile preview precede confirmation. Materials are consumed once on confirmation, and the three-minute construction deadline is saved immediately. The farmer approaches and performs the existing construction animation; reloads or time away do not restart or delay completion. Preview and completed building use the isometric warehouse artwork.

Each resource has its own limit: bread never uses flour or material space. Equipment and empty jars remain separate. Existing stock above a new limit is preserved; use or sell it before adding more.

Resources shows one usable stored total per resource, without capacities or location breakdowns. Barley combines the farm, completed granary and completed warehouse; carried barley, ground bundles, production reservations and uncollected output are excluded.

Farm and warehouse popups use matching compact stock/capacity tables showing each building's actual inventory. Fish appears only at the farm from level 4; date baskets join the warehouse from level 9 with capacity 5. Barley retains its separately persisted farm, granary and warehouse stocks. Bread, beer, flour, groats, reeds, clay and dates now have persisted quantities keyed by storage building ID, plus a combined usable estate total. Completing a new warehouse never moves existing located goods. On the one-time migration, legacy goods stay at the farm up to its capacity; any existing overflow is preserved at the completed warehouse, and dates remain warehouse-only. Nothing is discarded, including legacy over-cap stock.

New deposits and purchases fill warehouse space first, then farm space. Spending shared goods (markets, ingredients, offerings and treats) uses farm stock first, then warehouse stock; other goods never shift location as a side effect. Baking and brewing supply trips visit the actual ingredient stores, including both locations if needed. Equipment and empty packaging jars remain estate equipment/supplies rather than warehouse cargo. The farm and warehouse popups offer contextual Store actions for carried goods; these follow the same delivery priorities as the farmer popup, rather than forcing delivery into the clicked building.

Storage deliveries animate visits to available buildings in this order: barley goes to the granary, then warehouse, then farm; flour, groats, bread, beer, reed and clay go to the warehouse, then farm. Only completed buildings contribute storage. Split loads continue to the next building, with remaining production cargo retained between stops and across reloads. Fish remains farm-only. References below to delivering goods to the farm mean estate storage, using these priorities.

Click riverbank reeds to **Collect reeds**, or empty non-arable ground immediately above the river to **Collect clay**. Choose a quantity with **− / +**, then select **Collect clay** or **Collect reeds**. The available storage space is shown above the controls; **Cancel** closes the selection before collection starts. The farmer visits the source once and gathers the selected amount continuously, taking **10 seconds per unit**, plus travel and unloading time. The lower panel shows the collected quantity, progress and remaining time. Collection gives no points.

The whole batch's destination slots are reserved when confirmed. The farmer automatically carries the load to the **warehouse first**, then the **farm** for any overflow, without returning to the source. Only completed warehouses provide space. Each deposit credits only its destination, exactly once. Gathering and delivery continue from their saved schedule while the game is closed or the tab is hidden; reloading neither restarts the job nor duplicates materials. The farmer is busy until the delivery is finished.

Materials already carried from an older gathering job or picked up from the ground can still be stored or dropped manually. Dropped materials do not expire and count toward construction materials. Drops cannot occupy water, roads, crops, canals, scenery, buildings or another kind of ground item, or lie outside the map. Barley drops still require arable ground. Resources shows the stored total. Construction consumes stored materials first, then ground piles.

When all material storage slots are occupied or reserved, the ground popup disables clay collection and displays **Clay storage is full**, and the river-reeds popup disables reed collection and displays **Reed storage is full**. Each check uses that resource's independent capacity, including completed warehouse capacity.

The farmer collects the whole finished production pile only when it fits across the estate, visits the warehouse first, then the farm for overflow, and uses the existing carrying and brief unloading animations. Interrupted manual deliveries retain their cargo and can be resumed with Store. The porter retains partial pickup and road-only routing, with each saved trip targeting a specific storage building. His offline catch-up credits that destination exactly once. Market purchases and listing returns also require storage space.

To clear unwanted materials from ground tiles, click a dropped reed bundle or clay pile and choose **Destroy reeds** or **Destroy clay** in its popup. This immediately and permanently removes one unit, with no refund or transfer into storage; the pile disappears when empty. Resource totals update accordingly. Other piles and separately stored or carried materials are not removed. River reed plants are not destroyed by this action.

In the isometric map, **Collect clay** is offered only on empty non-arable
riverbank ground, not on arable tiles beside the river.

## Farmer happiness and feeding

While the farmer is busy, clicking tiles still shows their normal descriptions, stocks and progress. All tile-popup action buttons and production selectors are hidden. The popup close button remains visible and usable. Actions reappear with their normal availability when the farmer finishes; independent donkey and porter work does not itself make the farmer busy.

Click the farmer to see happiness and the next-ration indicator. Hunger and happiness are related but separate: a treat improves happiness without replacing a barley ration.

During empty-handed travel the farmer uses a walking sprite and returns to his standing pose when movement finishes. He faces left or right to match his travel direction, keeping his last facing direction when moving vertically or stopping. Carrying, fishing, and work actions retain their specialized poses.

### Mood tiers

| Happiness | Mood |
| --- | --- |
| 70–100 | Happy |
| 40–69 | Content |
| 0–39 | Unhappy |

Happiness cannot exceed 100 or fall below 0.

### Levels 1–3: introductory protection

- Happiness cannot fall below **70 (Happy)**.
- Happiness above 70 can still decay, but stops at the protected floor.
- Barley shortages do not lower happiness or slow the farmer during these levels.
- Automatic barley feeding continues normally; protection does not make food free.
- Existing introductory farms below 70 are restored to the floor when their state next refreshes.

### Level 4 onward: normal happiness management

Normal decay begins when level 4 unlocks fishing. The happiness clock starts fresh at that claim; time spent in the protected levels does not create a penalty afterward.

Manage estate has a Farmer tab with Happiness and Next meal round meters, mood and meal guidance, and fish/bread/beer/dates treat actions. Fish unlocks at level 4; bread and beer at level 6; dates at level 9. Treats require stock, happiness below 100%, and their independent cooldowns to be complete. Cooldown buttons remain visible even when stock is empty. Resources is a read-only inventory grouped by type, with no feeding controls.

In the isometric farm, **Manage** at the top right opens the estate drawer with
Resources and Farmer controls. The Build tab previews the granary, mill, brewery, bread oven, warehouse and small shrine with
their artwork, descriptions, material requirements and level locks. Building
placement is available for the granary; other Build buttons remain disabled pending migration.
The isometric interface contains no links or selector option to switch
to the flat farm.

Granary building-placement interface: a green building and footprint
indicate a valid location, red indicates a blocked location, and yellow marks the
loading tile. This presentation has been tested; the temporary test button has
been removed. Choose a location, then confirm **Build granary**. Construction costs
2 reed and 3 clay and takes 2 minutes, continuing while away or after a reload.
Normal level, material, ownership and farmer-availability requirements apply.
Cancel or Escape exits placement without spending materials.

- Above 50, happiness loses 1 point every **12 minutes**.
- At or below 50, it loses 1 point every **6 hours at levels 4–9**, and every **2 hours from level 10 onward**. Shrine and sleep reductions still apply.
- Reaching level 10 starts a fresh decay interval so earlier-level time is not charged at the faster rate.
- Without food or treats changing the score, 100 drops to 50 in 10 hours, then to 49 after another 6 hours at levels 4–9, or another 2 hours from level 10.
- Decay continues while offline. Refreshing or reopening the game does not restart the clock.
- An Unhappy farmer walks at 90% of normal speed. Hunger makes movement take 1.75 times as long. If both apply, only the stronger slowdown is used; they do not multiply together.

### Automatic barley rations

- After cultivation begins, the farmer automatically needs **1 stored barley every 24 hours**.
- Rations use barley in the farm or completed granaries, not ground bundles, carried barley, or brewery supplies.
- A consumed ration adds **10 happiness**, capped at 100.
- Without stored barley, the farmer becomes hungry. Missed rations do not build up a debt that must all be repaid later.
- From level 4, a food shortage can lower happiness to 50, but the shortage itself cannot lower it further or create an Unhappy mood. Independent natural decay can still take happiness below that point over time.
- Feeding does not instantly erase all lost happiness; it adds its normal boost.

While the farmer is busy, all four treat buttons (fish, bread, beer and dates) are gray and disabled, with “Farmer is busy” inside the button. No treat is spent. Once work ends, stock, happiness and each treat’s cooldown determine availability again.

### Farmer treats

| Treat | Happiness boost | Cooldown after giving it | First available |
| --- | --- | --- | --- |
| 1 stored fish | +10 | 8 hours | Level 4 |
| 1 beer | +15 | 12 hours | Level 6, once beer is available |
| 1 bread | +15 | 6 hours | Level 6, stored bread |
| 1 basket of dates | +10 | 8 hours | Level 9 |

- Fish, beer, bread and dates have **independent cooldowns**. Giving one does not delay the others.
- The first fish treat has no initial waiting period. Its cooldown begins when you actually give a fish.
- Treats are consumed when given and never raise happiness above 100. At full happiness or during a cooldown, the action does not consume goods.
- Treats do not remove hunger or reset the automatic barley-ration schedule.
- Give stored treats through the Farmer tab. The brewery also supports giving beer, including beer from a ready batch.
- During a cooldown, the button displays the remaining wait time.

### Market leaderboard

Switch between **Your neighbourhood** and **All Sumer** using the two tabs at the top, styled like the market Buy/Sell tabs. The **Rank by** selector and Refresh button apply to the selected tab; switching tabs retains the chosen ranking metric.

The signpost to the right of the beer stand opens the leaderboard once you can enter the market (level 3). Choose **Your neighbourhood** or **All Sumer**, then rank by estate level, available shekels (excluding market-order reservations), or lifetime barley harvested. Harvesting counts barley earned from fields, not purchases or current stock; spending or donating goods does not reduce that total.

Each view shows up to ten named farmers with a saved neighbourhood, including offline members, with their portrait, farmer name, city and neighbourhood. Private neighbourhood members can appear globally, but invitation codes and account names are never shown. Your row is highlighted; if outside the top ten, your own rank is shown below. Equal scores share a competition rank (1, 1, 3); a stable internal ordering limits ties at the cutoff to ten displayed farmers.

Rankings use the latest saved server progress when opened, changed or refreshed; they are not a live feed. Unreconciled offline work appears after the farm next updates. Opening the board does not advance anyone's farm. There are no ranking rewards, seasons or combined prosperity score yet. The current development-player limitation still applies; this is not production authentication.

## Fishing

- Fishing messages and **Stop fishing** use the shared lower action container. The marked area is red while preparing or cooling down, and green when ready to cast. Short countdowns show the fish's approach and the retry cooldown; clicks outside the area prompt you to tap inside it. Reduced-motion settings do not prevent fishing from becoming ready.

- The isometric river is two rows wide, extended one row south. The farm-side bank, farmland and irrigation connections remain unchanged. The ambient fish gently swims north and south between both rows while roaming east and west, staying inside the banks.

- Isometric fishing: from level 4, **Go fishing** on either river row walks the empty-handed farmer to the nearest reachable farm-side bank tile to the selected water. He casts once on arrival; the fish swims into the marked area. Once it arrives, tap ahead of the fish in that area to cast, or use arrow keys to aim and Space to cast. Each attempt animates the rod, including retries after a miss. The existing server rules decide catches after 0.4 seconds and enforce the 2-second retry cooldown. A catch ends fishing and leaves the farmer visibly holding 1 fish. Click the farm to **Store fish**, or the river to **Release fish**; he walks there to deliver it. **Stop fishing** cancels without a catch. Reloading restores an active session without replaying the arrival cast. River tiles stay opaque and the fish stays at 75% opacity.

- Fishing unlocks at level 4. Click the river with the farmer's hands empty and choose **Go fishing**.
- Before level 4, the Fish treat block in the Farmer tab uses the disabled-button colours and shows its unlock level. It returns to its normal colours when unlocked.
- Resources shows usable stored totals. The farm popup shows its own quantities/capacities; contextual fish-delivery controls also show available fish space.
- The farmer walks to the river. Aim ahead of the moving fish and click/tap to cast; keyboard controls use arrow keys to aim and Space to cast.
- The cast lands after 400 milliseconds. There is a 2-second recovery between casts. Missing costs no resources.
- Fish change direction and speed. Catching is an active minigame, not a guaranteed completion timer.
- A successful catch gives the farmer 1 fish and ends the session. Bring it to the farm to store it, or release it at the river.
- A carried fish cannot be dropped on the ground or delivered to the granary or brewery. Store or release it before other physical work.
- The farm holds up to **5 fish**, separately from barley storage.
- Fishing does not catch fish automatically while you are away. Stored fish currently do not spoil and cannot be sold or withdrawn.

## Milling barley

Production times in the milling, brewing and baking descriptions below are for building level 1. Completed building upgrades reduce those times as listed under **Production building upgrades**; batch inputs and outputs stay the same.

**Production never waits for animations.** Once the server accepts a production
action, it immediately reserves/consumes the ingredients and saves its schedule.
Manual milling and baking include the time to walk the saved supply route at normal
walking speed (including the farmer's happiness/hunger modifier at departure). Donkey milling also includes fetching and leading the donkey to
the Mill. Recipe time starts at the saved arrival time, without an extra wait.
Already-supplied breweries start immediately. Switching tabs, closing the game or
reloading does not pause an accepted job: returning shows the elapsed progress or
finished goods, without waiting for missed animations. The farmer is occupied
during preparation; donkey milling releases him automatically once the supply trip ends.
The oven and mill remain visually idle during preparation. Their busy sprites and
production bars appear after the farmer/donkey arrival is shown or reconciled to
the building when catching up. This visual transition never delays saved production.
Wait for confirmation that the job was saved; rejected or unsent requests cannot
start offline.

### Manual milling

Flour and groats each reserve their own estate storage space. Stored stock,
finished bags waiting across all mills, bags being delivered by the farmer or
porter, and the full output of an accepted milling job together cannot exceed
**10 per resource with the farm alone**, or **20 with a completed warehouse**.
For example, 3 stored flour leave room for at most 7 flour bags outside storage;
groats have a separate allowance. A new batch requires room for its entire output
(1 bag with the farmer, 3 with the donkey). Unavailable recipe buttons are hidden.
Market purchases and cancelled sale listings cannot take these reserved spaces,
and warehouse removal cannot strand reserved mill goods. Collecting bags moves
their reservation into storage rather than freeing space; using or selling stored
goods frees space. Existing saves above the limit retain their goods, but cannot
produce or buy more of that resource until enough space is available.

In the isometric farm, a completed mill offers **Make flour**, followed by
**Make groats**, when the farmer is available and empty-handed. If combined
completed storage has fewer than 2 barley, both are replaced by the disabled
**You don't have enough barley** button. The saved trip visits stocked granaries
before farm storage when topping up. On arrival, the farmer pushes the lever and
a small progress bar shows milling progress. Finished batches display the existing
bag sprite with their total count; the popup lists flour and groats separately.
Click the bags to highlight their silhouette with a warm yellow outline and choose **Store**.
All finished goods waiting outside production buildings—including yarn, bread, beer and oil—use this same yellow selection outline.
Selected barley bundles, reeds and clay lying on the ground use the same yellow
silhouette outline instead of highlighting the tile underneath.
The farmer walks empty-handed to the mill's loading tile, collects the bags,
then carries them to storage and faces the building while unloading. With only
the farm available, he delivers there. With a warehouse, new deliveries fill its
available space first, with a farm stop for any remaining bags. Existing stock stays put.
An interrupted delivery remains saved; **Store bags** in the farmer or farm popup
resumes it. Pending bags become usable inventory only when delivered.

The Mill unlocks at level 5 and occupies 2×2 tiles. Each milling job consumes 2 barley and produces either 1 Flour or 1 Brewer's Groats after 5 minutes, plus preparation. The farmer visually visits a completed granary with barley by preference, otherwise the farm if it has barley, then carries the barley to the Mill. If the granary has too little barley, the farmer collects what it has and then visits the farm for the remainder before going to the Mill. Barley is deducted when the server accepts the job: carried barley first, then completed granaries or warehouses, then farm storage. Carrying one barley means only one additional barley is taken from storage. If both required barley are already carried and storage is empty, the farmer goes straight to the Mill. Exposed ground barley must be picked up or stored first. Both outputs wait at the Mill until collected and delivered to the farm building.

Choose one recipe per job. The farmer walks to the Mill, then works inside it for the entire job. The busy Mill sprite indicates occupied labour: other farmer-dependent tasks, market visits, and fetch are unavailable until completion. Milling persists across reloads and completes while offline. Finished Flour and Brewer's Groats accumulate separately in a shared bag stack over the Mill's B or C footprint tile nearest a connected road, with a chip showing the total count. Click the stack and choose **Store**: with empty hands, the farmer collects the entire pile only when it fits in estate storage, then delivers warehouse-first with any overflow going to the farm. If the pile does not fit, nothing is picked up. The porter may collect a partial load. No granary is required. Only on delivery are the goods added to Resources and available for level offerings, trading, or production. Further batches can be made before collecting. Delivery survives reloads and uses each resource's independent estate capacity, not barley storage. Flour and groats are traded at their respective markets; baking and brewing unlock at level 6.

## Brewing beer

Each producing building can hold at most **6 finished items outside**: six bags
combined across flour/groats per mill, six breads per oven, or six beers per brewery.
The entire next batch must fit before production starts. Existing recipes remain:
farmer milling adds one bag, donkey milling three, baking two breads and brewing
two beers. When the next batch will not fit, production is disabled with
**Store finished goods to make room**. Collection frees output space. Existing
piles above six are preserved but block further production. Mill production also
retains its separate estate-storage reservation check; the six-item cap never
increases available estate storage.

For mill bags, bread and beer, **Store** collects the whole waiting pile in one
pickup, including both flour and groats at a mill. The entire pile must fit in
available estate storage after porter reservations; otherwise collection is
blocked without moving any goods. The popup keeps **Store** visible but disabled,
with the free space and required quantity (per resource for mixed mill bags).
Use or sell stored goods to free space. The farmer automatically visits storage stops
as needed, with no repeated pickup clicks. Interrupted saved deliveries remain resumable.

Action timers share one slim horizontal progress-bar style across milling,
brewing, baking, construction and road/canal work. Sowing and harvesting retain
their round lower-container meter, with percentage inside and completed/total field count beside it.

While carrying water, an available farmer's popup offers **Discard water** to
discard the carried water on nearby safe ground. It creates no ground item,
does not alter brewery supplies, and frees his hands even when the brewery is full.

Collecting water uses the farmer's hands, not estate storage. Porter deliveries
do not block it, even if they fill storage while the farmer walks to the river.
The farmer must still be available with empty hands and a completed brewery.
Goods pickups and deliveries continue to respect current storage capacity and
space reserved for other deliveries.

The farmer uses the sealed-jar idle and walking poses while carrying collected
water and while delivering finished beer from the brewery to estate storage.
Empty-handed approach trips keep the normal walk. This is cosmetic: the two-jar
artwork does not change the quantity carried, travel speed or delivery rules.
**Stock empty jars** sends the farmer to the farm first, then to the brewery
using the jar-carrying walk. Delivery returns him to his normal idle pose.
Empty packaging jars remain in inventory until the validated delivery completes;
interrupted trips do not consume them. This does not start or delay a brewing batch.

The isometric brewery displays the current brewing-vessel inventory: zero vessels
shows an empty courtyard, one shows one jar, and two or more shows two jars.
Purchases update the display immediately. Empty packaging jars and finished beer
do not count. Construction requires two brewing vessels but retains them in inventory.
The temporary orientation preview button has been removed. Construction still
shows its transparent shell and 2×2 footprint. The shell switches with road access:
B uses the original shell, C the opposite-facing shell. If multiple usable road
connections exist, always prefer one supporting B and the more detailed original
shell. Occupied access tiles and unfinished or disconnected roads
cannot supply this preference. The server saves the same preferred connection
when constructing a brewery. This shows the original north of the main road and
the second south of it when only that connection exists. No usable road defaults
to the original shell, but placement remains invalid. Built breweries use their saved
loading connection for orientation and finished beer placement.

Brewing unlocks at level 6 and consumes Brewer's Groats rather than raw barley.

**Recipe:** 2 stored Brewer's Groats + 2 water loads + 2 empty jars → 2 filled beer jars in **15 minutes**, plus travel and eight seconds of preparation (upgrades retain their fermentation-time reduction). All ingredients are reserved immediately when **Brew beer** is accepted.

- Deliver water, stock jars, and start the batch through the brewery popup. Groats come directly from estate inventory.
- Click the river to **Collect water**, then the brewery to **Deliver water**; repeat for two loads. Buy empty jars at the Supplies and equipment stand and use **Stock empty jars** at the brewery.
- With an available, empty-handed farmer and all ingredients supplied, **Brew beer** sends him to the farm for groats, then to the brewery. He stirs for eight seconds, including short pauses, and becomes available while fermentation continues with foam and a progress bar.
- Timers persist immediately and progress while the tab is hidden or closed. Returning does not restart preparation or consume ingredients again.
- Finished jars appear with a quantity chip on B for the original shell or C for the opposite shell. Click them and choose **Store** to carry them to the farm (or warehouse when appropriate). Interrupted deliveries can be resumed from the farmer/farm popup. Goods enter usable inventory only upon delivery; full storage prevents pickup.
- Each brewery can hold at most 2 water loads and 2 empty jars before farm level 12. From farm level 12, empty-jar capacity automatically increases to 4, including existing breweries. Stocking transfers only enough jars to fill the available slots; extras stay at the farm. Resources shows the estate-wide total of unused empty jars, including jars stocked in breweries. Brewing consumes two from that total. Legacy brewery overstock is returned to free inventory without losing or duplicating jars.
- Brewing jars and baking tools are permanent equipment: each estate can buy and own at most two of each, regardless of warehouses. Construction requires them but never consumes them. Neither can be sold to NPCs or listed on the player market. Existing breweries and ovens restore equipment consumed by older construction on the next farm refresh, without duplicating equipment already owned. Brewing jars are distinct from the empty packaging jars consumed for every batch.
- NPC beer Buy cards start with **Brewing jars** (6 shekels, large brewery-vessel artwork), **Empty jars** (2 shekels, empty isometric jars), then **Beer** (8 shekels, full isometric jars). Brewer's Groats remain available after them. Brewing jars remain visible after brewery construction; purchases fill the current inventory up to two, with the card disabled when both are owned. Packaging jars are consumed by the recipe. Empty jars use the single open-jar artwork; beer uses the sealed jar with a long drinking straw. Brewery output displays one jar when one remains, or two individual jars for larger piles; its chip shows the exact quantity. Inventory keys and prices are unchanged. The same empty jars also package sesame oil.
- Further brewing batches can start while beer waits outside, provided the whole next batch fits within the six-item cap and ingredients are supplied.
- The brewing timer disappearing is the visual cue that the batch is ready; there is no floating “Beer ready” label.
- Filled beer in estate inventory can be given to the farmer, sold once beer trading unlocks, or used in merchant requests once those unlock.

## Merchant boat presentation

The level-7 visiting merchant uses a reed boat instead of the chariot in the
isometric farm. It sails left to right on the upper river row, closest to the
fields, stopping at the approved spot beyond the right-hand edge of the arable
fields. The testing loop has been removed.

The existing server-owned schedule is unchanged: 15 seconds arriving before
requests open, 24 hours waiting, then 15 seconds departing. Request windows
repeat every 72 hours (24 hours open, 48 hours closed). The boat is hidden
between visits and until a valid schedule is loaded. It fades at the map edges.
Click the stopped boat to open the existing merchant requests dialog; clicking
during travel only shows its name. Request quantities, rewards, storage rules
and once-per-visit fulfilment are unchanged. Completing every request does not
shorten the visit. Travel never gates availability, deliveries or rewards.
The farmer may keep harvesting or working while requests are delivered. Unrelated
farm updates do not disable Deliver or invalidate a delivery. The server checks
the current visit and stored goods atomically; shortages still prevent delivery,
and repeated clicks or concurrent requests cannot award the same reward twice.

Gentle cosmetic bobbing retains the approved 1.5 world pixels vertically and
0.6 degrees of rocking over 4.8 seconds. The separate pole moves during travel
and rests while parked, with gripping hands layered above it. Moving boats leave
short-lived white ripples, clipped to the river, with a 2px stroke and 35% peak
opacity. No new wake forms while stopped; arrival strokes fade within one second.
Reduced motion disables bobbing, pole movement and wake, retaining the real
position and schedule. Hidden tabs pause cosmetic motion only. Returning from
another scene, a hidden tab or a reload shows the current saved visit phase,
without replaying missed travel. The legacy flat-map chariot is unchanged.

## Donkey-powered milling (level 7)

**Isometric migration status:** purchasing and idle wandering are playable.
After a successful donkey purchase in the market, the donkey appears on the
road beside the farmer and follows his road route, keeping roughly one tile
behind. On Go back to farm, it follows to the exit, then appears near the farm's
market entrance and walks onto reachable northern ground before resuming its
normal wandering. The approved directional sprites, scale and shadows are reused.
Ownership is saved by the purchase immediately: reloading mid-journey places the
owned donkey safely on the farm without replaying the market trip or charging again.
Hidden tabs pause cosmetic following; reduced motion holds the walking frame.

The purchase-following animation is player-approved. Its temporary preview
button and test-only state have been removed; real purchases retain the animation.

The mill popup has a flour selector and a groats selector. Each offers production
with the farmer or donkey. Donkey production requires ownership, level 7, six
stored barley and space for all three output bags within the mill's six-bag cap
and estate storage. Invalid donkey choices are disabled. Selecting a valid choice
immediately reserves the ingredients and saves the server-timed production job.
The farmer fetches the donkey from its current tile, leads it along the saved
route to the mill, then supplies barley. The donkey waits at pickup and trails
behind along the same route before disappearing inside. After supplies arrive,
the farmer is free while the mill's lever, flour effect and progress bar continue.
The donkey batch produces three flour or groats bags in 15 minutes after supplies
arrive. When watched, the donkey returns along the escort route; after a long
absence it resumes resting without replaying the trip. Changed obstacles can
skip the cosmetic return. Completion never moves an independently working farmer.
After purchase, the owned donkey appears on free western ground just north of
the main road (or the nearest suitable ground when occupied) when the farm
scene is shown. He wanders on non-arable ground and completed roads north of the
main road, and may use the main road itself. He favours east–west journeys with
varied destinations, maintaining direction between strolls and turning back at
the reachable edge. When horizontal travel is unavailable he explores north–south.
Roads and loading/access tiles may be crossed but are never selected for grazing
rests. Building footprints, crops, scenery, canals and dropped goods are excluded. He avoids tiles
occupied by the farmer, dog or porter when choosing his next step.
Each stroll normally covers three or four connected tiles at 900 ms per tile, continuing
farther when needed to clear roads or access tiles before resting, with a
four-frame walking cycle and a 30-second rest after the whole stroll. Wandering
uses front-facing artwork when walking down the screen and rear-facing artwork
when walking up, mirrored for rightward travel. At rest he holds the first pose
in his last direction. Milling and escort animations are unchanged. Restricted
space or new obstacles can shorten a stroll; a blocked step makes him backtrack
smoothly to the previous junction and choose another route. If every exit is
blocked, he waits safely rather than crossing an obstacle. Mouse movement does not cancel his wandering. Hidden tabs
pause it, reduced motion keeps him still, and his last resting tile is retained
locally across reloads when still valid. If building construction occupies his tile,
he walks along the shortest clear exit from that footprint using his normal walking
animation, then rests and resumes wandering. Construction starts immediately and
never waits for him. Hidden tabs, reduced motion, reloads or a blocked exit use
instant relocation instead; if no suitable space exists, he stays out of sight.
This is cosmetic and never spends resources or delays production.
Market-following remains legacy flat-map presentation. The isometric mill now
uses two stride frames per direction on the farmer's milling arc, with the
lever resting on the upper back. Directional wandering and milling animations
are player-approved. The temporary donkey preview controls have been removed;
normal wandering retains the 30-second pauses between strolls.

- Buy one donkey for **30 shekels** at the Supplies and equipment stand. Ownership is permanent; donkeys cannot be sold or listed in the player market. Each farm can own at most one.
- After purchase the donkey waits beside the farmer in the market and follows him along the road when returning home. On the farm it grazes between free non-arable tiles, avoiding the river, buildings, objects, and goods. It rests for 30 seconds before its first grazing move and after each move finishes.
- Manual milling remains available. **Use donkey · Flour** and **Use donkey · Brewer's Groats** each process **6 barley into 3 bags in 15 minutes**. This triples batch size and duration, not output per minute or yield per barley.
- The farmer fetches the donkey, leads it to the mill, then collects barley from storage and delivers it. The donkey disappears inside the mill and the donkey-powered mill sprite shows production in progress.
- While being led to the mill, the donkey trails slightly behind on the same route: behind horizontally, above the farmer when walking down, and below him when walking up. This spacing is visual only and does not change production timing.
- If milling finishes while you are watching the farm, the donkey walks back along its escort route to its resting tile. If it finishes while you are away, it appears at rest when you return, without replaying the journey. Production never waits for this animation.
- Once the saved preparation route ends, the farmer is free for other work, including baking or visiting the market, even if the trip animation was paused or skipped. Each mill and each worker can have only one milling job at a time. Once the donkey’s preparation trip is finished, the farmer can operate the other mill simultaneously (flour/groats or oil). The farmer must be free to prepare any new job, including leading the donkey. Each job reserves its own ingredients and storage, completes independently while offline, and awards its output and points once.
- Ownership and active jobs survive reloads. The donkey returns to grazing when its job finishes. Finished bags still wait over the mill's B or C footprint tile nearest a connected road and must be collected and delivered to the farm before becoming usable resources.

## Baking bread

The Bread Oven unlocks at level 6. Each batch uses **2 stored Flour → 2 Bread in 5 minutes**.
The farmer visually collects flour from the farm building and carries it to the oven. Flour is deducted
when the job is accepted, and baking starts when the saved supply route reaches the oven. The farmer works at the oven and stays occupied
for the entire batch: other physical tasks, market visits, and fetch are unavailable. The oven
uses its baking animation and shows production progress, returning to its idle sprite when finished.
The job persists across reloads and completes while offline.

Finished bread appears as a basket with a count inside the oven footprint, while
the farmer becomes idle outside. Only footprint squares B and C can hold the
basket. Choose whichever is closest to a completed road touching the oven and
connected to the main road. Equal distances prefer the valid saved loading side,
then B. The farmer collects from the road tile selected for that basket position.
Without connected road access, the basket stays on B until access is restored.
Click the basket and choose **Store** to collect and deliver it to available estate
storage (the farm, or warehouse when available). Bread becomes usable only upon
delivery. Interrupted carried deliveries can resume with **Store bread**.
Mill flour/groats bags use the same B/C placement and pickup-road rule. While bags
wait on C and the mill is inactive, its decorative barley bags and bowl are hidden.
They return after collection or if output moves to B. Active milling is unchanged.

Unlike baking, **15-minute beer brewing does not occupy the farmer**. Start beer first, then bake
or perform other tasks while it brews.

## Markets and shekels

The market view shows a compact estate-stock summary for unlocked tradeable crops, ingredients, food and drink, including zero stock. Counts combine estate stores (including granaries for barley); carried goods and unfinished output are excluded. The summary is informational: normal trade limits still apply, including the barley seed reserve.

Neighbourhood and global leaderboards show a **Badges** column between Farmer
and the selected ranking score (Estate level by default). Reaching estate level
10 automatically replaces the Beginner Farmer badge with a level-10 badge, which
remains visible at higher levels. Players at levels 1–9 display the Beginner
Farmer badge, showing a harvesting hand in a clay-coloured frame. The two badges
are never displayed together. Badges do not affect rank.

The small signpost on the ground immediately right of the beer stand opens the **Leaderboard** with neighbourhood/global rankings (see Market leaderboard above). Leaving the market closes the dialog. Ranking rewards are not implemented.

From **estate level 10**, the isometric market is a shared neighbourhood social space. Only players at level 10 or above can see or appear to each other; this is enforced by the server for both the viewer and every visitor. Lower-level players can still use their unlocked market stands normally. Eligible neighbours visiting at the same time appear with their farmer names and walk along the roads as they visit stands, using the current isometric farmer artwork. Movement follows the road loop around stalls; sprites use ground-based depth and a yellow marker if a building obscures them. Only visitors from your own neighbourhood appear, including private neighbourhoods; offline players are not simulated. Updates have a small network delay. Returning to the farm or hiding/closing the tab removes the visitor; a lost connection expires within about 15 seconds. Multiple tabs do not create duplicate farmers. Presence does not change inventories, prices or the scope of trading. This currently uses the game's development identities; production authentication remains future work.

### Hired porter

Hire the porter under **Manage estate → Build → Farm services**, below the building cards.
The Farmer tab is reserved for farmer-focused actions and wellbeing.

While hired, the porter also tops up each completed brewery to two empty jars before farm level 12, or four from level 12, collecting available jars from the farm and carrying them along roads to
the brewery. He can bring just one jar when that is all that is needed or
available. Finished-goods storage jobs always take priority; restocking starts
only when no storage trip can proceed (including when remaining goods cannot fit).
He finishes a booked trip before choosing another job directly from his delivery
destination. He returns to the market only when no reachable goods-storage or jar
restocking job can proceed, or his hire has expired.
He never buys jars or collects water. Jars in transit remain part of the estate
total but become usable at the brewery only on arrival. Saved deliveries finish
across reloads and offline time, even if the hire expires during a booked trip.
If a manual delivery fills the available space first, surplus jars are returned
to estate stock rather than lost or added beyond the two-jar cap.

The isometric porter walks empty-handed to available output, then uses closed
bags for flour, groats and bread, or closed jars for beer. He stores goods and
goes directly to the next pickup without a market detour. For example, with nine
bread in a ten-capacity warehouse and two waiting at the oven, he takes one to
the warehouse, returns directly to the oven, then takes the other to the farm.
Partial pickup, warehouse-first priority and road-only travel remain unchanged.
Once no job can proceed, he returns empty-handed to his saved market waiting point.
Both deliveries and returns follow server-owned timestamps and resume on reload;
no animation callback transfers goods. His sprite uses the farmer's ground anchor,
position-based building depth and shared time-of-day shadow. Stopped-worker
separation in the isometric scene is still planned.

New porter trips use only completed roads and the main road, never fields or
ground shortcuts. If pickup or the storage destination has no road-only route,
he leaves the goods in place and waits. A road reserved by a delivery or return
trip cannot be removed until the trip finishes. The farmer's pathfinding is unchanged.

- A newly hired porter starts on the road beside the market building. Reloading preserves his saved position or current delivery instead of adding an extra market approach.
- The porter stands and walks at the same height on roads as the farmer.
- The porter is drawn in front of building sprites and the level signpost, including its number.
- Moving farmers and porters may pass through each other without waiting. Only when both stop and overlap does one move to a free neighbouring road tile, at the normal road walking height. The worker already standing there moves when possible and stays in his new position until his next task. Characters never step upward onto building sprites to make room; if no safe neighbouring road tile exists, they stay put. This visual separation does not spend goods or alter production timers.
- The porter uses the farmer's normal walking pace, including the approach from the market. Hunger and happiness slowdowns remain specific to the farmer.

- From level 5, hire a porter through **Manage estate → Farmer** for **20 shekels paid upfront**, covering **24 real-world hours**. Hiring works while the farmer is busy. There is no automatic renewal or additional charge; the remaining hire time is shown in the panel.
- He automatically collects finished flour, groats, bread and beer, including existing output when hired. He does not harvest, gather materials, handle fish or take items from the farmer's hands. He works independently and does not change happiness or harvest limits.
- He uses the same output pickup road as the farmer (nearest B/C output for mill and oven, saved loading road for brewery), then delivers to the completed warehouse first and farm second. Each trip carries one product type to one destination; overflow waits for another trip. The isometric scene uses the new empty, closed-bag and closed-jar porter sprites; the legacy flat map retains its original artwork.
- Booking a trip reserves its goods and storage slots. The farmer cannot collect those same goods, and purchases or other deliveries cannot consume the reserved capacity. Goods become usable only on arrival. When storage is full, the porter waits and automatically tries again after space becomes available.
- **Partial pickups are a porter benefit:** unlike the farmer, he takes as much of a pile as the destination can store and leaves the rest. For example, with two goods waiting and room for only one, the pile's chip stays at 2 during his approach and drops to 1 when he picks it up. The remaining good waits until storage space becomes available.
- Trips, hire expiry and production completion use saved timestamps. Collection continues while away and catches up on return, including products that finished during the hire. Nothing that first becomes ready after the hire expires is booked. A trip booked before expiry finishes, including its return to the market, even after expiry; no further deliveries start.
- Hire fees are recorded in transaction history. Payment and hiring are atomic, and retrying the same hire cannot charge twice. Only one porter can be hired at a time; renewal is available after the hire and any last delivery finish. Manual collection remains free.

The farmer must unload carried items before entering the market scene. This includes
processed-grain deliveries and barley being carried to the Mill. Clicking the market
while carrying goods keeps the farmer on the farm and shows “Unload your items before
going to the market.” in the bottom message bubble. Stored inventory does not block entry.

- Market entry unlocks at **level 3**. Before then, clicking the building keeps you on the farm and shows the unlock message. The ground-barley Sell button is also disabled before level 3.
- The barley stand trades barley; beer trades beer and groats; baking trades bread and flour; produce trades dates and sesame. Supplies and equipment sells empty jars, baking tools, brewing vessels and the donkey.
- Click an unlocked stand to walk along the market roads to its stopping point; the trade dialog opens on arrival. Clicking another stand while walking changes the destination after the current step. Returning to the farm also follows the roads. Locked stands show their unlock message without starting a trip.
- Buying or selling filled beer and bread in either NPC or player markets unlocks at **level 6**, matching Brewery and Bread Oven construction. This includes buying player listings and creating sell listings. Reaching the level is sufficient; owning the building is not required. The API enforces the same item-level restriction as the interface.

### NPC prices

Opening a market stand resets all buy/sell quantity selectors to 1 (subject to
existing purchase limits), including NPC trades and player-market listings.
The previous trade quantity is not remembered across openings.

Sale quantity controls stop at the currently available stored stock, for both NPC
sales and player-market listings. You can still lower the quantity at the limit.
With no stock, both the quantity control and sale button are disabled. Stock
updates automatically cap an existing selection; carried or uncollected goods
do not increase the sale limit.

Prices below are from the player's perspective.

| Item | Buy from NPC | Sell to NPC |
| --- | --- | --- |
| Barley | 2 shekels each | 1 shekel each |
| Brewing jar | 6 shekels each | Not available |
| Empty jar | 2 shekels each | Not available |
| Filled beer jar | 8 shekels each | 8 shekels each |
| Flour / Brewer's Groats | 4 shekels each | 3 shekels each |
| Bread | 5 shekels each | 5 shekels each |
| Mill donkey (level 7, one per farm) | 30 shekels | Not available |

The brewing-jar purchase section is hidden when the player already has the two required jars; buying extras beyond the current requirement is not allowed. Empty jars are bought at Supplies and equipment; filled beer jars are bought at the beer stand. Filled beer purchases unlock at level 6 and go directly into estate inventory, without using barley storage or counting as beer produced.

The player-market Sell panel shows the resource and quantity, a per-unit asking
price, and current player asking prices alongside it. Market supply is the number
of units currently listed; recent activity is the quantity traded in the last
24 hours, not a prediction of future demand. With no listings, a starting price
suggestion is shown instead of a market price. Each stand combines your active listings for all its resources in one section
below the selling controls. These listings show remaining and originally listed
units, price per unit and how long they have been listed. Cancelling still requires
space to return the unsold goods to storage.

Players can also list barley, filled beer and bread for other players to buy. Listings are not completed sales until someone purchases them. Bread and beer share a five-shekel initial suggested listing price; players choose their own asking prices and market suggestions respond to listings. Only bread already delivered to estate inventory can be sold or listed, not baskets waiting at the oven or in transit. Bread does not use barley storage. Brewing equipment and empty jars are not available for player listings in this version.

The ground-barley Sell button is currently a placeholder, not a working shortcut. Use the barley market for actual sales after unlocking it.

Market stand dialogs cannot open before their unlock level. The barley stand opens at level 3; the beer and baking stands open at level 5 for groats and flour trading. Finished beer, bread, and their production supplies remain unavailable until level 6 in all Buy/Sell tabs. Food stands have NPC and player-market Buy/Sell tabs scoped to their goods. Supplies and equipment has NPC purchases only and opens at level 6. Clicking a locked stand shows its unlock level in the white communication bubble at the bottom of the canvas instead of opening its dialog. The stand's label stays unchanged.

Market goods show their unit price, your available stock and shekels, and a live preview of balances after the selected transaction. Stored tradable stock excludes goods already reserved or carried. NPC purchases add stock and spend shekels; sales subtract stock and earn shekels. Player listings reserve stock immediately but earn nothing until sold; the Sell panel shows the total asking value, not guaranteed proceeds. Player purchases preview each listing's actual price. Previews do not bypass stock, storage, funds or unlock validation.

Clicking the estate's market building makes the farmer walk to the road tile beside it before entering the market scene. Clicking the farm building in the market likewise waits for arrival at its adjacent road entrance before returning home. Scene changes are based on arrival, not a fixed timer; a blocked route does not transport the farmer.

Click the market building and choose **Go to the market**. The farmer walks there
before the scene changes. The market has a main road and a walkable rectangular
loop, a return-farm building, and five stands spaced apart: barley, beer, baking,
produce, and supplies and equipment. Each has a merchant beside the road.
Merchants face nearby farmers and show a brief greeting when approached.
Click a stand or merchant to walk to its entrance and open trading. Clicking
another stand redirects the walk; clicking a road cancels the pending interaction.
Existing item unlocks, prices, storage limits and the one-barley reserve apply.
Choose **Go back to the farm** at the return-farm building to walk home. Entry
requires level 3, an available farmer and empty hands. Farm timers continue while
visiting. Level-10 neighbours visiting the market can see one another.

## Traveling merchant requests

- Merchant requests unlock at level 7. Click the stopped merchant boat on the river to open its requests.
- The boat takes 15 seconds to arrive and offers three requests for **24 hours**, followed by a **48-hour break**. Completing them early does not bring the next visit forward. Missing a visit has no penalty.
- Each visit selects three different products unlocked at your farm level, regardless of your buildings, production or stock. Products absent from the previous visit are preferred where possible.
- Offers and rewards stay fixed throughout the visit, including after reloading or levelling up. Visits already underway when this catalogue was introduced retain their original offers until the next visit.
- Deliveries consume stored estate goods and grant the reward atomically, once per request. Carried, uncollected and reserved goods do not count. The farmer can continue unrelated work.
- Completed requests containing beer also accumulate a permanent achievement counter: one per fulfilled request, regardless of beer quantity or other products included. Failed deliveries and retries do not increase it. Tracking starts from this feature's introduction, with no retrospective credit. Treasure rewards using this counter are planned, not yet available.
- Fulfilled requests disappear. Once all three are delivered, the popup shows “All requests fulfilled.” Refreshing does not create extra requests.

| Product | Available from farm level | Quantity requested | Total reward |
| --- | --- | --- | --- |
| Barley | 7 | 4 | 5 shekels |
| Flour | 7 | 3 | 10 shekels |
| Groats | 7 | 3 | 10 shekels |
| Bread | 7 | 3 | 17 shekels |
| Beer | 7 | 2 | 18 shekels |
| Dates | 9 | 4 baskets | 9 shekels |
| Sesame | 10 | 4 baskets | 5 shekels |
| Oil | 10 | 2 jars | 18 shekels |

Rewards are fixed per bundle and exceed the corresponding NPC selling prices
(including oil’s 8-shekel selling price). Player-market prices are set by
players; merchant rewards do not currently track or cap themselves to live listings.

## Small shrine (level 8)

Build one **Small shrine** per farm at level 8. It occupies one empty non-arable ground tile beside a connected road, costs **2 reeds and 4 clay**, and takes **2 minutes** to build.

In the isometric farm, use **Manage → Buildings → Build Small shrine**, place and confirm its footprint. The farmer must be available with empty hands. Materials are consumed when construction starts; the saved server deadline continues while away. The completed shrine uses its isometric artwork and supports **Destroy the building**, **Offer 2 bread**, and **Offer 2 beer**.

The isometric offering flow follows the existing flat-map rules:

- Choose **Offer 2 bread** or **Offer 2 beer**. With empty hands, the farmer walks to the farm building, collects the chosen goods, and carries them to the shrine. The offering is charged and its blessing begins when delivery succeeds. Reloading before delivery cancels the uncharged trip; choose the offering again.
- The blessing slows natural happiness decay by **25% for 12 hours**, including time offline. It does not restore happiness, replace barley meals, prevent hunger, or change treat cooldowns.
- Only one blessing can be active. While it lasts, the shrine popup hides both offering buttons and the destroy button, showing a progress bar with an hours:minutes:seconds countdown above it. Like other timed progress bars, it fills from left to right as elapsed time increases, including time away; the countdown shows time remaining. The server rejects further offerings and destruction of the blessed shrine until expiry; blessings cannot stack or be extended early. Available actions return after expiry.
- The isometric shrine displays the chosen bread basket or beer jars beneath the statue's feet while blessed, at the same size as finished production goods. The chosen offering is saved across reloads and disappears after expiry. Legacy blessings without a saved offering type display bread. The shrine popup and Farmer tab show the remaining blessing time. The temporary preview button is removed.

## Quick answers

Item-action popups are limited to five ground-tile widths, with text and button
labels wrapping inside them. On smaller screens they shrink to fit the viewport.
Full dialogs, such as the market and level requirements, use their own layouts.

**Why can't I claim a level even though I have enough offering goods?**
Every requirement must be met, including cumulative achievements and the spare-seed check. Check the signpost for the missing condition.

**Does leveling up automatically give me a granary?**
No. It unlocks construction. You must still gather the building materials and build it.

**Why does happiness stop at 70?**
Levels 1–3 protect the farmer while you learn. Normal happiness management begins with fishing at level 4.

**Can hunger alone make the farmer Unhappy?**
No. Its direct happiness penalty stops at Content. From level 4, independent natural decay can eventually produce an Unhappy mood.

**Does giving beer prevent me from giving fish?**
No. Their 24-hour and 8-hour cooldowns are separate.

**Can I progress while offline?**
Crop growth, brewing, construction, happiness, and merchant schedules use elapsed time. Fishing requires active play, and level claims require your button press.

## Isometric preview — barley planting and harvesting available

In **Isometric farm (preview)**, choose **Plant barley**, select the highlighted
irrigated fields, then confirm **Plant barley**. The usual seed costs, happiness-based
field limit and farmer availability apply. The farmer collects any needed stored
seeds, walks to each field and sows it. Accepted planting continues while away;
reloading shows the current saved progress, not a restarted animation.

Choose **Harvest barley**, select ripe fields and confirm. The same happiness-based
field limit and empty-hands requirement apply. The farmer walks between fields,
harvests each one and automatically takes the barley to a reachable completed
granary. Only what fits is deposited; if barley remains and the farm has room,
he continues there and stores what fits. Any further surplus remains in his hands.
If no granary is reachable, he stays at the final field with the harvest.
Accepted harvesting and delivery continue while away, without replaying completed
work on return.

Tap a tile or building for its popup. Crop popups start planting/harvest selection;
farm and storage popups show current stocks.
Once sowing or harvesting starts in the isometric view, its panel shows progress without a stop
button. You can still cancel field selection before starting.
Sowing and harvesting share the same work display: action name, completed fields
out of the selected total (excluding the current unfinished field), and a circular
percentage meter. Total work time is the per-field duration multiplied by the
selected total; walking is excluded. Harvesting switches to “Storing barley…”
during delivery, retaining the completed-field count and work meter.
Isometric tile popups show only actions currently available for the selected target,
without disabled alternatives or their blocker messages. A small pointer identifies
the selected tile; unavailable actions reappear when their conditions are met.
While carrying barley and idle, choose
**Store barley** from the farmer's own popup to deliver it. A reachable completed
granary with room for the whole load is preferred, then the farm. If neither fits
the whole load, he stores what fits (granary first) and retains the surplus.
He walks carrying the barley to the loading point, then deposits it. Storage and
carrying chips change together at the end of the delivery animation. Accepted
deposits are saved independently of animation and survive leaving/reloading.
If both stores are full, the farmer popup shows a disabled **No storage available**
button, an explicit exception to hiding unavailable popup actions. Warehouses are
not destinations for this shortcut.

A completed granary's popup also offers **Store barley** while the farmer is idle,
carrying barley, and that granary has space. This delivers to the selected granary
only, storing as much as fits and leaving any surplus in the farmer's hands.

While carrying barley and idle, choose
**Drop barley** on an empty arable tile to place one barley there, using the existing
ground-barley expiry rules. Repeat on another empty tile to unload more barley.
The farmer walks to that tile carrying the barley, makes the placing motion, then
the ground bundle appears and his carried count decreases by one. Any remaining
barley stays in his arms. The accepted drop is saved even if you leave or reload.
Choose **Pick up barley** on a ground bundle to collect one barley at a time,
up to the farmer's two-item carrying capacity. He must be idle and not carrying
another kind of good. Carried barley can be used for planting or dropped elsewhere;
picking it up does not reset its expiry. In the isometric view, the farmer walks
to the selected bundle at the normal pace, briefly reaches down, then carries it.
The bundle stays visible until that movement finishes. Accepted pickups are saved
independently of the animation; leaving or reloading never cancels the collection.
When the farmer is not carrying barley, clicks through his sprite select the tile
or building beneath it rather than opening an empty farmer popup.
**Walk here** on ground or crop tiles moves the farmer locally. He can cross crops
at any growth stage without damaging or harvesting them. Buildings, scenery and
water remain obstacles (completed road bridges allow canal crossings); drag to pan.
Other popup actions, including manual storage
transfers for goods other than carried barley, building construction, gathering,
production and trading, still use **Flat farm**.
**Build road** is available on suitable ground above the river next to the main
road or a completed branch. The farmer must be idle and empty-handed. Rocks and
bushes are cleared; reeds, crops, ground goods, buildings and canals block new roads.
Construction takes five seconds and continues while away. The progress marker
becomes a finished road, with neighbouring road tiles automatically choosing
straight, corner, T-junction or crossroads artwork. Road removal still uses **Flat farm**.
During road or canal construction, the farmer performs a pickaxe work animation
beside the tile. It follows the saved timer and never delays completion while away.
When starting a canal in the isometric view, he first walks to reachable ground
beside the construction site at his normal pace, then works from that position.
Travel is shown within the existing construction schedule, not added to its timer.
**Build irrigation canal** is available on suitable ground above the river, including
rocks and bushes that construction clears. Reeds, crops, ground goods, buildings,
loading tiles and existing roads block placement. Connect to the river or an
adjacent completed canal, with the farmer idle and empty-handed. Construction
takes five seconds, shows a trench/progress bar, and continues while away. On
completion the canal fills with water and eligible neighbouring fields can be planted.
Canal removal is not yet available in the isometric interface.

## Achievement treasures

These decorative rewards unlock automatically from saved server history.
Every condition in a row must be fulfilled. Earned items can be placed, moved,
rotated where supported, and put away through the furniture drawer.

The Furniture drawer's Achievements tab shows locked requirements until earned,
then Available or Placed. Ownership is permanent and enforced by the server.
The golden cup can sit on the existing wooden table like the small clay bowls.
The pottery set includes its own small side table; it is one floor-standing item.
The reed chest and pottery side table can be mirrored using Rotate.

| Decorative reward | Requirements — all required | Availability |
| --- | --- | --- |
| Golden drinking cup | Produce 500 beer jars; fulfil 25 merchant requests containing beer | Achievement reward |
| Patterned reed chest | Harvest 500 fields (barley and sesame combined); prepare 100 meals; fulfil 50 merchant requests | Achievement reward |
| Fine household pottery set | Earn 25,000 lifetime points | Achievement reward |
| Painted large jar (replaces the regular large jar) | Prepare 50 meals | Achievement reward |

- Progress is cumulative across levels. Completed production quantities count,
  not batches or purchased goods.
- Each harvested barley or sesame field counts once, regardless of full or
  reduced yield. Date palm harvests do not count as fields.
- Meals count on cooking completion. Merchant requests count only on successful
  fulfilment; a request containing beer counts once, including mixed requests,
  regardless of the number of beer jars. Retries do not count again.
- Existing reliable progress can be reused. Missing history will not be invented
  or credited retrospectively. In particular, beer-containing request tracking
  starts with the new counter, and older unrecorded oil production is not inferred.
- Earned treasures are permanent decorations. Claiming them consumes no resources
  or points, they give no production bonuses, and absence does not remove them.
- At 50 completed meals, the regular large jar automatically and permanently
  becomes the painted large jar. The player still owns one jar, not an additional
  copy. If placed, it keeps its position, orientation, size and placement footprint;
  if stored, its furniture drawer entry changes to the painted version. The plain
  version is no longer selectable. Visitors and the small interior preview show
  the upgraded jar. Existing reliably recorded completed meals count.
- The Royal Game of Ur and bull-headed lyre are reserved for future **paid
  decorations**, not free achievement rewards. Their artwork is retained for that
  purpose; prices and release timing remain undecided. The former lyre requirement
  of 100,000 points plus production totals is superseded: the pottery set requires
  only 25,000 lifetime points.
### Attendance reward: flowering myrtle

- Complete meaningful work or an NPC/player-market purchase, NPC sale, or merchant
  request on five consecutive UTC calendar days to unlock one decorative myrtle.
  Completed work that earns points qualifies, except automatic ziggurat-stage rewards.
- The server records at most one active day per player. Completed work from the current UTC day must be
  observed within five minutes of an accepted gameplay action. Refreshes, presence
  heartbeats and unattended polling never extend this activity window. Offline
  catch-up cannot award a chain of missed days. Passive player-market sales do not count.
- No earlier attendance is inferred. Tracking starts with this feature.
- Before unlocking, missing a full day resets the five-day streak. After unlocking,
  one full missed day is allowed; after two full missed UTC days the plant locks
  and is removed from the house. Example: last active Monday, Tuesday may be missed;
  return Wednesday to retain it. At Thursday 00:00 UTC it expires if still inactive.
- Earn five consecutive active days again to recover it, then place it again.
  This never removes or resets permanent achievement treasures.
- The Achievements tab shows Locked with `0/5`–`4/5 active days`, or Available/Placed.
  The attendance tooltip explains the rule. The server checks eligibility when
  saving furniture, and visitors see expired plants removed too.

The online Guide exposes the same requirements at
`/rules#achievement-treasures`. Its extensible catalogue lives in
`src/game-data/achievementTreasures.ts`; update this table and that catalogue
together when adding rewards or changing requirements.

## Maintaining this reference

- Update the relevant sections whenever an implemented rule, requirement, price, timer, capacity, or unlock changes.
- Describe current behaviour in plain language. Keep planned systems explicitly marked as unavailable.
- Verify changes against the implementation and tests; if this document and the code disagree, resolve the discrepancy rather than silently presenting a planned rule as live.
- Keep technical implementation notes in `docs/`; this file is the consolidated player-facing explanation.

Implementation references: [progression](src/game-core/farm/progression.ts), [level unlocks](src/game-data/progression.ts), [happiness](src/game-core/farm/wellbeing.ts), [feeding and decay constants](src/game-data/household.ts), [crops](src/game-data/crops.ts), [buildings](src/game-data/buildings.ts), [storage](src/game-data/storage.ts), [brewing](src/game-data/brewing.ts), [fishing](src/game-data/fishing.ts), [NPC prices](src/game-data/marketItems.ts), and [merchant requests](src/game-data/npcRequests.ts).

The approved initial ziggurat donation site and interest popup are displayed in
the neighbourhood. The map shows the artwork matching saved construction progress; the construction-stage test selector is removed. Interest is saved on the server, shared with current
neighbours and counted once per player. Only level-10 neighbours can register
or withdraw interest; withdrawal is available only before fundraising opens.
Checking **I’m interested** saves immediately and shows your neighbourhood farmer
walking to the site's tablet, facing it for three seconds, then walking home.
Everyone viewing the neighbourhood sees this cosmetic journey. It does not occupy
your working farmer or delay fundraising. Reloads resume an ongoing visit rather
than restarting it; finished visits are not replayed. Withdrawing interest ends
the presentation, and a material delivery takes priority over the same farmer's visit.
Three interested level-10 neighbours open the fundraising view immediately with no
48-hour announcement. The counter uses all current level-10 neighbours as its
denominator. The view shows 30 clay and 15 reeds required for foundations and
your stored quantities. Level-10 neighbours can now donate stored clay and reeds,
including mixed donations. Only the quantities still needed are deducted; each
clay or reed earns two contribution points. Donations cannot be withdrawn, and
retrying a confirmed donation does not charge again. The farmer remains free.
Once all 30 clay and 15 reeds are funded, foundations construction starts
automatically and lasts six hours, including time offline. The map shows the
worksite with a progress bar, then the completed foundations; the popup shows
the remaining time. Each completed stage immediately opens fundraising for the next:

| Stage | Materials | Time after funding |
| --- | --- | --- |
| Foundations | 30 clay, 15 reeds | 6 hours |
| Lower terrace | 45 clay, 30 barley, 15 bread | 12 hours |
| Upper terraces | 60 clay, 24 bread, 18 beer | 18 hours |
| Summit sanctuary | 30 clay, 12 baskets of dates, 250 shekels | 24 hours |

Costs stay fixed regardless of neighbourhood size. The fundraising popup shows
an optional equal-share reference for each material: the full current stage cost
divided by current level-10 neighbours who expressed interest or have contributed
at any stage, counting each neighbour once. Joining participants update the split;
existing donations do not reduce this reference. Each share is rounded up to a whole unit because resources are indivisible.
This is guidance, not a quota or reserved share; rounding does not increase the
actual stage requirements.
Mixed donations are accepted
atomically and capped to what the current stage still needs. Barley donations
leave at least one stored barley across the estate for planting. Carried barley
and growing fields do not count. Contribution points per unit are clay/reeds 2,
barley 3, bread 6, beer 8, dates 10 and shekels 1. Points accumulate across stages.
Construction runs offline; returning never restarts a timer or charges materials
again. Donations for a previous stage cannot accidentally fund a new one.
After the final 24-hour timer, the completed ziggurat remains visible.
A clickable **Materials needed** marker above the site indicates that donations
are open, including between stages and after returning to the neighbourhood.
It disappears during construction; the final stage shows **Ziggurat complete**.
Festival benefits require individual registration;
registering interest consumes no resources.
The popup summarises contribution rewards and festival access; the full tie
reward rule stays in the [ziggurat rules](game-rules/ziggurat.md).

Accepted ziggurat donations now schedule a shared visual delivery: the neighbour's
farmer fetches the neighbourhood donkey, loads it at the farm, delivers to the
site, returns the donkey and walks home. One donkey serves queued trips in turn;
repeated donations by a player with a pending or active trip share that trip.
All viewers see the same saved schedule, and returning after time away shows
its current position rather than replaying completed deliveries. These movements
never occupy the real farm worker or delay donated materials or construction.
The neighbourhood's temporary **Preview ziggurat delivery** button runs the same
sequence locally without donating materials; press **Stop delivery preview** to
return to the live view.

Neighbourhood donation deliveries use the same walking pace as the farmer and
following donkey on the farm. Loading and unloading pauses are unchanged.


### Ziggurat contribution leaderboard

From level 7, open the neighbourhood leaderboard and choose **Ziggurat contributions**
under **Rank by**. All current neighbours appear, starting at **0 points** until they donate.
Their scores add all accepted construction points across the four stages; expressing
interest gives no points. Equal scores share a rank and are ordered alphabetically by farmer name. Contributions stay recorded
against the neighbourhood where they were made, even if the contributor later moves.
The saved totals remain after construction finishes. Refresh or reopen the leaderboard
to see new donations. This ranking is local to the neighbourhood, not an All Sumer ranking.
At completion, the highest-scoring contributor receives the permanent **Ziggurat Patron**
badge and a miniature ziggurat. Tied top contributors each receive both rewards,
including players who are offline. Rewards are awarded once per construction.
The badge appears alongside the player's level badge in both leaderboards, with a tooltip.
Find the miniature under **Manage estate → Buildings → Decorations**. Place it on
one free ground tile; use its popup or the drawer to return it to storage and
place it again. It costs nothing, needs no farmer work and cannot be lost by storing it.
These rewards are decorative and give no production or happiness bonus.
Festival registration, the estate musician and crop-growth benefits are implemented.

### Bread delivery appearance

The farmer uses the approved bread-basket carrying poses while delivering bread
from the oven to the warehouse or farm, including split deliveries and waiting
with a saved load after reload. The same poses are used when carrying a bread
shrine offering. Empty approach trips use the normal walking farmer. The temporary
bread-carrying preview has been removed. Storage rules and quantities are unchanged.

### Northern building space

The farm includes three additional rows of non-arable ground along its northern
edge. Use them for buildings, connected roads and decorations. Existing buildings,
the main road, river and cultivated fields keep their positions. The expansion
adds no crop plots and does not change building limits, unlocks or costs.

### Sesame cultivation and storage (level 10)

Sesame has a separate warehouse inventory entry, shown from level 10 in the
warehouse popup and Manage estate resources, using the sesame basket icon.
Only completed warehouses accept it; farmhouse and granary capacity for sesame
is zero. Its capacity is **12 baskets**, independent of
dates and other goods. Stored quantities persist per warehouse and are included
in the estate total. A warehouse containing sesame cannot be demolished.
There is no minimum sesame reserve: its entire stock can be spent.

At level 10, buy sesame at the produce and provisions stand for 3 shekels per basket,
or sell stored sesame for 1 shekel per basket. All stored sesame may be sold; no
seed reserve is required. Purchases require available warehouse capacity.
Before level 10, arable ground keeps the direct **Plant barley** button.
From level 10, a **Plant** dropdown consistently offers
**Barley** and **Sesame**, each opening its existing multiple-field selector.
Unavailable crops remain visible as disabled options, including Sesame when
there is no stored basket to plant. Date palm planting stays separate.
Select multiple fields on empty irrigated arable ground, then confirm.
The selection limit matches barley's happiness-based field limit and cannot exceed
stored sesame. Each field costs one basket; all selected seeds are deducted once
when the queue is confirmed. No sesame reserve is required. The farmer collects
seeds from the warehouse and sows each field for ten seconds in sequence.
The saved queue continues while away or after reloading.
Growth takes 60 minutes after sowing: seed holes for the first 10 seconds,
then seedlings until minute 15, leafy plants
for 15–35, and flowering plants with developing pods for 35–60.

### Harvesting multiple sesame fields

Choose **Harvest sesame** on a ripe field, select other ripe sesame fields, and
confirm in the lower panel. The happiness limit is the same as for barley:
up to 4, 6 or 8 fields. The selection is also limited by warehouse space for
three baskets per field. Barley and sesame cannot be mixed in one selection.
The full selection reserves its storage space on confirmation. The farmer
harvests and delivers each field's three baskets to the warehouse before going
to the next field. The saved queue continues while you are away and after reloads.
During delivery, the farmer carries sesame baskets; the quantity chip shows the full three-basket load.
The farmer cuts each crop for ten seconds. Each harvested field is cleared for replanting.
A floating **+20 points** number rises from the harvested tile and fades over 1.5 seconds,
matching barley's harvest effect. It does not delay delivery or replay after time away.
Saved work and growth continue offline; seeds are consumed and harvests stored
only once. Sesame does not use the barley decay rule.

### Oil mill (level 10)

- Build an oil mill on a road-accessible 2×2 ground footprint for **2 reeds and 4 clay**. Construction takes **2 minutes**, using the normal farmer construction flow.
- Stock up to **3 empty jars** in the oil mill. Stocking transfers available estate jars; it never buys jars automatically. The porter tops up this stock after reachable finished-goods deliveries, just as for the brewery.
- **Farmer:** 3 sesame baskets and 1 empty jar produce **1 jar of oil in 5 minutes**.
- **Donkey:** 9 sesame baskets and 3 empty jars produce **3 jars of oil in 15 minutes**. The farmer fetches the donkey and ingredients, then becomes available while the donkey works.
- Sesame and stocked jars are consumed once when the server accepts the job. Saved travel and completion times continue while the tab is hidden or closed. Reopening the game shows the current phase rather than restarting it.
- The oil mill uses the approved lever/operator animation with a short flowing-oil effect. A progress bar above the building and a popup countdown show production progress.
- Finished jars wait at the oil mill for the farmer or porter. The warehouse holds **10 oil jars**; the farmhouse cannot store oil. Production needs room for its batch, and pickup/delivery recheck available storage. As with other producers, the output pile is capped at six finished items.
- Oil milling awards the existing milling batch points: **30 with the farmer or 35 with the donkey**. Construction uses the existing first-construction scoring rule.
- The mill cannot be destroyed during its production or while finished oil remains. No oil-mill upgrades are available yet.
- From level 10, oil can be bought and sold at the produce and provisions stand for 8 shekels per jar, matching beer. Purchased oil uses warehouse capacity; sales include the jar.

When carrying reeds or clay, Store in the farm or warehouse popup deposits into that selected building only, up to its available capacity. Any remainder stays carried. Store from the farmer popup uses the automatic warehouse-first priority. The farm holds 6 reeds and 6 clay; the warehouse holds 10 of each.

While positioning any new building, existing farm buildings become translucent, just as during road planning, so roads behind them remain visible. Normal opacity returns when placement is confirmed or dismissed. This applies at every farm level, including existing saves.

When a first construction awards points while the farm is visible, its earned points rise above the completed building using the same 1.5-second animation as harvesting. Rebuilding an already rewarded building type does not show another reward. Offline rewards remain credited without replaying old animations.

The farmhouse popup has an eye toggle beside Close. It makes the farmhouse translucent so you can select tiles behind its upper artwork. Click a tile in the farmhouse footprint to reopen its popup and restore it. This visual setting is available from level 1, survives farm updates, and resets when leaving the farm view or reloading. Other buildings do not yet have this individual toggle.

### Seeing behind buildings

The eye button in each farm-building popup (including the market entrance) toggles that building independently. This includes production buildings, storage, the shrine, construction sites and upgrades. While a building is
transparent, a faint yellow tint and thin outline mark its actual clickable ground
footprint. The marker brightens on hover; click it to reopen the popup. Its upper
artwork does not intercept clicks, so roads, items and buildings behind it remain
selectable. Use the eye button again to restore the normal appearance and sprite
selection. This temporary view resets when leaving the farm or reloading.

### Supplies and equipment stand

The stand artwork follows the player’s level: equipment only before level 7, a donkey from level 7, and a donkey plus a lamb from level 12. These display animals stay visible regardless of ownership or pen capacity.

The market has a dedicated **Supplies and equipment** stand, accessible from
level 6. It sells empty jars, baking tools, brewing vessels and the mill donkey.
Each item keeps its existing price, unlock level, capacity and ownership limits.
These supplies are NPC purchases only; they cannot be resold or listed by players.
The beer stand trades beer and groats; the baking stand trades bread and flour.
The produce stand continues trading dates and sesame. The market roads and map
have been widened to leave space between stands. Click the stand or its merchant
to approach and open its usual trading controls.

The farm, market and neighbourhood share a top bar showing the farm level, completed level objectives, navigation controls, estate shekel and stored barley totals, and the farmer’s current happiness percentage. Select the level panel in the farm view to see the level requirements. In the farm view, select the farmer headshot to open Manage estate on the Farmer tab. In the market and neighbourhood views, happiness remains visible but this shortcut is disabled. Zoom controls sit beside the farm level in the bar.

The top-bar level icon changes automatically with your estate level, using artwork
representing a milestone unlocked at that level. Level 10 uses the oil jar.

### Oil trading

From level 10, buy and sell oil at the produce and provisions stand for 8 shekels per jar. Purchased oil goes into the warehouse (capacity: 10); space reserved for incoming deliveries is unavailable for purchases. Sales include the jar and do not return an empty jar. Only stored oil can be sold. Player-market oil listings are not available yet.

When bread, beer, flour, groats or oil finishes producing while you are viewing the farm, its output pile shows a rising points number for 1.5 seconds: +40 for bread or beer, +30 for farmer milling and +35 for donkey milling. These are the batch’s existing points, not extra rewards. Reloading or returning after time away does not replay old completion animations.

Date harvesting shows the same 1.5-second rising points animation above the palm at harvest completion: **+20**. This displays the existing harvest reward, not an additional award; delivery does not repeat it, and reloads or time away do not replay old harvests.

### Farmer road preference

For travel around the farm, including manual walking, market trips, building
approaches and deliveries, the farmer prefers completed roads over open ground,
even when the road route is longer. Routes minimize off-road steps first, then
distance. He can still leave roads to reach fields, resources or destinations
without road access. Buildings, scenery, water and other blocked tiles remain
impassable; unfinished roads are not shortcuts.

### Gazelles — decorative wildlife

Five adult gazelles and two hornless youngsters visit the inaccessible southern
riverbank automatically at every farm level. The first visit begins after a random
5–15 seconds in the farm scene. Visits last 1–2 minutes, with random 1–3 minute
quiet intervals. The herd walks in from the left edge of the southern riverbank,
fading in as it enters. After grazing and wandering, it walks right and fades
out at the opposite edge. Travel is additional to the 1–2 minute grazing visit.
The whole formation moves together during arrival and departure, using clear
lanes that avoid rocks and bushes. No animal jumps back to its starting position.

They keep spacing while travelling and grazing, reserving clear walking routes
and grazing independently when a route is blocked. Each youngster stays near an
adult; both constrain their routes so neither leaves the other behind. Youngsters
use their own smaller walking and grazing artwork.

Visits pause when the tab is hidden or the farm scene is inactive; missed visits
are not replayed. Returning to a newly created scene starts a fresh schedule.
Reduced motion keeps the herd in its standing pose with gentle fades instead of travel. There is no preview control
or automatic camera movement. Wildlife does not affect resources, points or farm
actions and cannot be hunted or selected.

Walking uses left/right paths matching the available artwork. Rear-facing walking
sprites are needed before enabling full diagonal roaming.

### Kitchen — level 11

At level 11, place one indoor kitchen from the Furniture drawer inside your home.
It is included with your furniture, needs no construction materials or road, and
can be rotated or put away when not cooking. Click it to open the recipe drawer.
The former outdoor kitchen is retired and no longer occupies farm ground or
appears in the building catalogue. Cooking and automatic consumption are
available as described below.

Neighbourhood farmer walks use the same walking sound as farm travel, including
ziggurat deliveries and interest visits. Footsteps stop while loading, unloading
or reading the tablet. The shared donkey brays once when collected for a delivery.
These sounds follow the existing audio controls, stop when leaving the view or
hiding the tab, and do not replay missed pickups after reloading or returning.

## Farmer sleep

From the first level, an idle farmer with empty hands can sleep. Use **Have a rest** below his status indicators, and **Wake farmer** in the farmhouse
popup to interrupt sleep at any time.

- Sleep slows happiness decay by 50%; it does not restore happiness.
- The server allows at most eight hours of sleep in any rolling 24 hours.
  Earlier sleep still counts after waking, reloading, or closing the game.
- Each sleep session lasts up to the allowance available when the farmer reaches
  bed. He wakes automatically when that session ends.
- Starting another action wakes him. Entry and exit animations are visual;
  production and ingredient reservation never wait for them.
- Meals, crops, porter deliveries, and independent production continue normally.
- Shrine protection and sleep multiply their reductions in happiness decay.
- After the farmer enters the house to rest, a placed sleeping mat shows him asleep
  with rising Zs and his dog guarding the entrance. Without a mat, he remains
  hidden indoors. A mat is not required to receive the existing sleep benefit.
- Viewing or leaving the interior does not wake him. Clicking the interior floor
  asks **Wake the farmer?**: **Confirm** wakes him and walks to that spot; **Cancel**
  leaves him resting. Reloading preserves the server's remaining sleep time.
- Beds are planned for later and are not currently available.


### Kitchen meals — level 11

Meals are cooked for the farmer and eaten immediately. They are never stored,
traded or collected as an output pile. Each completed kitchen meal awards **30 points** when the farmer consumes it, including offline completion. Live completion shows **+30** above the kitchen; reloading does not replay old awards.

Indoors, the farmer prepares food at the kitchen table while flames and steam rise from the stove. Each meal takes **30 seconds of cooking**
after the farmer reaches the kitchen. Ingredients are taken from estate storage
as soon as the cooking order is accepted, including supplies held in different
storage buildings; the journey does not delay ingredient reservation.

| Meal | Ingredients per meal | Benefit | Duration after eating |
|---|---|---|---|
| Oil-fried barley cakes | 1 flour + 1 oil | Harvest barley and sesame 20% faster | 20 minutes |
| Date cakes | 1 flour + 1 basket of dates | Select 2 additional fields when planting barley or sesame | 20 minutes |
| Sesame cakes | 1 flour + 1 sesame + 1 oil | Farmer-operated flour, groats and oil milling, and beer preparation, are 15% faster | 20 minutes |
| Date and sesame porridge | 1 groats + 1 basket of dates + 1 sesame | Hunger progresses 50% more slowly | 1 hour |

- The farmer must have empty hands and be available. He stays occupied during
  the journey and cooking. An independently working donkey may continue milling.
- Cooking has a progress bar and remaining-time counter. The farmer eats
  automatically at completion; there is no separate eating or collection action.
- Only one meal benefit is active. A new meal replaces it when eaten, not when
  cooking begins. Benefits never stack. Cooking a replacement spends its ingredients.
- Bonus timers continue while away. Cooking, eating and expiry use saved server
  times and never wait for the animation or an open browser tab.
- Accepted planting selections keep all selected fields after a benefit expires.
  Seeds are still required for every field. The +2 applies to planting, not harvesting.
- Harvest and production speed bonuses are captured when the work is accepted;
  a queued batch keeps its bonus through completion. Travel speed, yields,
  ingredient costs, donkey work, baking and beer fermentation are unchanged.
- Faster work means increased work per second (base duration divided by 1.20 or
  1.15). All four kitchen meals still take 30 seconds to cook.
- Porridge postpones automatic barley meals; it does not cure existing hunger,
  restore happiness or replace the need for stored barley. Replacing it retains
  protection already earned but removes its remaining protection.
- Recipes are game-design adaptations, not exact historical reconstructions.

Claim level 11 after completing its objectives and offering to unlock these meals.

### Ziggurat completion celebration

The first time each player visits their neighbourhood after the ziggurat is
complete, five musicians follow the existing roads around it for 25 seconds.
If completion happens while the player is already visiting, the procession starts
there. It is recorded as seen when it starts: leaving, refreshing or switching
browsers does not replay it. Each neighbour gets their own first-view celebration.
It is cosmetic and never delays construction completion, rewards or other play.

## In-game rules reference

The Guide button beside Settings opens `/rules` in a separate browser tab from
all three map views. Book controls in tile/building popups and the kitchen,
merchant, market, level, ziggurat and leaderboard interfaces open the matching
section. The game remains in its original tab; opening Rules does not start a
second game session or change any saved work.

The guide has a searchable contents list and covers playable levels, objectives,
crops, storage, production, upgrades, points, happiness, meals, trade and the
ziggurat. Player-facing copy lives in `src/client/features/rules/guide.ts`;
points, construction, upgrade, recipe, NPC price and contribution tables read
shared game configuration. Keep its explanatory copy aligned with this reference
when changing rules. Do not expose development notes or unimplemented features
as playable rules.

## Planned warehouse improvements — level 14 (not playable)

At level 14, players will be able to pay for two warehouse resource improvements,
each adding 50% of the base storage capacity for a different resource. Exact
prices, fractional-capacity rounding, upgrade timing and reassignment rules are
not yet decided. Current warehouse capacities remain unchanged.

### Production ingredient pickup display

Production reserves its ingredients when the player confirms the job, so they
cannot be spent twice and production continues while offline. Farm, warehouse
and granary storage displays keep those reserved ingredients at their source
until the farmer reaches it on the saved pickup journey. This applies to flour
and groats milling, oil pressing, baking, brewing and cooking, including pickups
split between storage buildings and either mill operator. Available inventory
already excludes reserved ingredients. Reloading uses the saved pickup times;
production never waits for the animation.

Barley and sesame planting follow the same pickup display rule. Seeds are
reserved on confirmation, and the farmer visits the storage locations supplying
them before sowing. Each source count drops at its saved pickup time, including
after a reload; seeds already carried by the farmer are not counted in storage.

### Merchant departure after completed requests

When every request for a visit is fulfilled, the merchant leaves early. The final
confirmation remains visible until the requests popup is closed, then the boat
sails away. Reloading does not bring a completed visit back. The next visit keeps
its original scheduled time; finishing early does not shorten the wait.

### Inside your home

Choose **Enter house** in the farmhouse popup, or in Customize home → Interior, to view the courtyard and adjoining rooms. The popup closes and the available farmer walks to the farmhouse and fades through its doorway before the interior opens. A farmer already resting inside can open the interior directly. Entering the house does not start a rest or grant sleep benefits. Use +, − and Fit to inspect the interior, and Back to farm to return. When leaving, the farmer walks to the interior entrance before the farm view returns, then fades out through the farmhouse doorway. Farm work continues while you view the house.

The house interior starts without furniture. If you select an exterior cuneiform tablet, the same tablet also appears on the wall to the right of the interior entrance. Removing the exterior tablet removes it here too. Click an open floor to walk the farmer through the courtyard and adjoining rooms. He uses the doorways, and another click changes his destination. The house stays centred; dragging does not move the view. The soil border and plants outside are decorative. Each visit starts at the entrance; this interior movement does not change outdoor jobs or the farmer’s saved farm position. The home uses the same top bar as the other views: farm level and zoom controls on the left, view actions in the middle, and shekels, barley and happiness on the right. The farmer shortcut is disabled inside; Settings and Guide remain available. Open **Furniture** in the home toolbar to choose furniture. Your free starter set contains one sleeping mat, one stool, one table, two woven baskets, one large plain clay jar and two small clay bowls. Each is reusable; putting it away does not create extra copies. Beds are not part of this set. Select an item and click a valid green spot on the floor to fix its transparent preview in place. Its outline turns yellow while awaiting confirmation. Then choose **Confirm** to save it. Moving the pointer to the controls does not move a fixed preview. Before choosing a spot, **Cancel** is shown, along with **Rotate** for the mat and table. Red previews mark blocked positions. Furniture bases must stay inside the rooms, clear of doorways, other items and the farmer. Items may sit partly behind walls when enough remains visible to select; room access must remain clear. Every placed item can also be selected from the Furniture drawer to move it or put it away. Click placed furniture to **Move** it or **Put away**; putting it away makes it available again. While placing or moving a sleeping mat or table, **Rotate** switches between two orientations. The orientation is saved with the item. Cancel leaves the saved arrangement unchanged. Arrangements are saved per player and remain after reloading. Tables need a small gap from the walls, including clearance for the full tabletop in either orientation. Clay bowls may also be placed on the table. Each bowl must fit fully on the tabletop without overlapping the other bowl. Moving or rotating the table carries its bowls with it; putting the table away returns those bowls to the Furniture drawer. A crafted wool cushion may be placed on the sleeping mat. Other furniture cannot be stacked. The sleeping mat reflects an active rest, and the kitchen supports cooking. Other furniture interactions and purchases are not available. Decorative jars and baskets do not add estate storage.


## Visiting homes

From level 10, you can visit other level-10 players’ homes, including players in
other neighbourhoods. Click their name in a leaderboard or their farmhouse on the
neighbourhood map, then choose **Visit home**. Homes are open to everyone by
default. Owners can change this to **Private** in **Customize home → Interior**.

Visits show the owner’s saved furniture and wall tablet, even while they are
offline. You can walk around but cannot move furniture or change their farm.
**Back** returns to their profile. If the owner makes the home private during a
visit, access is removed at the next check (within about 15 seconds while the tab
is active, or when you return to it).

### Indoor kitchen

From level 11, the Furniture drawer includes one indoor kitchen. Place, move, rotate and put it away using the same controls as other furniture. Its position and orientation are saved. Leave the entrance, room walkways and the front of the preparation table clear.

In your own home, click the kitchen to open the recipe drawer. Select a meal: its ingredients are reserved immediately from estate storage, the farmer walks to the table, then cooks for 30 seconds. The meal is consumed automatically and grants its usual benefit and 30 points. The existing circular countdown shows travel and cooking progress. You cannot cook in someone else’s home or rearrange furniture while cooking.

Cooking continues on the server if you leave, reload or close the game; returning shows the saved progress without consuming ingredients again. You can also click **Cook meal** in the farm building popup when your indoor kitchen is placed. Choose a recipe without entering the interior view: the farmer walks through the farmhouse doorway, cooks inside, and exits when the meal is ready. Smoke rises from the doorway during cooking, and the usual meal icon, countdown and circular progress appear below the map. Both entry points use the same ingredients, travel-before-cooking schedule, 30-second cooking time and automatic benefit. The server saves the entire schedule when you select the meal; animations never postpone it.

## Farm production specialties

Each neighbourhood farmhouse shows its most-produced product among bread, beer
and oil. The tooltip names the product. These lifetime specialty counters start
at zero when this feature is introduced; older progression totals are not copied.
Only quantities from completed production count, including offline completions.
Purchases, gifts, sales and deliveries do not add production. Farmer and donkey
batches count their actual output quantities. No icon appears before the first
recorded production. A tie preserves the existing specialty; if the first
completed products tie, the order is bread, beer, then oil.

### Sheep pen — level 12

Build one sheep pen per estate from Manage estate → Buildings at level 12.
It costs **60 shekels and 6 clay**, takes **3 minutes**, and occupies **2 × 2 ordinary-ground tiles** beside a completed connected road. The gate automatically faces its saved road connection. The pen uses a building-silhouette shadow and decorative olive-green grass. Costs are deducted once when construction is accepted; construction continues while offline. The first completed pen awards the usual 50 building points.

Buy lambs at the **Supplies and equipment** NPC market stand for **24 shekels each**.
A completed pen is required. Choose one to three lambs per purchase, limited by your
available shekels and the pen’s three spaces. All lambs and adult sheep count towards
capacity, including animals already purchased and travelling home. The server charges
once and reserves all purchased spaces immediately. The farmer leads the purchased
lambs home together in one trip and cannot start other work during that delivery.
Delivery follows a saved schedule and completes even while offline or after reloading.
A pen containing animals cannot be demolished.

Live-animal selling and adult-sheep purchases are unavailable. Decorative grazing provides no food.

The pen popup shows each animal’s stage, growth and feeding countdown. **Feed flock**
supplies all animals together at **2 barley per animal** and preserves at least one
stored barley for planting. It becomes available when the shared feeding period ends.
The farmer collects the barley, walks to the pen and pauses for 3 seconds. Barley is
reserved once when accepted; visible storage quantities change at the saved pickup
times. Feeding completes on the server’s saved schedule even if the browser closes.

Lambs grow for **12 fed hours**, then need another feeding and **12 more fed hours**
to become adults. Growth pauses when food is due. Adults also need food every 12 hours.
A new lamb arriving during a feeding cycle waits until the next shared feeding; each
animal retains its own age and growth. Each occupied pen column shows a **Growth** bar across the two fed 12-hour growth periods; it pauses while food is due and stays full at adulthood. Growth bars are hidden when every animal in the pen is adult (one, two or three animals); adding a lamb shows them for all animals again. The first fleece is ready at adulthood when no flock regrowth cycle is running.
An adult joining an existing regrowth cycle waits for its shared deadline.
**Shear flock** collects every ready fleece present when the action starts. Feed the
flock first if food is due. The shearing button appears only when the farmer is available, wool is ready, the flock is fed and the warehouse has room for the full batch. Shearing takes **1 minute per sheep** and yields
**2 bundles of wool per sheep**. The farmer works at the connecting road tile,
then makes one trip to the warehouse carrying the entire batch. The warehouse
holds **12 wool bundles** from level 12, and must have room for the full batch.
The server reserves the fleeces and destination space when accepting the job;
refreshing or closing the game does not delay completion or duplicate wool.
Wool enters storage at the saved delivery completion time.
During shearing, the collected-wool counter starts at zero and increases by two
only after each sheep's full minute. That sheep then returns to the pen with its
shorn appearance; waiting sheep keep their wool. Only sheep included in the saved
batch change appearance. Reloading resumes these visuals at the elapsed job time.
After the last sheep is sheared, the flock shares a **24-hour wool regrowth**
cycle. Regrowth pauses while feeding is due; ready fleece stays ready and never
accumulates multiple yields. Shorn adults use a distinct appearance until wool
is ready again. Meat processing is planned for level 13 and is not playable yet. Wool can be traded or spun into yarn at the spinning workshop.

Animals are lost **48 hours after feeding becomes due** if the flock is not fed.
This applies offline too, frees the occupied spaces, and produces a loss notification
on return. Existing lambs receive a fresh grace period when care first initializes;
no past absence is penalized. Newly purchased lambs begin their grace period at arrival,
or at the flock’s next feeding deadline if later.

**Future selling prices (approved, not enabled):** NPCs would buy lambs for 12
shekels and adults for 20 shekels. Player-to-player animal trading is not enabled.

The adult and lamb walking/grazing artwork is approved. The temporary sheep preview
control has been removed. Grazing does not replace barley feeding.

### Reaching level 12

- Place the kitchen inside your house.
- Complete 5 meals during level 11.
- Harvest 20 barley or sesame fields during level 11, combined.
- Complete the level-3 upgrade of either the bread oven or the brewery.
- Offer 5 oil jars and 4 date baskets, consumed once when claiming the level.

Existing level-11 activity counts when completion receipts and the level-entry time
can be verified. Without that history, tracking begins now. Purchases do not count
as completed meals or harvests, but can supply the offering. Ziggurat participation
is optional. The top-bar icon for level 12 shows the adult sheep's head.
Level 12, pen construction and lamb purchases are playable; feeding and growth are playable; shearing and wool storage are playable; meat processing is planned for level 13 and is not playable yet.

### Farmer availability in popups

When the farmer is unavailable, affected action buttons are disabled and may show
“The farmer is busy”. Popups do not repeat carried-resource or unrelated activity
messages. Relevant storage warnings and production progress remain visible.

### Estate attention overview

The Resources tab in Manage estate begins with a compact Needs attention table.
Finished bread, beer, oil, flour, groats and yarn awaiting collection also appear,
grouped by product. Goods already assigned to a farmer or porter delivery are
excluded.
Matching badges on the Estate button and Resources tab show the number of grouped
actions in that table. They update with the reminders and disappear when none need
attention; multiple fields within one row count as one action group.
It groups ripe barley, sesame fields and date palms, and shows sheep needing feed.
Harvest rows show expected resource quantities rather than field or palm counts:
2 barley per ripe field (1 when withered), 3 sesame per field and 2 date baskets per palm.
Timed reminders come first, ordered by their earliest deadline. Barley shows time
remaining until withering, then automatic clearing; grouped fields show the first
deadline. Sheep show the remaining feeding grace period. Progress bars show time
remaining, decreasing toward zero. Sesame and dates have no expiry countdown.
Crops already being harvested and feeding already underway are excluded. The
overview reports ready work even if the farmer is busy or storage is full; it does
not start actions or change production timers.

The sheep pen shows feeding and wool regrowth in matching circular timers, side
by side when adult sheep are present. The wool ring fills over the shared 24 hours
of fed time, pauses when feeding is overdue, and displays Ready when complete.
The countdown is fed time, not an unconditional wall-clock deadline. The wool
timer is hidden during shearing and delivery; the active work display covers that job.

The shared top bar displays shekels, lifetime points and farmer happiness in every
game view. Estate barley quantities remain available in the Resources tab.

### Spinning workshop — level 12

Available in the Buildings tab: level-12 unlock, one level-1 workshop per estate,
60 shekels + 6 clay + 2 reeds, and 3 minutes to build. The farmer collects 2 wool
bundles and spins for 2 minutes to make 1 yarn bundle, earning 30 points per batch.
Finished yarn waits outside (maximum 6) for farmer/porter collection; warehouse-only
yarn storage holds 10. Wool NPC buy/sell prices are 6/3 shekels; yarn prices are
12/8, at Supplies and equipment. Both support player-market listings. Workshop
upgrades are planned, with benefits and unlock levels still undecided. Artwork uses
an open reed canopy, low mud-brick foundations, wooden posts and a brewery-style conical shadow;
the farmer will sit with a wooden hand spindle and clay whorl near the open front.
Production reserves the wool immediately; its visible storage quantity changes when the farmer picks it up. Server timestamps own preparation and completion, including after refreshing or closing the game. Each completed batch grants its output and points exactly once. A full or absent warehouse leaves yarn waiting outside; collection requires enough warehouse space for the entire pile.

The spinning farmer works on the workshop’s bottom-left side if a building directly next to its bottom-right side would obstruct him. Flour mills, oil mills and sheep pens do not trigger this switch.


### Level 12 → 13: upgrade available

- Complete one sheep pen and one spinning workshop.
- Collect 6 wool through shearing during level 12.
- Produce 3 yarn during level 12.
- Harvest 20 barley or sesame fields during level 12.
- Offering: 2 stored yarn and 4 stored bread, consumed when claiming level 13.

Purchases do not count as production or shearing, but may supply the offering.
Harvests and yarn use saved completion receipts since reaching level 12; if the
entry date cannot be established, tracking begins when first checked. Wool counts
once when a shearing delivery completes, including offline completion. Earlier
wool deliveries without recorded totals are not reconstructed. Existing completed
buildings count. Level 13 can now be claimed when all requirements are met;
meat processing is planned for level 13 and is not playable yet.

### Festival registration and estate musician

Registration opens globally every 14 days, starting 3 December 2026 at 18:00 UTC.
It stays open for 48 hours, followed by a 24-hour festival. The ziggurat popup
shows dates in the player's timezone. Level 12 and a completed neighbourhood
ziggurat are required to register. Submit 6 bread, 6 beer and 4 date baskets
all at once. Registration consumes the offering once and awards 124 points, or
136 for contributors to that neighbourhood's ziggurat (10% rounded). Retries
and refreshes cannot duplicate the offering or reward. Each festival requires
its own registration; construction contributions alone do not register a player.

The Neighbours badge shows 1 during registration for eligible, unregistered
players. Registering or reaching the deadline removes it; opening the popup does not.

During the 24-hour festival, a female lyre musician walks the connected roads
of registered players' estates, including branches and dead ends. Her presence
signifies festival participation. She is decorative, non-clickable, and does not
block workers. Details remain in the ziggurat popup. Reloading restores her during
the saved festival interval; it does not restart or extend it. She disappears at
the end. Non-participants never receive her. Reduced-motion preferences keep her
stationary. Preview controls have been removed.

Registered players’ barley and sesame gain growing progress at 1.25× normal speed
only during the saved 24-hour festival interval. This applies to crops already
growing and those planted during the festival. A full growth cycle inside the
festival takes 24 minutes for barley (normally 30) or 48 minutes for sesame
(normally 60). Partial overlaps earn only the corresponding extra progress;
normal speed resumes at the end without losing progress. Registration does not
speed up crops before the festival starts. Server-owned deadlines persist across
refreshes and offline time, without applying the bonus twice.

Date palms, sowing/harvesting work times, yields and other production are unchanged.
Barley retains its full 24-hour ripe window and subsequent 24-hour withering window,
measured from its actual, possibly earlier, ripening time.

### Sheep feeding animation

During the saved three-second feeding stop, the farmer stands on the pen’s
connecting road tile and uses the approved sowing motion with falling golden
straw strands. The animation reuses the sowing frames, timing, scale and sharpening.
It resumes at the saved elapsed time after a refresh and does not replay completed
feeding. Straw is decorative: the existing barley cost and server-owned feeding
schedule are unchanged. Preview controls have been removed.


### Crafting a woven wool cushion

Complete a spinning workshop to unlock **Craft** for the woven wool cushion in
**Furniture → Furnishings** inside your home. Crafting is immediate and costs
**2 yarn + 1 wool** from stored estate goods. Each player can craft **one cushion**.
The materials are charged once; retrying or refreshing does not charge again.
The cushion is permanently owned, even if the workshop is later destroyed.
Place it on the floor or on the sleeping mat. Moving, rotating and putting it
away are free. Moving or rotating the mat carries its cushion along; putting
away the mat also returns the cushion to the drawer. It is decorative and adds
no sleep or happiness benefit. The two woven rug styles are also craftable (see below).

### Crafting woven rugs

The Uruk diamond rug and Eanna zigzag rug are available in **Furnish your home → Furnishings** after completing a spinning workshop. Each costs **4 yarn bundles**, charged once when crafted. Crafting is immediate. Each player can own one of each design, permanently, even if the workshop is later demolished. Moving, rotating and putting away rugs is free; putting away does not refund yarn. Both match the sleeping mat’s dimensions and use the usual floor placement rules. They are decorative and grant no gameplay bonus. Their patterns are artistic adaptations of Uruk cone mosaics, not reproductions of surviving Sumerian rugs.

### Butcher’s workshop construction (level 13)

Build one level-1 butcher’s workshop per estate from **Estate → Build** for
**40 shekels, 6 clay and 2 reeds**. Construction takes **3 minutes** on a
**2×2 ordinary-ground footprint** beside a completed connected road. Access may
be from any side. Payment and materials are deducted once on confirmation;
construction continues while away and completes after reloading.

The approved idle artwork and conical shadow are used. The temporary preview
controls are removed. Meat processing and its working animation remain planned and are not available yet.

### Level-13 butcher tools
From farm level 13, Supplies and equipment sells one permanent set of butcher tools for **20 shekels**. The set contains a copper-alloy knife and a flint blade. Only one set can be owned; tools cannot be sold or listed on the player market. No wear, consumption or replacement costs apply. Ownership survives reloads and demolition of the butcher workshop. The approved two-tool icon also represents level 13 in the top container. Meat processing remains planned.
