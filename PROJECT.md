# Sumer Game — Project Architecture & Development Guide

## Level-10 product milestone (approved October 25, 2026)

See [game-progression.md](game-progression.md) for the level-by-level feature
reference and explicitly provisional level 11–20 economy proposals. Playable
rules remain in [game-rules.md](game-rules.md).

Keep milestones, development plans and implementation status in project documentation,
never in player-facing interface copy. The level popup shows playable unlocks,
requirements/progress and offering costs. Level 13 is claimable with the approved objectives and offering. It is the current cap. Butcher workshop construction is available (one level-1 2×2 workshop, road access, 40 shekels + 6 clay + 2 reeds, 3 minutes); butcher tools are available as permanent equipment for 20 shekels from level 13; meat processing remains planned and unavailable. Do not list unfinished unlocks.

By level 10 the player should have access to the full core farm experience and
the social feature set. Earlier levels introduce those systems gradually. Selected
buildings, advanced upgrades and additional features can still unlock later.
This is the product target, not a claim that unfinished systems are already playable.
Neighbourhood access already starts at level 7; do not move it to level 10.
Cooperative/social expansion still requires implementation and acceptance.
Level-10 barley decay is implemented for newly started planting jobs; see game-rules.md. Level-10 progression is independent of other players' availability.
See game-rules.md for implemented claim requirements and the separation of playable
unlocks from planned features.

## Building upgrade presentation standard

All building upgrades in the isometric farm use the shared
`buildingRenovationAnimation.ts` renderer: the approved construction site,
bricklaying worker, and left-to-right progress bar above the site. The scene
registers every completed building and reads its saved `buildingUpgrades` job;
future building types and tiers must reuse this renderer, not add bespoke upgrade
animations. Keep output piles accessible, restore original visuals on completion,
and preserve the approved worker scale, wall mask, and reduced-motion support.
Upgrade presentation never assigns work to the farmer or controls server timers.

## Default game view

The isometric farm is the only app view, reached through the existing city
onboarding. There is no view selector or URL-based view switching. Startup
removes the obsolete `view` query parameter from old bookmarks without reloading,
preserving other query parameters and the hash. The flat-map Canvas and isolated
artwork sandbox have been removed, along with their scene entry points and
dedicated input handlers. City onboarding still uses `SumerScene`; shared domain
rules and saved-job compatibility remain in use.

## Interface styling

On initial game load, the shared top container stays hidden until the first map frame is rendered, then fades in and slides down 50px over one second. Reserve its layout space to avoid shifting the map. Do not replay on counter updates, scene switches or tab recovery; reduced-motion mode reveals it immediately.

Each festival popup has a thematic icon before its title. Ask the user which
header icon to use when designing each new festival. The Festival of growth uses
the existing barley bundle icon.

All selectable goods waiting outside a production building must use the shared
yellow silhouette outline, including future products. Register output sprites in
the scene’s shared output collection so selection highlighting is applied centrally.

Popup action buttons fill the available content width, keeping the popup’s
existing side padding. Use the shared BuildingActionButton style. Header icon
controls and explicitly grouped actions (such as Customize / Enter / Cook)
retain their compact layouts; each grouped action fills its assigned column.

Warehouse storage tables must stay balanced as resources unlock: the two columns
may differ by at most one row. Keep reeds and clay together at the end of the
right column; dates may move to the left column to maintain balance.

Countdowns must omit zero leading hours: show `57m`, never `0h 57m`.
Keep explicit units for all displayed values. Use `countdownLabel` for seconds
precision and `minuteCountdownLabel` for minute precision; apply the same rule
to circular meters and accessible countdown labels throughout the UI.

All new timed player actions must reuse the approved compact lower container:
`WorkProgress` inside the shared `IsometricTest.module.scss` `planting` wrapper,
as used by harvesting and cooking. Keep the resource/meal icon on the left,
a short action description and countdown in the middle, and the circular
progress meter on the right, in one horizontal row. Reuse both the component
and its container styles; do not create a separate wrapper or stacked layout.
If the matching icon, action duration or another essential display detail is
missing or undecided, ask the user before implementing that UI. Reuse previously
approved icons and durations when available.

Popup headers must remain fixed when content overflows. Keep the title, level/stage
badges and close/visibility controls outside the scrolling body. Use a constrained
flex-column shell with overflow hidden, a non-shrinking header and a body with
min-height: 0 and overflow-y: auto. Apply this even to short popups so future
content scrolls correctly. Map popups use popupBody/popupScrollableContent;
modal dialogs use market-dialog-header/market-dialog-body. Drawer titles and
navigation also remain fixed.

Building shadows have two approved design options (November 4):

- **Building silhouette:** project the shape of the building artwork.
- **Cone:** approximate the building as an upright cone, with a circular base
  fitted to its width and an apex at its height. Project the base disk and apex
  onto the ground, with soft edges and a contact shadow.

The user chooses the shadow style for each building. Ask which style to use
when discussing every new building; do not choose automatically from its shape.
The brewery (both courtyard orientations), small shrine and spinning workshop use the
cone style in `coneBuildingShadow.ts`. Other buildings retain their existing
projection. Keep both styles consistent in colour, opacity and sun direction.
Shadow timing is cosmetic only and must never affect production or progression.
The temporary Shadow preview selector was removed after visual approval.
The approved brewery cone replaces the historical morning farmhouse proxy.

Quantity inputs default to a horizontal minus button, centred editable number,
and plus button, using the game's sand buttons and existing disabled styling.
Reuse `QuantityInput` for new quantity inputs. Keep integer steps and enforce the
action's minimum/maximum on typing and button presses; disable step buttons at
their bounds and all controls while submission is pending. Avoid standalone
native number spinners. This is the standard for future and revised quantity UI.

Destroy building buttons use the shared `BuildingActionButton` danger style:
muted terracotta `#C58A70`, border `#985B46`, dark brown text, and hover
`#B97A60`. Apply it in building popups and demolition confirmations; preserve
the shared disabled appearance while a request is pending.

Popup farmer availability generally uses disabled actions with the concise label “The farmer is busy”. In the sheep pen, hide feeding/shearing buttons while the farmer is busy and replace the available action group with one shared `InfoAlert` saying “The farmer is busy”, avoiding duplicate disabled buttons. Show the sheep pen’s “Shear flock” button only when shearing is available; hide it for feeding, storage, readiness or other blockers rather than displaying a disabled explanation. Do not add separate carried-item or worker-activity explanations to tile/building popups. Retain relevant storage warnings and the building’s own production progress.

Keep popup text to a minimum. Show only information needed to make the current
decision or understand a blocker; avoid routine explanatory sentences beneath
action buttons. Keep detailed rules in the game rules documentation.

The game owns its base layout styles in `src/client/styles/_base.scss` and shared
controls in `index.scss`. NES.css has been removed; use the existing parchment
panels, sand buttons, disabled states and custom farmer-hand cursors rather than
reintroducing legacy framework classes or styles.

Always use Radix Tooltip for interface tooltips, with the game's parchment
styling. Never use HTML `title` attributes to provide native browser tooltips.
Keep accessible names (`aria-label` or image `alt`) separate from tooltip text,
support keyboard focus, and prevent restored tab focus from opening tooltips
automatically (reuse `useNavigationTooltip`). Portalled tooltip content must use
the shared tooltip layer above dialogs, including when the trigger is inside a modal.

## Build and database maintenance

The client build separates Phaser, React/Radix UI dependencies, other dependencies,
and application code for independent caching. `vite.config.ts` enforces a 500 kB
minified, uncompressed budget per client JavaScript chunk. The installed Phaser
4.2.1 distribution is one prebuilt module (about 1.375 MB), with a separate
1.45 MB budget. Exceeding either budget fails the build; do not raise the general
limit to accommodate application growth. Chunk splitting does not reduce the
total first-load download. Server build output uses its own Cloudflare pipeline.

Await queries sequentially within a PostgreSQL transaction: one transaction owns
one connection, and pg deprecates submitting another query while it is busy.
Concurrency tests must use separate connected clients for simultaneous requests,
so they exercise real transaction isolation and row locks. Always close the extra
clients in `finally`.

## 1. Project Vision

This project is a browser-first economic simulation game set in Ancient Sumer.

The original inspiration is a FarmVille-like game, but the intended game is broader than a farming simulator. Farming is one possible economic path within a larger simulation centered on production, processing, trade, marketplaces, occupations, household growth, and long-term prosperity.

A useful high-level description is:

> A cozy economic strategy game about growing a household from modest beginnings into one of the most prosperous estates or businesses in ancient Mesopotamia.

The marketplace and economy are intended to be central gameplay systems, not secondary interfaces for selling excess production.

The game should ultimately support multiple economic identities such as:

- farmer
- brewer
- merchant

Additional occupations may be added later, such as:

- potter
- weaver
- herder
- fisherman
- baker
- boatman
- builder
- scribe

Starting occupation is not intended to be a permanent RPG class. It represents the household's starting economic path. Players should eventually be able to diversify into other trades.

---

## 2. Product and Distribution Strategy

### Browser first

The canonical first version of the game is a browser application.

The browser version should:

- load from a normal URL
- work well on desktop and mobile browsers
- require as little friction as possible before the user can play
- eventually support installation as a PWA
- be designed from the beginning with touch/mobile interaction in mind

### Future native distribution

The architecture should preserve a low-friction path to:

- Apple App Store
- Google Play Store

The intended approach is to package the same React + Phaser application using Capacitor later.

Therefore:

- avoid unnecessary browser-only assumptions in core game code
- design interaction around tap, drag, pinch, and long press rather than mouse-only behavior
- keep platform-specific functionality behind interfaces
- keep the game world resolution-independent
- make the React UI responsive from the beginning

Potential platform-specific services include:

- payments
- notifications
- haptics
- storage
- authentication
- sharing

These should eventually be accessed through explicit platform abstractions rather than being called directly throughout the application.

---

## 3. Chosen Technology Stack

### Language

- TypeScript

TypeScript is the primary language across the entire project.

### Front end

- React
- Phaser
- Vite
- Sass / SCSS

Responsibilities:

**React owns application UI**, including:

- HUD
- inventory
- marketplace interfaces
- dialogs
- quests
- account/profile UI
- menus
- settings
- resource displays

**Phaser owns the game world**, including:

- world rendering
- map
- farm tiles
- canals
- crops
- buildings
- characters
- animations
- camera
- world interaction

React should not be used to render the game map itself.

Phaser should not become the primary framework for complex application UI.

### Back end

- Hono
- Cloudflare Workers

The backend and frontend belong to the same project and should be developed and deployed together.

The browser should see a single origin:

- `/` and `/assets/*` → React / Phaser frontend
- `/api/*` → Hono backend

Prefer relative API requests such as:

```ts
fetch("/api/game/action")
```

Avoid separate frontend/backend origins unless there is a concrete future reason to introduce them.

### Cloudflare development/runtime

- `@cloudflare/vite-plugin`
- Wrangler
- Cloudflare Workers runtime

Development should normally use one Vite process.

Do **not** introduce `concurrently` merely to run a separate frontend and backend development server.

The intended development flow is:

```bash
npm run dev
```

with Vite handling the React frontend and Cloudflare Worker/Hono backend together.

### Database

Planned production persistence:

- PostgreSQL
- Drizzle ORM
- Cloudflare Hyperdrive when connecting Workers to Postgres

The exact managed PostgreSQL provider can be selected later.

Potential providers include Neon or another managed Postgres service.

### Validation

- Zod

Shared API and command schemas should be defined with Zod where appropriate.

### Testing

- Vitest

The pure game-domain packages should be heavily unit tested.

---

## 4. Functional Programming Direction

Functional programming is an explicit architectural preference for this project.

The project already includes:

- `effect`
- `ts-pattern`

Codex should take this into account whenever it suggests:

- types
- domain models
- functions
- error handling
- services
- dependency injection
- asynchronous workflows
- API boundaries
- game simulation logic

### General FP principles

Prefer:

- pure functions
- immutable data
- explicit data transformations
- discriminated unions
- exhaustive pattern matching
- composition
- explicit dependency boundaries
- typed errors
- referentially transparent domain logic when practical

Avoid unnecessary:

- mutable singleton state
- inheritance-heavy domain models
- large stateful classes
- service locator patterns
- implicit side effects
- throwing exceptions as normal domain control flow
- boolean-heavy APIs when a richer union type communicates intent better

### `ts-pattern`

Use `ts-pattern` when exhaustive matching improves clarity.

Example:

```ts
type GameCommand =
  | PlantCropCommand
  | HarvestCropCommand
  | SellGoodsCommand
  | BuyGoodsCommand

const result = match(command)
  .with({ type: "plant_crop" }, handlePlantCrop)
  .with({ type: "harvest_crop" }, handleHarvestCrop)
  .with({ type: "sell_goods" }, handleSellGoods)
  .with({ type: "buy_goods" }, handleBuyGoods)
  .exhaustive()
```

Prefer discriminated unions and exhaustive matching over sprawling `if`/`else` chains or class hierarchies.

### Effect

Use `effect` where it provides meaningful value, particularly for:

- typed failures
- dependency management
- repository/service abstractions
- asynchronous workflows
- retries
- structured concurrency
- configuration
- resource acquisition/release
- observability
- composition of backend workflows

For example, backend orchestration may eventually have a shape conceptually similar to:

```ts
const executeGameCommand = (command: GameCommand) =>
  Effect.gen(function* () {
    const farmRepository = yield* FarmRepository
    const clock = yield* GameClock

    const farm = yield* farmRepository.load(command.farmId)
    const now = yield* clock.now

    const nextFarm = yield* applyGameCommand(farm, command, now)

    yield* farmRepository.save(nextFarm)

    return nextFarm
  })
```

Do not use Effect mechanically for every tiny pure function.

A function such as:

```ts
calculateBarleyYield(...)
```

should remain a normal pure function if Effect adds no value.

The goal is functional architecture and explicit effects, not framework ceremony.

### Domain errors

Prefer typed errors, for example:

```ts
type HarvestError =
  | { _tag: "CropNotFound"; tileId: TileId }
  | { _tag: "CropNotReady"; tileId: TileId; readyAt: number }
  | { _tag: "InventoryFull" }
```

rather than generic:

```ts
throw new Error("Cannot harvest")
```

At application boundaries, these typed domain errors can be mapped to HTTP responses or UI states.

---

## 5. Repository Structure

The project should remain a single repository.

A recommended structure is:

```text
sumer-game/
├── package.json
├── vite.config.ts
├── wrangler.jsonc
├── tsconfig.json
├── .env.example
│
├── src/
│   ├── client/
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   │
│   │   ├── game/
│   │   │   ├── phaser/
│   │   │   │   ├── config.ts
│   │   │   │   ├── game.ts
│   │   │   │   └── scenes/
│   │   │   │       ├── BootScene.ts
│   │   │   │       └── FarmScene.ts
│   │   │   │
│   │   │   ├── rendering/
│   │   │   ├── input/
│   │   │   └── bridge/
│   │   │
│   │   ├── components/
│   │   ├── features/
│   │   │   ├── farm/
│   │   │   ├── market/
│   │   │   ├── inventory/
│   │   │   └── account/
│   │   │
│   │   ├── api/
│   │   └── styles/
│   │
│   └── server/
│       ├── index.ts
│       ├── routes/
│       ├── services/
│       ├── repositories/
│       ├── db/
│       ├── middleware/
│       └── env.ts
│
├── packages/
│   ├── game-core/
│   │   └── src/
│   │       ├── index.ts
│   │       ├── state.ts
│   │       ├── commands.ts
│   │       ├── crops.ts
│   │       ├── production.ts
│   │       ├── economy.ts
│   │       ├── market.ts
│   │       ├── occupations.ts
│   │       └── simulation.ts
│   │
│   ├── game-data/
│   │   └── src/
│   │       ├── crops.ts
│   │       ├── goods.ts
│   │       ├── recipes.ts
│   │       ├── buildings.ts
│   │       └── occupations.ts
│   │
│   ├── schemas/
│   │   └── src/
│   │       ├── commands.ts
│   │       ├── api.ts
│   │       └── entities.ts
│   │
│   └── platform/
│       └── src/
│           ├── index.ts
│           ├── storage.ts
│           ├── payments.ts
│           └── notifications.ts
│
└── tests/
    ├── game-core/
    └── integration/
```

This structure is a target, not a requirement to create empty folders immediately.

Prefer adding folders when they contain real code.

---

## 6. `game-core` Is the Most Important Boundary

`packages/game-core` should contain the rules of the game as framework-independent TypeScript.

It should know nothing about:

- React
- Phaser
- Hono
- Cloudflare Workers
- HTTP
- DOM
- Postgres
- Drizzle

It should consist primarily of:

- immutable domain values
- discriminated unions
- pure transformations
- explicit results/errors
- deterministic simulation logic

Example responsibilities:

```text
plantCrop
harvestCrop
buyGood
sellGood
startProduction
completeProduction
acceptContract
fulfillContract
calculatePrice
calculateYield
applyGameCommand
simulateElapsedTime
```

The backend imports `game-core`.

The frontend may import safe/shared pieces of `game-core` for prediction, UI, and display logic, but server validation remains authoritative for persistent economy/progression.

Keeping this boundary clean is a high-priority architectural rule.

---

## 7. `game-data`

Game configuration should generally be separated from rules.

Examples include:

- crop definitions
- good definitions
- recipes
- building definitions
- occupation starting configurations
- balance constants

Example:

```ts
export const crops = {
  barley: {
    growTimeMs: 5 * 60 * 1000,
    seedCost: 1,
    yieldMin: 3,
    yieldMax: 5,
  },

  flax: {
    growTimeMs: 15 * 60 * 1000,
    seedCost: 2,
    yieldMin: 2,
    yieldMax: 4,
  },
} as const
```

The purpose is to make balance changes easy and avoid spreading numerical constants throughout game logic.

---

## 8. Command-Oriented API

Prefer commands over a generic CRUD API for game actions.

Good:

```http
POST /api/game/action
```

Example body:

```json
{
  "type": "plant_crop",
  "tileId": "12:8",
  "cropType": "barley"
}
```

Other commands might include:

```text
harvest_crop
buy_good
sell_good
build_canal
build_structure
start_production
accept_contract
fulfill_contract
expand_property
```

The browser sends **player intentions**.

The browser should never authoritatively send state changes such as:

> set my silver to 500

Instead it sends:

> sell 20 barley at market X

The server validates the command and computes the resulting state.

Discriminated unions plus `ts-pattern` are a preferred way to model and dispatch commands.

---

## 9. Backend Request Flow

The intended request flow is:

```text
Player action
    ↓
React or Phaser
    ↓
POST /api/game/action
    ↓
Hono route
    ↓
application/service workflow
    ↓
load required state
    ↓
game-core
    ↓
validate + calculate next state
    ↓
Postgres transaction
    ↓
return updated snapshot/result
    ↓
React + Phaser update presentation
```

Hono route handlers should remain thin.

They should focus on:

- parsing
- authentication
- validation
- invoking application workflows
- mapping typed results/errors to HTTP

Game rules should not accumulate in route handlers.

---

## 10. Persistence Strategy

PostgreSQL is the planned source of truth.

For the MVP, it is acceptable to start with a relatively coarse farm/household state representation, potentially using JSONB, instead of prematurely normalizing every entity.

For example:

```text
users
-----
id
email
created_at

households
----------
id
user_id
state jsonb
version integer
created_at
updated_at
```

Normalization can be introduced when there is a concrete need for:

- querying
- analytics
- performance
- integrity
- cross-player systems

Do not create dozens of relational tables solely because they may be useful one day.

---

## 11. Server Authority

Persistent economy and progression are server-authoritative.

The server owns:

- current time
- inventory changes
- currency changes
- market transactions
- contract completion
- production completion
- progression
- authoritative crop readiness

Never trust a client-supplied current time for economic actions.

For timed systems, prefer timestamps.

Example:

```ts
type PlantedCrop = {
  cropType: CropType
  plantedAt: number
  harvestAt: number
}
```

To determine readiness:

```ts
const ready = now >= crop.harvestAt
```

The server should not continuously tick every crop.

---

## 12. Lazy Simulation

Do not build an always-running simulation process for every player's household.

Prefer lazy/time-based simulation.

Example:

```text
crop planted at 10:00
harvestAt = 10:30

player returns at 14:00

server compares:
14:00 >= 10:30

crop is ready
```

This principle should also guide:

- workshop production
- contracts
- merchant journeys
- building construction
- similar asynchronous systems

Background queues should be introduced only when a real use case requires them.

Potential later uses:

- notifications
- daily events
- analytics aggregation
- leaderboard updates
- scheduled live events

Do not add Redis, Kafka, RabbitMQ, or a job system to the MVP without a demonstrated need.

---

## 13. Concurrency and Transactions

Economic actions must be transactional.

For example, buying a building should atomically:

1. validate the household has enough resources
2. deduct resources
3. place/add the building
4. record relevant transaction data
5. commit

Avoid multi-request sequences where one request spends money and another separately grants the item.

Use optimistic concurrency/versioning on mutable household/farm state when appropriate.

Example:

```text
household.version = 42
```

Client command can include the version it observed.

The server updates only if the current version still matches.

This helps prevent duplication or stale writes caused by:

- multiple tabs
- multiple devices
- retries
- race conditions

---

## 14. Core Game Direction

The game is not intended to be:

```text
login
→ harvest
→ replant
→ leave
```

The desired loop is closer to:

```text
return to household
→ inspect completed production
→ harvest / collect goods
→ inspect market conditions
→ inspect contracts and buyers
→ decide what to consume, store, process, or sell
→ acquire needed inputs
→ invest in productive capacity
→ plan future production
→ leave with an economic goal in progress
```

The player should leave thinking something like:

> When I return, the beer will be ready and I can fulfill the tavern contract.

rather than simply:

> My timers will be done.

---

## 15. Marketplace Is a Core System

The marketplace should not be a fixed-price vending machine.

Avoid a simplistic model such as:

```text
Barley → always sell for 2 coins
Beer → always sell for 5 coins
```

The marketplace should eventually include:

- changing supply and demand
- different buyers
- contracts
- events
- imported goods
- local scarcity
- storage decisions
- processing opportunities
- reputation
- potentially multiple markets/locations

Important buyer categories may include:

- households
- taverns
- craftspeople
- temples
- palace/government institutions
- traveling merchants/caravans

Market movement should be understandable rather than pure random noise.

For example:

```text
BARLEY +18%

Temple preparations for the New Year festival
have increased local demand.
```

---

## 16. Goods Should Have Competing Uses

Goods should often have several meaningful destinations.

Example:

```text
Barley
├── household food
├── seed
├── immediate sale
├── storage
├── brewing
└── livestock feed
```

This creates economic decisions.

Processing should create production chains.

Examples:

```text
barley → beer

wool → yarn → cloth → garments

flax → linen

clay → bricks / jars / tablets

reeds → baskets / mats / boats
```

Do not implement all of these immediately.

The important design principle is that downstream uses make goods interesting.

---

## 17. Buying Is as Important as Selling

The economy should be circular.

Players should need inputs to expand.

Potential inputs include:

- seeds
- tools
- timber
- reeds
- bricks
- animals
- labor
- land
- storage
- boats
- imported materials

Historically scarce/imported materials such as timber, copper, and stone are especially useful game-design resources because they force participation in trade.

---

## 18. Starting Occupations

Initial target occupations:

- Farmer
- Brewer
- Merchant

They do not need symmetrical starting conditions.

They can begin with different forms of capital.

### Farmer

Possible starting assets:

- small leased plot
- barley seed
- simple tools
- irrigation access

Early loop:

```text
irrigate
→ plant
→ harvest
→ decide between consumption / seed / market
→ expand
```

### Brewer

Possible starting assets:

- household brewing vessels
- initial barley
- small storage area
- basic recipe knowledge

Early loop:

```text
buy/source barley
→ brew
→ choose buyer
→ fulfill contract
→ reinvest in capacity
```

### Merchant

Possible starting assets:

- modest silver
- pack animal
- small stock of goods
- market access

Early loop:

```text
inspect prices
→ buy
→ transport
→ sell
→ accept delivery opportunity
→ grow working capital
```

Starting occupation should be presented as a starting path, not a permanent class.

Players should eventually diversify.

Avoid hardcoding identity as:

```ts
player.profession = "brewer"
```

Long-term identity may instead emerge from:

- skills
- reputation
- owned productive assets
- actual economic behavior

---

## 19. Development Philosophy

Build a vertical slice before building a content catalog.

Do not begin by defining:

- dozens of crops
- dozens of professions
- hundreds of items
- large inheritance hierarchies
- extensive character simulations
- a complete Sumerian economy

The first useful vertical slice should be deliberately small.

Suggested first loop:

```text
one small map
one farmer
one crop: barley
one canal
one buyer
one market transaction
one useful upgrade
```

Playable flow:

```text
irrigate
→ plant barley
→ wait briefly / accelerate time
→ harvest
→ sell at market
→ buy an upgrade
→ return to farm
```

If this is not satisfying, more content will not solve the underlying problem.

---

## 20. Suggested Development Milestones

### Milestone 1 — world interaction

- Phaser boots
- map renders
- camera works
- tile selection works
- placeholder graphics are acceptable

### Milestone 2 — barley loop

- plant
- grow
- harvest
- inventory

### Milestone 3 — basic market

- market React UI
- sell barley
- buy seeds/tools
- silver

At this point there should be a minimal actual game.

### Milestone 4 — meaningful economy

- variable price
- one NPC contract
- storage decision

Test whether saving goods versus immediate sale is interesting.

### Milestone 5 — processing

Introduce one recipe:

```text
barley → beer
```

Add:

- placeholder brewery
- production time
- tavern/buyer
- processed good economics

### Milestone 6 — merchant gameplay

Introduce:

- second market or trading destination
- different price conditions
- transport cost/time
- arbitrage/trade opportunity

Only after this milestone should the farmer/brewer/merchant starting paths be formalized.

### Milestone 7 — backend persistence

Add:

- Hono API
- Cloudflare Worker runtime
- Postgres
- anonymous account
- server authority
- save/load

### Milestone 8 — cohesive art/audio

Begin scaling production-quality assets only after visual and technical conventions are stable.

### Milestone 9 — onboarding

Build the occupation selection/onboarding experience only once those loops actually exist.

---

## 21. Art Strategy

Do not create a large sprite library before gameplay stabilizes.

Use three art stages.

### Stage 1 — programmer art

Use:

- rectangles
- simple icons
- temporary assets

The goal is interaction, not appearance.

### Stage 2 — visual style prototype

Create only enough polished assets to establish:

- perspective
- camera
- tile dimensions
- sprite dimensions
- palette
- animation style
- visual density

Representative assets might include:

- one character
- barley crop stages
- one building
- dirt tile
- water/canal tile
- one market stall

### Stage 3 — production assets

Only after conventions are stable should a larger asset pipeline begin.

Avoid creating dozens of assets that later need to be redone because tile size, perspective, or art direction changed.

---

## 22. Character Simulation

Do not build a deep character simulation until characters have gameplay responsibilities that justify it.

Decorative workers can initially be presentation only.

For example:

```text
game action succeeds
→ Phaser animates a worker walking to the field
```

The economic simulation should not need to wait for the visual worker to finish walking.

**Golden rule — production never waits for animations.** Submit and persist the
production intention immediately on player confirmation, validating and reserving
ingredients atomically. The server schedules any preparation/travel allowance,
production start and completion. Animation callbacks must never be required to
start production or advance its economic phases. A hidden tab, closed browser,
reload or slow frame rate cannot delay a saved job. On return, reconcile elapsed
server time instead of replaying preparation as a prerequisite. Test both absence
during preparation and absence spanning completion, including duplicate requests.

Avoid prematurely modeling:

- hunger
- morale
- family
- relationships
- religion
- health
- detailed schedules
- personality traits

unless those systems become actual gameplay.

---

## 23. Debug Tools

Build developer/debug controls early.

Useful controls include:

```text
+100 silver
+100 barley
set time speed: 1x / 10x / 100x
mature all crops
spike barley price
crash barley price
complete production
reset household
```

Simulation/economy games are much easier to develop when time and resources can be manipulated quickly.

---

## 24. Testing Priorities

Unit-test economic and domain rules heavily.

High-priority areas:

- money
- inventory
- crop growth
- yield
- market transactions
- production recipes
- contracts
- storage
- version/concurrency behavior
- illegal state transitions

Because `game-core` is intended to be pure TypeScript, most of these tests should not require:

- browser
- React
- Phaser
- network
- database

Use deterministic inputs, including an explicit `now`, rather than reading global time inside pure domain functions.

---

## 25. Authentication

For the eventual public game, avoid forcing registration before first play if possible.

Preferred conceptual flow:

```text
visitor opens game
→ anonymous household created
→ player starts immediately
→ player can later claim/save account
```

Potential later account methods:

- email magic link
- Google
- Apple

The goal is minimal onboarding friction.

---

## 26. PWA and Mobile Design

The browser version should eventually support PWA installation.

From early development:

- test desktop and mobile widths
- use responsive React layouts
- avoid hover-only controls
- keep buttons/touch targets usable on phones
- design Phaser camera/viewport logic for varying screen dimensions
- do not assume fixed 1280×720 gameplay

The future Capacitor app should reuse the same frontend and core game logic.

---

## 27. Platform Abstraction

Eventually introduce a `platform` package/interface layer for capabilities that differ between web and native.

Conceptually:

```ts
interface PlatformServices {
  storage: StorageService
  notifications: NotificationService
  payments: PaymentService
  haptics: HapticsService
}
```

Possible implementations:

```text
WebPlatformServices
CapacitorPlatformServices
```

Do not spread platform detection throughout domain code.

---

## 28. Sass

Sass is supported through Vite.

The project uses or may use:

```bash
npm install -D sass
```

Recommended styling split:

### Global SCSS

Use for:

- reset/base styles
- typography
- design tokens
- common layout
- shared utility rules

### SCSS modules

Use for component-scoped React styles such as:

- marketplace panels
- inventory UI
- HUD
- dialogs

Prefer CSS custom properties for values that may change dynamically at runtime, while Sass variables can organize compile-time design values.

---

## 29. Things Not to Build in the First MVP

Avoid:

- combat
- PvP
- guilds
- player-to-player trading
- giant world maps
- procedural world generation
- multiplayer world simulation
- detailed NPC family simulation
- deep religion simulation
- factions/politics
- dynasties
- detailed weather simulation
- elaborate crafting trees
- premium currency systems
- native mobile app packaging
- Steam packaging
- large localization infrastructure

These may become appropriate later.

They should not delay proving the core economic experience.

---

## 30. Architectural Rules for Codex

When suggesting or generating code, Codex should follow these priorities:

1. Favor functional programming patterns.
2. Prefer immutable data and pure transformations in domain logic.
3. Use discriminated unions for domain variants and commands.
4. Use `ts-pattern` for clear exhaustive pattern matching when useful.
5. Use `effect` intentionally for typed effects, services, errors, resources, and async workflows.
6. Do not force Effect into trivial pure calculations.
7. Prefer composition over inheritance.
8. Keep `game-core` independent from frameworks and infrastructure.
9. Keep Hono route handlers thin.
10. Keep React responsible for application UI and Phaser responsible for the world.
11. Treat the server as authoritative for persistent economy/progression.
12. Model player actions as commands rather than client-authored state mutation.
13. Prefer timestamps/lazy simulation over continuous ticking.
14. Use transactions for economic mutations.
15. Avoid premature abstraction and speculative systems.
16. Build the smallest playable vertical slice before broad content.
17. Use placeholder art until gameplay and asset conventions stabilize.
18. Avoid introducing infrastructure such as Redis, queues, WebSockets, or microservices until a concrete requirement exists.
19. Keep future Capacitor/mobile portability in mind.
20. When multiple designs are viable, prefer the simpler design that preserves these boundaries.

---

## 31. Current Immediate Target

The immediate development goal should be a small local vertical slice, not the entire game.

Suggested target:

```text
React + Phaser boots
→ one small farm map
→ irrigation/canal interaction
→ one crop: barley
→ planting and harvesting
→ inventory
→ React marketplace panel
→ one buyer
→ sell barley
→ receive silver
→ buy one useful upgrade
```

Use placeholder graphics.

Persistence can initially be local.

The backend/database should be introduced once this loop demonstrates that it is worth preserving.

---

## 32. Guiding Product Principle

The long-term differentiator is not the number of crops or buildings.

It is the quality of the economic decisions.

The economy should repeatedly create choices such as:

- consume or sell?
- sell now or store?
- sell raw material or process it?
- fulfill a contract or use the goods elsewhere?
- produce what is easy or what the market currently needs?
- spend capital on inventory or productive capacity?
- specialize or vertically integrate?

Farming provides raw production.

Processing creates added value.

Commerce connects the economy.

The marketplace should be one of the primary engines of player decision-making and long-term engagement.

## 33. Popup layout convention

Contextual action popups show only actions available now for the clicked tile/item.
Omit unavailable buttons instead of disabling them, and omit their blocker text.
Apply this rule to all new and revised popups. Keep server validation and in-flight
duplicate-submission guards. This supersedes older disabled-action conventions
for popups. Existing non-isometric popup migrations can follow when those views
are revised; this change does not remove any underlying gameplay restrictions.
Tile/item popups should have a visible arrow pointing to their selected target.
Keep the arrow outside any scrolling/clipping content container.
Explicit exception: when the farmer carries barley and both granary and farm
storage are full, retain a disabled `No storage available` button in his popup.
Another explicit exception: a completed mill without enough stored barley shows
one disabled `You don't have enough barley` button instead of its recipe actions.

Always place all informational text, resource counts, status messages, and alerts
above the action buttons. Action buttons must be the last elements at the bottom
of a popup; never render explanatory text after them. Reorder actions only within
this bottom action section (for example, prioritize delivering carried water).

Item/action popups must be no wider than six ground tiles, including padding
and borders. Derive this cap from `TILE_SIZE`, shrink it to fit narrow viewports,
and wrap descriptions and button labels. Reserve space for the close button when
titles wrap. Keep the same title font size across popups; allow whole header items
to wrap on narrow screens rather than shrinking individual titles or splitting
cuneiform labels. This cap does not apply to full dialogs such as markets or farm levels.

## 34. Build drawer convention

Group the isometric catalogue in a Radix Accordion: Available, Already built,
and Future unlocks. Only Available starts open when it contains buildings;
otherwise only Already built starts open. Unlocked buildings remain in Available
when missing materials or when the farmer is busy; existing construction sites
count as already built. Keep each group in unlock-level order and let the player
expand or collapse sections independently.
Already built cards show only the building image, name and description. Omit
dimensions, construction time, material requirements, status and action buttons.
Future unlock cards also omit dimensions, construction time and materials, but
retain the disabled `Unlock at level [level]` button.

List buildings in unlock-level order. Each entry shows its sprite and name,
then footprint, construction time and required materials, then its description,
and finally its build button.

In the isometric catalogue, show construction requirements as compact visual
rows: material icon, name, available/required quantity and horizontal progress.
Place footprint and building time above those rows. Use the full card width
inside the existing drawer/accordion bounds; do not widen the drawer. Clamp
progress fills at 100% while retaining the actual available quantity. Reuse the
same inventory eligibility as construction, including dropped reeds/clay but
excluding carried materials.
Do not repeat material shortages as Gather/Buy reminders below these rows.
Keep material validation on Build buttons; only non-material availability status
(such as occupied farmer or full hands) needs an additional message.

Level-locked building buttons use exactly `Unlock at level [level]`, including
future buildings. Use the relevant upgrade level for additional buildings (for
example, level 8 for the warehouse). Once unlocked, use `Build [building]`,
even when disabled for missing materials or farmer availability; explain those
blockers above the button. Do not imply an attained level is still locked.
Keep material counts and any availability explanations above the button rather
than substituting them for the standard disabled label. This is a wording rule;
retain material, farmer-availability and building-limit validation.

## 35. Building road access

Every player-built building requires cardinal adjacency to an existing, completed
road connected to the main road, with a free loading tile. Apply this by default
to future buildings too; exceptions require an explicit user decision. Share the
rule between placement previews and authoritative server validation. An invalid
placement must show a red footprint and sprite, including when road access is
missing even though the ground tiles are empty.

Approved isometric placement presentation (2026-10-11): use the granary preview
as the baseline for all building placement. Show the full tile footprint and a
semi-transparent building ghost, both green when valid and red when invalid;
mark the valid loading tile in yellow. Move the preview with the pointer or a
ground-projected tap, preserve camera pan/zoom, and provide cancellation/Escape.
Use a subtle opacity pulse, respecting reduced-motion preferences. Keep the
approved sprite scale/anchor aligned with the final building rendering.
The temporary toolbar test has been removed. Retained mock code bypasses economic
gates for spatial testing only: real Build actions must restore level, ownership,
materials, farmer availability and server validation before committing construction.
The granary now connects this preview to Manage → Build with a separate confirmation
and the existing authoritative build_granary command. Construction deadlines are
persisted immediately; walking and work animations never gate completion.

## 36. Minimal player-facing text

Walking characters must use foot-position-based isometric depth, including every
farmer carrying/working-travel variant and other walking characters. They pass
behind buildings and use the normal walking farmer's yellow occlusion arrow when
hidden. Never force a walking character above all building depths to avoid corner
overlap; preserve occlusion and use the marker instead. Reuse this rule for all
new character sprites and animations.

Always represent date palms in UI icons with the full-grown tree
(`date-palms/date-palm-isometric-empty.png`), including planting, tending,
confirmation and work-progress panels. Sapling artwork is reserved for the actual
growth stage on the map. Quantities of dates retain the date-basket icon.

The default Destroy building icon is `BuildingActionIcon` with `kind="destroy"`:
two copies of the pickaxe in a 36px box, one mirrored, each rotated 18 degrees,
scaled to 0.9 and shifted 4px inward to cross at mid-handle. Preserve these approved
settings. Icon buttons use left-aligned text, centered vertical alignment and a
12px gap. Applied to mill, brewery and bread oven so far; extend other building UI only when requested.

Use `brewery/brewers-groats-icon.png` for groats quantity UI (inventory,
market previews, ingredient requirements and carried counts). Flour keeps its
flour-bag icon. Do not replace mill output bags or carrying/work animation artwork.

The isometric farm and warehouse popups preserve their titles and level badges and display local
inventory as a four-column visual grid (two columns on narrow screens): existing
36px item artwork, name with quantity/capacity beside it, and storage progress below.
Both inventory popups are 560px wide, capped to the viewport minus 24px; other popup widths are
unchanged. Reuse the existing
farm/warehouse capacity rules; clamp bars, not quantities. Inventory rows include
persisted `locations` keyed by `farm` or building ID for processed goods, materials
and dates. `quantity` is their combined estate total; update both atomically through
`setStoredQuantity`. Never infer local quantities from warehouse capacity or silently
redistribute stock when buildings are added. Barley retains its separate farm
inventory and building `storedBarley` fields. Migrate legacy shared goods once,
farm-first with overflow preserved in the completed warehouse.
Keep consistent 20px content padding without trailing grid or empty-action gaps.
Legacy popup tables retain their layout unless explicitly approved.

Market trade previews use side-by-side Current and After trade resource/currency
blocks and labelled minus/input/plus quantity controls with compact unit-price
panels to their right (wrapping on narrow screens). Player-buy listings retain
their separate per-seller unit-price panels.
Reuse these for every NPC resource and player listing. Listing creation shows
After listing: goods reserved, no immediate proceeds. Never use a slash between
resource quantities and shekel balances. Preserve all economic validation.

When the user requests a UI change in one component, inspect other components
with similar UI and ask whether they want the same change applied there too.
Do not automatically expand the requested scope. If shared code would change
other interfaces, flag those affected interfaces and confirm before applying
the broader change. The explicitly requested component can proceed independently
when practical.

In every building popup, “Destroy the building” must always be the last action
button. Place production, storage, offerings and upgrade controls before it.
Apply this ordering to all existing and future building popups; preserve the
existing rules that hide demolition when it is unavailable.

Keep interface text to a minimum. Prefer concise labels, quantities, visual states,
and short contextual button messages over persistent explanations. Explain detailed
rules and their rationale in the game rules, not in every gameplay popup. A blocked
barley sale uses “You must keep 1 barley in your farm” on its disabled confirmation
button, without adding a paragraph to the market card.

Farmer sprite rendering has a player-approved baseline and a reversible sharpening
trial documented in `docs/farmer-rendering.md`. Preserve that baseline when tuning
artwork; do not replace it with direct full-resolution texture minification.

Cross-view artwork consistency is the default: the same item must use the same
approved sharpening, texture preparation resolution, smoothing and filtering in
the farm, neighbourhood, market and home interior. Reuse the prepared texture
when views share a Phaser texture manager; for separate renderers, reuse the same
preparation helper and configuration. Do not load raw full-resolution artwork or
introduce view-specific sharpening for an item that already has an approved
prepared texture. Display size may follow the scene's scale, but its rendering
style must remain consistent. Any necessary exception needs explicit visual
review and approval; centralize settings so future adjustments apply everywhere.

## 37. Dropped-item positioning

All dropped ground items use the approved barley/reed/clay position: project their
owning tile centre and use sprite origin (0.5, 0.71875), shared through
`GROUND_ITEM_ORIGIN` in `isometricFarm.ts`. Apply this default to future goods too.
Preserve owning-tile hit testing. Do not apply this anchor to carried items,
characters, crops or buildings. New artwork should be framed to match this baseline.
Date palms use their own `DATE_PALM_ORIGIN` (0.5, 120/128), placing the trunk
base at the projected tile centre in all growth stages and the harvesting preview.
Keep their 100px display size; barley and worker anchors remain unchanged.
Palm textures are prepared at 256px with 0.25 RGB sharpening and smooth filtering;
preserve transparent edges, shared source bounds and the trunk-base origin.

## 38. Flat-to-isometric migration parity

Approved production exception: mill, bread oven and brewery output is capped at
six finished items per producer using shared `productionOutputFits` in UI and
server start validation. Mill flour/groats share the cap, including donkey work.
Never discard legacy excess; block until the next entire batch fits. Recipes
and mill estate-storage reservations are unchanged. Output-cap blockers use a
disabled `Store finished goods to make room` button (popup visibility exception).

When migrating an existing flat-map feature, preserve its settings and behaviour
exactly unless the player explicitly requests a change. Inspect and reuse the
existing implementation and shared helpers rather than inventing new defaults.
Adapt coordinates to the isometric projection, preserving the same logical tile
placement, timings, quantities and interactions. Retain explicitly approved
isometric artwork, anchors and rendering settings. Finished building goods use
the shared `buildingOutputTile` placement inside the lower-left footprint tile,
not a decorative offset outside the building. Approved exception: bread baskets
and mill output use the nearest connected-road B/C rule in section 40.

## 39. Approved isometric shadow baseline

The player approved the morning/evening building silhouettes and midday contact
ovals on 2026-10-15. Reuse `shadowLayer.ts`, `buildingShadows.ts` and the pure
`buildingShadowProjection.ts` helpers for future buildings; do not retune existing
buildings when adding one. This is cosmetic only, with no sprite relighting or
effect on server time, economy or production.

Use device-local time: daylight 08:00–20:00, high sun 14:00, half-hour dawn/dusk
fades. Preserve the current brown-grey colour (#504739), opacity (0.10 night to
0.20 daylight), ground clipping and below-artwork depth. Characters and small
items use the existing narrow-feathered ovals.

Buildings use alpha-derived morning/evening silhouettes. Anchor to visible
ground contact, never transparent canvas margins or the lowest foreground prop.
For isometric corners, use the per-column base contour so matching corners stay
attached (farmhouse/market baseline). Otherwise calibrate an artwork-specific
contact row (approved active oven: 0.76). The idle oven without sack/bowl uses
its per-column base contour for evening corner alignment, not the old fixed row.
Preserve source framing, sprite scale and origin.
At 14:00 use a shallow oval sized to visible artwork, with six-world-pixel side
and southern margins; blend smoothly between 11:00 and 17:00. Keep the existing
morning and evening settings unchanged. Night retains faint contact shadows.

Register new building images with `addBuilding`; composite buildings register
only intended casting parts. Cache pixel analysis, respect visibility/alpha,
release generated textures on redraw/shutdown, and do not upload them every frame.
Verify all time presets, ground corners, map-edge clipping, construction opacity
and active/idle visibility before requesting player approval. The temporary
Shadows time selector has been removed after visual approval.
The mill casts from its body and idle bags only, excluding bowl and lever.
Its midday and evening settings are approved. Its morning uses simple ellipses
with the shared sun-length scale and visible artwork height (excluding transparent
padding). Preserve the approved settings for other buildings.

## 40. Building work animation footprint

All isometric in-world action progress bars share `ACTION_PROGRESS` and
`drawActionProgress`: 52×7 logical pixels, 2px inset, brown track and gold fill.
Reuse these for mill, oven, brewery, construction and road/canal work; preserve
road, canal and crop-work anchors. Building production and construction bars sit
above the visible building artwork with an eight-world-pixel gap, on a dedicated
overlay depth above world sprites. Keep the whole bar within the camera viewport
with an eight-screen-pixel margin as the player pans, zooms or resizes. Hide bars
for fully offscreen buildings rather than pinning them to the edge. Reuse
`drawBuildingProgress` for every building work bar.
Exception: BarleyWorkProgress retains the approved round
meter in the lower container for sowing and harvesting, with percentage inside
and the field counter beside it. Status meters and
material-availability bars are separate UI elements, not action timers.

### Progress-bar direction standard

All horizontal progress bars fill from left to right. Timed action and effect
bars (including shrine blessings) start empty and increase from 0% to 100% as
elapsed time increases; do not drain them to represent remaining time. Show time
remaining separately as a countdown above the bar. Apply this consistently to
popups, drawers and in-world indicators, using saved timestamps for timed progress.
Storage and material-availability meters also fill from the left, but represent
current quantity rather than elapsed time and may decrease when stock is used.
Preserve the approved circular indicators for sowing and harvesting.

Keep workers and their tools within the building's 2×2 footprint as far as
possible, preserving normal character proportions and avoiding neighbouring
buildings. Active/idle bases must share framing, scale and position.
The bread oven uses its saved production job: two push/pull strokes
over three seconds followed by a 2.2-second rest, gentle orange glow and three
staggered white wisps. Its progress bar follows server start/completion timestamps.
The table and progress bar share the real batch duration: two doughs
in the first third, one in the second third, and empty during the final third.
Completion restores the idle oven, releases the farmer and displays saved bread.
The paddle loop never resets batch progress.
The oven worker uses an external filter mask with the main camera in WebGL;
only the Canvas renderer uses a geometry mask. Preserve the world-space paddle
clipping shape, and destroy the worker's filter before destroying its mask source.
Table frames share 512px framing, 128px preparation and 62px display size, anchored at oven +(22,9).
The active table is lowered to match the idle table and clear the finished basket.
Reduced motion holds the resting pose and steady glow without smoke.
The baking worker's full-frame texture is prepared at 140px with 0.15 RGB
sharpening for its 70px display width; keep alpha and shared pose alignment.
The working pose is lowered two world pixels and shifted two world pixels left
from the first trial, keeping its scale and the oven's mask fixed. White smoke
peaks at 42% opacity, with unchanged size, count and speed.
Hidden-tab time is reconciled from the saved job. Objects/masks are cleaned up on redraw and shutdown.
Resolve active building textures before rendering daylight shadows, including
the first frame after periodic redraw, to avoid flashing the idle silhouette.
The baking worker uses the regular farmer's 23×48 shadow profile in the
shared daylight layer, anchored at his feet (oven offset -44,-21). It is visible
only with the working farmer, including pauses, and follows the same time preset.
Saved pending bread uses `isometricOutputPosition` and `GROUND_ITEM_ORIGIN`, at 64px
with shared storage-chip styling. It is selectable with a warm yellow outline
and Store action, and remains below the farmer and dog.
For 2×2 footprint discussions, A is upper left (origin), B lower left (row+1),
C upper right (column+1), D lower right (column+1,row+1). Compare B/C using squared
grid distance to completed, connected roads cardinally adjacent to the footprint.
Equal distances prefer proximity to valid saved loading access, then B. Use the
same chosen road for basket pickup; do not mutate the saved construction/supply
loading tile. No connected road falls back to B with no pickup route. Preserve
the approved within-tile offset/origin. Mill output uses this same shared
`roadsideOutputPlacement` helper for artwork, selection and collection. While
finished flour/groats bags occupy C and the mill is inactive, hide its decorative
barley bags and bowl. Restore them when the output is collected or moves to B;
keep active milling props unchanged. Hidden bags must not cast a shadow.
Submit start_baking immediately, reserving flour and saving the server-planned
supply route. Render that route with empty-handed then flour-carrying frames.
Never dispatch production commands from animation callbacks. Finished bread uses
the existing production_delivery pickup/store flow; interrupted deliveries remain
persisted and resumable. No baking preview button or accelerated timer remains.

The brewery courtyard uses the new
`brewery-left-bottom-shell.png` and up to two copies of `brewery-left-bottom-jar.png`.
`breweryLayout.ts` composes them once at texture preparation, repainting the low
foreground wall over the vessels. Keep the existing 150px building scale and
anchor, selection and shadow pipeline. The brewery shadow samples the new courtyard/vessel
composite and uses its per-column base contour for evening alignment; the old
roofed brewery's fixed 0.79 contact row is retired. Morning alone uses the current
farmhouse silhouette, uniformly scaled to the brewery's visible artwork width
and aligned to its ground-contact baseline, then shifted 4 world pixels upward
at the 150px brewery scale to tuck under the vessels. Use the farmhouse's exact shared
projection settings, opacity and blend into midday; no visible proxy building
is created. The custom rear-wall polygon trial has been removed. Preserve the approved
midday oval, evening contour and night settings; the foreground wall overlay is not
a separate shadow caster. Vessel count follows the current `brewingVessels`
inventory exactly, clamped to 0–2; never count packaging jars or finished beer.
The first vessel occupies the approved left position; the second occupies the
right position. Precompute all three counts for both shells and select on snapshot
updates, including market purchases/reloads, without uploading textures each frame.
Foam and worker placement follow visible vessels. This is presentation only;
construction retains permanent equipment in inventory and brewing gates are unchanged.
The brewing animation supports eight seconds of planted-foot
stirring (three seconds moving, one second resting, twice), then hides the working
worker and runs staggered cream foam caps. Its toolbar test control has been removed. The worker
uses shared crop bounds and the normal 64px farmer tile/56px body height; no
frame-specific resizing. During saved preparation the real farmer is occupied;
his walking sprite is replaced by the working sprite while stirring. The stool raises his feet onto the existing stool sprite beside
the selected vessel. The approved left-vessel preset is preserved in
`BREWING_WORK_PLACEMENTS.left`: stool x=-30, farmer x=-27, seat y=-64,
ground y=-40, stool size=40, relative to the brewery anchor. Production
uses the right vessel, translating both sprites and their shadow +31.5px in x
and +8px in y. Keep their scales, origins and relative alignment unchanged.
Both stool and worker render above the jars; do not repaint
the jar's front body over them. The worker renders above the stool.
During preparation, a shell-only front-right wall overlay renders above the
stool but below the farmer, hiding overlapping stool legs behind the masonry.
It shares the brewery's exact scale/origin and does not cast a duplicate shadow.
The thicker stirring shaft is now part of the replacement farmer sprites.
The temporary Phaser shaft overlay and its per-frame coordinates were removed.
The stool and worker disappear together after preparation. Their shared shadow
remains anchored to the ground, not the elevated feet.
All animation phases sample server-owned timestamps in `production.brewing`.
Submit `brewery_supply/start_brewing` immediately; atomically reserve groats, water
and packaging jars, save the farm-supply journey, arrival, fermentation start
(arrival + eight seconds), and completion. `beerReadyAt` matches completion for
the existing exactly-once lifecycle/porter settlement. The farmer is locked only
until fermentation starts. Reloads and hidden tabs never postpone any phase.
Reduced motion holds the rest pose and steady foam. Presentation objects are
disposed on redraw/shutdown and the worker uses the shared farmer shadow.
The temporary brewery orientation toolbar control and its state/scene entry point
have been removed. Real construction retains the shared footprint preview. On every move,
use the candidate loading tile: B selects the left/bottom shell, C the right/top
shell. Brewery access is an exception to nearest-road output selection: whenever
any eligible connected loading road supports B, prefer it and the detailed original
shell over C. Shared `findLoadingTile` enforces this in the preview and server
construction, excluding reserved/occupied access and unfinished/disconnected roads.
`breweryLoadingCorner` determines B/C by distance to the two output corners.
Respect the selected saved loading tile for orientation; no road defaults to B.
This gives the original shell north of the main road and the second shell south.
Built breweries also select their shell from saved loading access and use the same
inventory-driven vessel composition, with a shell-specific foreground wall mask. Finished beer
uses that orientation's B/C corner, the shared chip/outline, and `production_delivery`
pickup/store flow. Deliveries resume from the farmer/farm popup and use estate
storage capacity. Reuse the existing beer-jars asset for output and carrying;
groat supply uses the approved flour-bag carrying frames. River collection and
brewery water/jar supply controls preserve the existing recipe and capacities.
Production is now playable.

## Transparent building selection

Manually transparent buildings must use their ground footprint for selection,
never their sprite silhouette or rectangular image bounds. The farmhouse trial
uses a separate 2×2 isometric diamond input zone and no input on the faded image.
Keep roads, items and other buildings outside that footprint selectable through
its upper artwork. Reuse this rule when extending the eye toggle to more buildings.

The clickable footprint has a faint yellow fill and thin yellow outline, brighter
on hover. Draw it on the ground layer and reuse the exact input polygon. Remove
it with the transparency state; it must not cover neighbouring objects.

## Estate level icon standard

Discuss and approve a top-bar icon whenever planning a new estate level. Reuse
existing artwork for an item, building or animal unlocked or upgraded at that
level. Record the selection in `game-progression.md` and update `FarmLevelIcon.tsx`.
The production icon follows the saved level; it must not cycle through previews.

## Concurrent milling jobs

Use `game-data/millingJobs.ts` selectors for building, worker, reservation and
completion checks. `farm.milling` retains the original saved-job format; when
a farmer starts a second mill while a donkey is working, the donkey job moves
to `production.donkeyMilling` and the farmer job uses `farm.milling`. Both are
server-timed jobs. Never test the original slot alone to infer whether a mill
or donkey is busy. The farmer is required during either job’s preparation.

## Player rules page

`/rules` is a standalone React entry, loaded independently of the game. Rules
links open a separate tab and use stable section anchors from
`src/client/features/rules/links.ts`. Add a matching contextual link when adding
a popup. Keep player guide copy in `features/rules/guide.ts` aligned with root
`game-rules.md`; derive numeric tables from game-data where practical. No
Phaser scene, game identity or simulation polling should start on this page.

## House interior layout review

HomeInterior is an independent full-viewport React view with Radix focus containment, Escape/Back navigation, fixed centred camera and button-controlled zoom, using the courtyard-empty artwork. Entry is from the farmhouse popup and HomeDrawer Interior tab. It leaves the farm mounted and simulation intact. The view lazily mounts HomeInteriorScene for local click-to-walk movement, reusing the approved farmer walking frames and texture sharpening. interiorNavigation registers floor polygons to the artwork and routes through doorways; wall layers occlude the actor according to which side he occupies. Clicks redirect movement, dragging never pans, and closing destroys the interior renderer. No inventory or server changes are made. The interior footprint is independent of the exterior 2×2 building. The furnished courtyard-interior.png is retained as reference. Separate furniture assets live in home-interior/furniture; they are not placed or added to player inventory yet. Approval sequence: empty shell and furniture, then click-to-walk farmer, then furniture placement, then object interactions; obtain user approval at each step. Movement starts at the entrance on each visit and does not persist or change the outdoor farmer position. Furniture placement is now implemented; object interactions remain deferred until placement is approved.

Home entry reuses the approved sleep doorway approach and fade before opening the interior. This is a local presentation transition, not a sleep command or production prerequisite. Busy farmers must finish their work first; already sleeping farmers can open the interior directly.

Back to farm (including Escape) completes a local route to INTERIOR_ENTRY before unmounting the interior, then reuses the sleep exit fade outside. Repeat exit requests and click-to-walk redirection are ignored during this transition. Loading failures still allow immediate exit. Existing server sleep sessions are not changed by a house visit.

The home interior sits on a decorative ground-tile diamond with the outdoor earth-edge palette and soft shadow, sparse grass and side bushes. The platform is not walkable. Fit prioritizes the house with a small margin, allowing decorative ground corners and plants to crop at the viewport edges; mouse/touch dragging never moves the camera.

Interior furniture uses the shared pure `game-core/home` navigation and placement checks, with artwork/UI in `client/game/home`. Fixed free starter inventory: one sleeping mat, stool and table, two baskets, one large plain clay jar and two small clay bowls; no bed. Each basket has a distinct saved key; placements must preserve room access. `/api/home-furniture` updates only the nested furniture layout/revision in the existing home appearance JSON under a farm row lock. Exterior writes preserve furniture; stale interior revisions reject instead of overwriting another tab. No economic benefits or animation-dependent server work. Furnish uses the existing drawer palette, fixed header/scrolling catalogue, and green/red placement with Place/Cancel. Saved objects can be moved or put away; unsaved placement never alters the stored layout.

## Shared game top bar

The shared `Header` (game title and account controls) stays visible above the top bar in every game view. Full-screen scene dialogs such as the home interior must render the same Header within their modal content; do not obscure it or introduce a separate design.

Every game view, including the home interior and future scenes, must reuse `GameTopBar` and the existing toolbar styles. Keep the left farm level/icon/objective progress and +/−/Fit controls identical, and the right shekels/barley/farmer-happiness counters identical. Disable the farmer shortcut outside the farm. Only the centre action buttons vary by view; reuse the standard square icon buttons with labels and Radix tooltips. The interior has Furniture, Your farm, Settings and Guide. Do not create a separate header design for new scenes.

Interior furniture has separate room-floor placement polygons from the farmer's
walking margins. Partial wall occlusion is allowed; shared server/preview validation
requires at least 20% of sampled opaque artwork and a 16×12-world-pixel visible
extent. Masonry polygons are shared from game-core/home/interiorWalls.ts. Regenerate
homeFurnitureSilhouettes.ts with scripts/generate-furniture-silhouettes.mjs after
artwork or display-size changes. Every copy remains selectable through Furniture.

Home entry finishes the doorway animation before mounting the interior renderer.
Do not boot a hidden second Phaser game during the walk: synchronous canvas texture
preparation and renderer setup share the main thread and caused visible stuttering.
Keep the existing interior loading/error state after entry. Any future preload
must keep expensive preparation off the animation thread and be measured for
smoothness before adoption. This is presentation only; never delay server production.

## Home visits

Level-10 players can visit level-10 homes via leaderboard profiles and neighbourhood
farmhouse/label clicks. Homes default to Everyone; owners may choose Private in
Customize home → Interior. See [docs/home-visits.md](docs/home-visits.md).
Use the read-only player-home DTO, never an owner's farm snapshot. Server checks
both levels and privacy; ongoing visits revalidate every 15 seconds and on tab
return. Privacy writes lock the current player's farm; other appearance writes
preserve visibility. Visitors have local walking only, no furniture editing or
owner-state mutations. Reuse HomeInterior, GameTopBar and GameLoadingScreen.

Tabletop furniture: only clay-bowl and clay-bowl-2 may use surface: "table". Their x/y coordinates are local to the original table artwork, transformed with its saved position/orientation. Shared furnitureSurfaces helpers resolve rendering, pointer targeting, bounds and bowl separation; server layout validation rejects unsupported/orphan attachments. Attached bowls are not floor path obstacles. Moving/rotating the table previews and saves attached bowls together; putting it away returns its attached bowls to inventory.

Interior occlusion: each placed furniture texture clips against walls using its own
ground anchor. The farmer uses a separate 256px clipped canvas frame, refreshed
only when his position, facing or animation frame changes. Never repaint whole
wall layers at a depth driven by the farmer’s room: that hides furniture in other
rooms during both owner and guest walks. Preserve ordinary farmer/furniture depth
sorting and doorway-header clipping independently.

Indoor kitchen uses `kitchen-interior-matched.png`, the saved furniture layout and mirrored orientation. Clicking it in an owned home opens the shared KitchenDrawer. `cook_meal` accepts a validated interior start position and checks the owner's level-11 kitchen; the server calculates an obstacle-aware route at 255 artwork pixels/second, reserves ingredients atomically and saves travel/start/completion timestamps. The Cooking schema retains the outdoor preparation variant for existing jobs and adds an indoor variant with a frozen kitchen placement and path. Lifecycle completion and points remain shared, offline and exactly once.

HomeInteriorScene presents the saved route and approved cooking animation using elapsed time, including after reload. Furniture edits are blocked server-side while indoor cooking is active. Visitors cannot cook. The preview controls are removed; outdoor kitchens are retired by migration 0067, with no refunds; farm tiles are released. Walking and cooking shadows, flame layering and texture sharpening use the approved settings.

The interior farmer has a subtle ground shadow during walking and cooking. Its canvas is clipped against the same position-dependent wall silhouettes as the farmer, so it never paints over wall caps. Keep it below furniture and refresh only when the farmer moves. Outdoor character shadows are unchanged.

Farmhouse cooking shortcut: the farm popup exposes Cook meal only at level 11 with a placed indoor kitchen. It reuses KitchenDrawer and the shared lower WorkProgress container. The cook_meal command's fromFarm flag uses the same locked ingredient reservation and completion lifecycle, adding a server-planned road route to SLEEP_HOME plus the approved doorway entry time before the interior route and 30-second cook. Saved interior.farmApproach drives the existing doorway pose; completion drives the exit. Doorway smoke reuses drawCookingSteam from the indoor pot at farm scale. Never gate production on entry/exit or smoke callbacks, and never replay an old exit after offline completion.

The farmhouse cooking preview was approved and removed. Real cooking retains the
approved entry/exit animation, enlarged doorway smoke and shared countdown UI.
The approved interior sleep animation is driven by the server sleep session:
`requestedAt`/`sleepsAt`/`sleepEnd` distinguish entry, rest and waking. It uses
`home-interior/farmer-sleeping.png` on the placed reed mat, following its orientation,
with rising Zs and the sitting dog at INTERIOR_ENTRY. Without a mat, the resting
actor stays hidden; future beds will need a matching resting pose/anchor. Visiting
another home does not apply the visitor's sleep to its local walking character.
The preview button and preview-only state are removed. Closing the interior during
rest does not walk the farmer out or wake him. Floor clicks request Confirm/Cancel
in the standard lower container; only Confirm sends the existing server wake command,
then walks to the selected destination. Server limits and happiness rules are unchanged.
The approved dog rendering uses 0.05 sharpening at 512px, high-quality downsampling
to 160px for the 80px display, linear filtering and independent wall clipping.

## Neighbourhood production specialties

`game-data/productionSpecialty.ts` is the catalogue of eligible products. The
separate optional `progressionStats.productionSpecialty` JSON stores completed
output quantities and the current leader, starting empty without importing old
progression totals. `recordSpecialtyProduction` is pure; call it in the existing
farm-locked completion transaction, never from deliveries, purchases or animation
callbacks. Existing job removal makes lifecycle reconciliation exactly once.
Keep the leader on ties. The public neighbourhood DTO exposes only the leader.
To add a product, extend the catalogue, wire its completed output, and provide
its artwork in the exhaustive `neighbourhoodSpecialty.ts` mapping. Phaser renders
the icon; React provides the standard Radix tooltip. Rules live in game-rules.md.

Farm command revision checks compare `expectedFarmVersion` with the farm record
loaded under the transaction row lock, before lifecycle reconciliation. Reconciliation
may advance the revision itself (porter deliveries, production completions, etc.);
that must not invalidate the command. Validate ingredients, capacity and worker
availability against reconciled state. Preserve stale-client and idempotency guards.

### Sheep pen construction (level 12)

The saved `sheepPen` building uses the approved 2×2 footprint, 196px pen artwork
and decorative grass. Its saved loading tile selects the front/rear view and
horizontal mirroring. Use the approved building-silhouette shadow. One pen per
estate costs 60 shekels and 6 clay and takes 3 minutes; the server validates and
charges atomically. Lamb purchases, feeding and growth are implemented below.

### Lamb purchases and delivery

Player approved the farmer/adult/lamb proportions in motion on November 18, 2026:
64px farmer, 36px adult sheep and 30px lamb, retaining their existing foot anchors.
The temporary comparison animation and its toolbar button have been removed.

Level-12 lamb purchases use `/api/market/lambs`, a farm/player-locked transaction
with an immutable `livestock_purchase` payment receipt keyed by the request UUID.
`production.livestock` holds individual animals and the latest delivery timeline;
all animals reserve pen capacity immediately. `arrivesAt` defines when the animal
is in the pen, independently of browser callbacks. Individual care clocks are initialized without retroactive neglect.
Both scenes sample the saved market/farm paths, using the existing sheep sprites,
sharpening and wandering behaviour. Refreshes must never buy again or restart travel.
Selling and adult purchases remain disabled. `/api/livestock/feed` locks the farm,
reserves barley and saves a road-preferred pickup route plus a 3-second feeding stop.
`productionIngredientsAwaitingPickup` keeps reserved barley visually at its source until
pickup. Individual care stores accumulated fed growth and the current fed interval;
`advanceLivestock` derives maturity and removes overdue animals in farm lifecycle,
including offline catch-up. The flock shares a 12-hour schedule, with 48-hour grace.
The pen table and shared WorkProgress present the saved state. First wool readiness
is visible; shearing, wool storage/output and meat processing are separate future work.

Dog corner occlusion uses `dogDepth.ts`: keep foot-based depth, correcting only
against visible building parts whose footprint front face is behind the dog’s
feet and whose projected horizontal span overlaps its body. Use the same resolver
on scene redraw and every movement frame. The farmhouse, market and all catalogue
buildings share this rule; do not pin the dog above the entire scene.

Background startup: allow the initial farm snapshot request while hidden. The
shared loading monitor pumps active world loaders on a timer while hidden because
Phaser normally advances queued downloads on animation frames. Never run world
simulation or rendering from that timer. Keep the loading cover until the first
valid visible render, and count only visible time for the slow-loading warning.
Dispose background timers with the monitor. Browser suspension/discard can still
pause all execution; returning must resume normal loading without a forced reload.

## Festival crop timing

Saved festival registration receipts define growth windows. `festivalGrowth.ts`
calculates 1.25× progress only within those intervals, preserves the original
crop completion time in nullable `farm_crops.festival_growth` metadata, and saves
the effective `growthCompletesAt`. All planting entry points, including offline
batch planting, use this timing. Lifecycle reconciliation runs before queued
harvests and barley decay; repeated reads must not compound the bonus or bump
versions unnecessarily. Shared progress/milestone helpers keep crop bars and
sprite transitions consistent across festival boundaries. Never use the musician,
client clock or animation callbacks to award growth. Barley decay remains relative
to actual ripening with its original grace durations.


## Crafted household furnishings

The woven wool cushion is the first crafted furnishing. `craftCushion` locks the
farm, reconciles lifecycle, checks a completed spinning workshop and deducts
2 yarn + 1 wool through physical storage helpers in the same transaction as
`homeAppearance.craftedFurniture`. This permanent one-copy entitlement guards
retries and concurrent requests; never trust ownership from appearance/layout
requests. Exterior writes preserve it. No migration is needed for the optional
JSON field. Crafting is immediate, with no animation or production timer.
The cushion uses the shared furniture artwork and sharpening pipeline. Its
optional `surface: "mat"` stores local coordinates relative to the reed mat,
parallel to table attachments. Moving/rotating a mat carries its cushion; removing
the mat puts the cushion away without removing ownership. Floor placement remains
available. Saved and preview rendering, clipping, visitor views and miniature
home previews share the surface position/orientation helpers.

Crafted furnishings now share `CRAFTED_FURNITURE` recipes and the validated
`/api/home-furniture/craft/:key` endpoint. Both woven rugs cost 4 yarn and use
sleeping-mat dimensions, standard floor placement and rotation. Ownership is
appended atomically, preserving the cushion and other designs. All crafted keys
require server-verified ownership for placement. Rugs have no gameplay bonus.

### Level-13 butcher tools
From farm level 13, Supplies and equipment sells one permanent set of butcher tools for **20 shekels**. The set contains a copper-alloy knife and a flint blade. Only one set can be owned; tools cannot be sold or listed on the player market. No wear, consumption or replacement costs apply. Ownership survives reloads and demolition of the butcher workshop. The approved two-tool icon also represents level 13 in the top container. Meat processing remains planned.
