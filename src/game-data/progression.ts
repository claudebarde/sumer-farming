export const INITIAL_PROGRESSION_STATS = {
  harvestedBarley: 0,
  harvests: 0,
  beerProduced: 0,
  breadProduced: 0,
  fishFed: 0,
  processedBarley: 0
};
export type ProgressionStats = typeof INITIAL_PROGRESSION_STATS & {
  readonly attendance?: import("./attendance").Attendance;
  readonly achievementTreasures?: readonly import("./achievementTreasures").AchievementKey[];
  /** Successful requests containing beer, counted from tracker introduction; absent means zero. */
  readonly beerRequestsFulfilled?: number;
  readonly productionSpecialty?: import("./productionSpecialty").ProductionSpecialty;
  readonly level11StartedAt?: string;
  readonly level12StartedAt?: string;
  readonly level12Work?: { readonly wool: number; readonly yarn: number; readonly harvests: number };
  readonly level11Work?: { readonly meals: number; readonly harvests: number };
  readonly level10Work?: { readonly sesameHarvests: number; readonly oilProduced: number };
  readonly datesStored?: number;
  readonly level9Baseline?: { readonly produced: number; readonly datesStored: number };
  readonly buildingReadyAnnounced?: readonly import("./buildings").FarmBuildingType[];
  readonly builtFirstCanal?: boolean;
  readonly plantedFirstBarley?: boolean;
  readonly level3Baseline?: { readonly harvests: number };
  readonly level5Baseline?: { readonly harvests: number };
  readonly level8Baseline?: { readonly harvestedBarley: number; readonly produced?: number };
  readonly level6Baseline?: {
    readonly produced: number;
    readonly sold: number;
  };
};
export const MAX_PLAYABLE_LEVEL = 13;
export const LEVEL_10_REQUIRED_PALMS = 2;
export const LEVEL_10_REQUIRED_DATES = 4;
export const LEVEL_10_REQUIRED_PRODUCTION = 40;
export const LEVEL_10_DATE_OFFERING = 2;
export const LEVEL_10_FOOD_OFFERING = 10;
export const LEVEL_9_REQUIRED_BARLEY = 100;
export const LEVEL_9_REQUIRED_PRODUCTION = 30;
export const LEVEL_9_FOOD_OFFERING = 10;
export const LEVEL_4_REQUIRED_HARVESTS = 20;
export const LEVEL_6_REQUIRED_HARVESTS = 50;
export const LEVEL_7_REQUIRED_PRODUCTION = 15;
export const LEVEL_7_REQUIRED_SALES = 10;
export const LEVEL_7_FOOD_OFFERING = 5;
export const LEVEL_8_REQUIRED_GRANARY_BARLEY = 20;
export const LEVEL_4_BARLEY_OFFERING = 15;
export const LEVEL_5_BARLEY_OFFERING = 15;
export const LEVEL_NAMES = [
  "",
  "First plot",
  "Grain keeper",
  "Grain trader",
  "River provider",
  "Caring household",
  "Brewer or Baker?",
  "Trusted supplier",
  "Growing estate",
  "Established producer",
  "Community member",
  "Farm kitchen",
  "Shepherd",
  "Growing flock"
] as const;
export const LEVEL_UNLOCK_ITEMS = [
  [],
  ["Irrigation", "Barley", "Farm storage"],
  ["First granary"],
  ["Barley market"],
  ["Fishing", "Fish storage"],
  ["Mill", "Barley processing", "Hire a porter (20 shekels for 24 hours)"],
  [
    "Brewery",
    "Bread Oven",
    "Brewing supplies",
    "Bread making",
    "Beer trading",
    "Bread trading"
  ],
  [
    "Merchant requests",
    "Increased granary capacity (20 barley per granary)",
    "Mill donkey (30 shekels at the Baking market)"
  ],
  ["Warehouse", "Small shrine", "Mill upgrade to building level 2"],
  ["Date palms", "Produce and provisions market", "Dates treats", "Bread oven and brewery upgrades to building level 2"],
  ["Mill upgrade to building level 3", "Barley withering after 24 hours ripe", "Meet neighbours at the market"],
  ["Kitchen", "Cook meals with temporary benefits", "Bread oven and brewery upgrades to building level 3"],
  ["Sheep pen and sheep care"],
  ["Butcher’s workshop"]
] as const;
// Notifications use the same unlock definitions in a compact sentence.
export const LEVEL_UNLOCKS = LEVEL_UNLOCK_ITEMS.map(items => items.join(", "));
export const PROGRESSION_SIGNPOST = { column: 0, row: 4 } as const;
export const isProgressionSignpost = (position: {
  readonly column: number;
  readonly row: number;
}) =>
  position.column === PROGRESSION_SIGNPOST.column &&
  position.row === PROGRESSION_SIGNPOST.row;
export const MARKET_UNLOCK_LEVEL = 3;
export const BREWERY_UNLOCK_LEVEL = 6;
export const BREAD_OVEN_UNLOCK_LEVEL = 6;
export const canEnterMarket = (level: number = 1) =>
  level >= MARKET_UNLOCK_LEVEL;
export const marketUnlockLevel = (item: string) =>
  item === "butcherTools" ? 13 : (item === "wool" || item === "yarn") ? 12 : (item === "sesame" || item === "oil") ? 10 : item === "dates" ? 9 : item === "barley"
    ? MARKET_UNLOCK_LEVEL
    : item === "donkey"
      ? 7
      : item === "flour" || item === "brewersGroats"
        ? 5
        : item === "bread" || item === "bakingTools"
          ? BREAD_OVEN_UNLOCK_LEVEL
          : BREWERY_UNLOCK_LEVEL;
export const marketStandUnlockLevel = (scope: "barley" | "beer" | "bread" | "produce" | "supplies") =>
  scope === "supplies" ? 6 : scope === "produce" ? 9 : scope === "barley" ? MARKET_UNLOCK_LEVEL : 5;
export const canOpenMarketStand = (
  scope: "barley" | "beer" | "bread" | "produce" | "supplies",
  level: number = 1
) => level >= marketStandUnlockLevel(scope);
export const granaryLimitForLevel = (level: number) =>
  level < 2 ? 0 : 1;
