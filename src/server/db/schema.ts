import type { FestivalGrowth } from "../../game-core/farm/festivalGrowth";
import { DEFAULT_HOME_APPEARANCE, type HomeAppearance } from "../../schemas/homeAppearance";
import { emptyFarmerSleep, type FarmerSleep } from "../../game-data/farmerSleep";
import type { NpcRequestDefinition } from "../../game-data/npcRequests";
import type { SavedZigguratStage, ZigguratMaterials } from "../../game-data/ziggurat";
import { sql } from "drizzle-orm";
import type { FishingSession } from "../../game-data/fishing";
import { INITIAL_PROGRESSION_STATS, type ProgressionStats } from "../../game-data/progression";
import {
  check,
  index,
  integer,
  boolean,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  timestamp,
  unique,
  uuid,
  varchar
} from "drizzle-orm/pg-core";

import type { CropKey } from "../../game-data/crops";
import type { InventoryItemKey } from "../../game-data/inventoryItems";
import type { GatherableResourceKey } from "../../game-data/resources";
import { farmBuildingTypes } from "../../game-data/buildings";
import { BREWERY_WATER_CAPACITY, BEER_RECIPE } from "../../game-data/brewing";
import { farmObjectTypes } from "../../game-data/farmObjects";
import { farmImprovementTypes } from "../../game-data/farmImprovements";
import { FARMER_CARRY_CAPACITY, UPGRADED_GRANARY_CAPACITY } from "../../game-data/storage";
import { MAX_BATCH_HARVEST_FIELDS } from "../../game-data/batchPlanting";
import { CROP_DEFINITIONS } from "../../game-data/crops";
import { shekelTransactionTypes } from "../../game-data/shekelTransactions";
import type { MarketItemKey } from "../../game-data/marketItems";
import {
  marketOrderSides,
  marketOrderStatuses
} from "../../game-data/marketOrders";

export const farmObjectType = pgEnum("farm_object_type", farmObjectTypes);
export const farmImprovementType = pgEnum(
  "farm_improvement_type",
  farmImprovementTypes
);
export const farmBuildingType = pgEnum(
  "farm_building_type",
  farmBuildingTypes
);
export const shekelTransactionType = pgEnum(
  "shekel_transaction_type",
  shekelTransactionTypes
);
export const marketOrderSide = pgEnum("market_order_side", marketOrderSides);
export const marketOrderStatus = pgEnum(
  "market_order_status",
  marketOrderStatuses
);

export const players = pgTable(
  "players",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    displayName: varchar("display_name", { length: 50 }).notNull(),
    shekelBalance: integer("shekel_balance").default(0).notNull(),
    pointsStartedAt: timestamp("points_started_at", { withTimezone: true }).defaultNow().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
  },
  table => [
    check("players_shekel_balance_nonnegative", sql`${table.shekelBalance} >= 0`)
  ]
);

/** Source identity survives retries, demolition and job cleanup. */
export const pointAwards = pgTable("point_awards", {
  playerId: uuid("player_id").notNull().references(() => players.id, { onDelete: "cascade" }),
  source: varchar("source", { length: 200 }).notNull(),
  action: varchar("action", { length: 40 }).$type<import("../../game-data/points").PointAction>().notNull(),
  points: integer("points").notNull(),
  ruleVersion: integer("rule_version").notNull(),
  completedAt: timestamp("completed_at", { withTimezone: true }).notNull()
}, table => [primaryKey({ columns: [table.playerId, table.source] }),
  check("point_awards_nonnegative", sql`${table.points} >= 0`)]);

export const marketPresence = pgTable("market_presence", {
  playerId: uuid("player_id").notNull().references(() => players.id, { onDelete: "cascade" }),
  sessionId: uuid("session_id").notNull(),
  position: jsonb("position").$type<import("../../schemas/marketPresence").MarketPosition>().notNull(),
  closed: boolean("closed").default(false).notNull(),
  seenAt: timestamp("seen_at", { withTimezone: true }).defaultNow().notNull()
}, table => [primaryKey({ columns: [table.playerId, table.sessionId] })]);

export const neighbourhoods = pgTable("neighbourhoods", {
  id: uuid("id").defaultRandom().primaryKey(),
  city: varchar("city", { length: 20 }).$type<import("../../game-data/sumer").SumerCityId>().notNull(),
  name: varchar("name", { length: 50 }).notNull(),
  private: boolean("private").default(false).notNull(),
  inviteCode: uuid("invite_code").defaultRandom().notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
}, table => [check("neighbourhoods_city_check", sql`${table.city} IN ('nippur','adab','shuruppak','umma','uruk','lagash','ur','eridu')`)]);

export const neighbourhoodMembers = pgTable("neighbourhood_members", {
  playerId: uuid("player_id").primaryKey().references(() => players.id, { onDelete: "cascade" }),
  neighbourhoodId: uuid("neighbourhood_id").notNull().references(() => neighbourhoods.id, { onDelete: "cascade" }),
  slot: integer("slot").notNull()
}, table => [
  unique("neighbourhood_slot_unique").on(table.neighbourhoodId, table.slot),
  check("neighbourhood_slot_range", sql`${table.slot} BETWEEN 1 AND 10`)
]);

export const zigguratProjects = pgTable("ziggurat_projects", {
  neighbourhoodId: uuid("neighbourhood_id").primaryKey().references(() => neighbourhoods.id, { onDelete: "cascade" }),
  fundraisingOpenedAt: timestamp("fundraising_opened_at", { withTimezone: true }),
  laterStages: jsonb("later_stages").$type<Record<string, SavedZigguratStage>>().default({}).notNull(),
  foundationClay: integer("foundation_clay").default(0).notNull(),
  foundationReed: integer("foundation_reed").default(0).notNull(),
  foundationsStartedAt: timestamp("foundations_started_at", { withTimezone: true }),
  foundationsCompleteAt: timestamp("foundations_complete_at", { withTimezone: true })
}, table => [
  check("ziggurat_projects_foundation_clay_check", sql`${table.foundationClay} BETWEEN 0 AND 30`),
  check("ziggurat_projects_foundation_reed_check", sql`${table.foundationReed} BETWEEN 0 AND 15`),
  check("ziggurat_foundations_timing", sql`(${table.foundationsStartedAt} IS NULL AND ${table.foundationsCompleteAt} IS NULL) OR
    (${table.fundraisingOpenedAt} IS NOT NULL AND ${table.foundationClay} = 30 AND ${table.foundationReed} = 15
      AND ${table.foundationsStartedAt} IS NOT NULL AND ${table.foundationsCompleteAt} IS NOT NULL
      AND ${table.foundationsCompleteAt} = ${table.foundationsStartedAt} + interval '6 hours')`)
]);

export const zigguratDonations = pgTable("ziggurat_donations", {
  neighbourhoodId: uuid("neighbourhood_id").notNull().references(() => neighbourhoods.id, { onDelete: "cascade" }),
  playerId: uuid("player_id").notNull().references(() => players.id, { onDelete: "cascade" }),
  idempotencyKey: uuid("idempotency_key").notNull(),
  stage: integer("stage").default(0).notNull(),
  requestedMaterials: jsonb("requested_materials").$type<ZigguratMaterials>(),
  acceptedMaterials: jsonb("accepted_materials").$type<ZigguratMaterials>(),
  requestedClay: integer("requested_clay").notNull(),
  requestedReed: integer("requested_reed").notNull(),
  clay: integer("clay").notNull(),
  reed: integer("reed").notNull(),
  points: integer("points").notNull(),
  donatedAt: timestamp("donated_at", { withTimezone: true }).defaultNow().notNull()
}, table => [
  primaryKey({ columns: [table.playerId, table.idempotencyKey] }),
  index("ziggurat_donations_neighbourhood").on(table.neighbourhoodId),
  check("ziggurat_donations_requested_clay_check", sql`${table.requestedClay} BETWEEN 0 AND 60`),
  check("ziggurat_donations_requested_reed_check", sql`${table.requestedReed} BETWEEN 0 AND 15`),
  check("ziggurat_donations_clay_check", sql`${table.clay} >= 0 AND ${table.clay} <= ${table.requestedClay}`),
  check("ziggurat_donations_reed_check", sql`${table.reed} >= 0 AND ${table.reed} <= ${table.requestedReed}`),
  check("ziggurat_donations_points_check", sql`${table.points} > 0`)
]);

export const zigguratDeliveries = pgTable("ziggurat_deliveries", {
  id: uuid("id").defaultRandom().primaryKey(),
  neighbourhoodId: uuid("neighbourhood_id").notNull().references(() => neighbourhoods.id, { onDelete: "cascade" }),
  playerId: uuid("player_id").notNull().references(() => players.id, { onDelete: "cascade" }),
  slot: integer("slot").notNull(),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  completesAt: timestamp("completes_at", { withTimezone: true }).notNull()
}, table => [index("ziggurat_deliveries_queue").on(table.neighbourhoodId, table.completesAt),
  check("ziggurat_deliveries_slot_check", sql`${table.slot} BETWEEN 1 AND 10`),
  check("ziggurat_deliveries_check", sql`${table.completesAt} > ${table.startsAt}`)]);

export const zigguratCelebrations = pgTable("ziggurat_celebrations", {
  neighbourhoodId: uuid("neighbourhood_id").notNull().references(() => neighbourhoods.id, { onDelete: "cascade" }),
  playerId: uuid("player_id").notNull().references(() => players.id, { onDelete: "cascade" }),
  seenAt: timestamp("seen_at", { withTimezone: true }).defaultNow().notNull()
}, table => [primaryKey({ columns: [table.neighbourhoodId, table.playerId] })]);

export const zigguratInterests = pgTable("ziggurat_interests", {
  neighbourhoodId: uuid("neighbourhood_id").notNull().references(() => neighbourhoods.id, { onDelete: "cascade" }),
  playerId: uuid("player_id").notNull().references(() => players.id, { onDelete: "cascade" }),
  registeredAt: timestamp("registered_at", { withTimezone: true }).defaultNow().notNull()
}, table => [primaryKey({ columns: [table.neighbourhoodId, table.playerId] })]);

export const shekelTransactions = pgTable(
  "shekel_transactions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    playerId: uuid("player_id")
      .notNull()
      .references(() => players.id, { onDelete: "cascade" }),
    idempotencyKey: uuid("idempotency_key").notNull(),
    type: shekelTransactionType("type").notNull(),
    source: varchar("source", { length: 10 }).$type<"npc" | "player">().default("npc").notNull(),
    delta: integer("delta").notNull(),
    balanceAfter: integer("balance_after").notNull(),
    itemKey: varchar("item_key", { length: 50 })
      .$type<InventoryItemKey>(),
    itemQuantity: integer("item_quantity"),
    unitPrice: integer("unit_price"),
    requestCustomer: varchar("request_customer", { length: 100 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull()
  },
  table => [
    unique("shekel_transactions_player_idempotency_unique").on(
      table.playerId,
      table.idempotencyKey
    ),
    index("shekel_transactions_player_created_at_idx").on(
      table.playerId,
      table.createdAt
    ),
    check("shekel_transactions_delta_nonzero", sql`${table.delta} <> 0`),
    check(
      "shekel_transactions_balance_after_nonnegative",
      sql`${table.balanceAfter} >= 0`
    ),
    check(
      "shekel_transactions_item_quantity_positive",
      sql`${table.itemQuantity} > 0`
    ),
    check(
      "shekel_transactions_unit_price_positive",
      sql`${table.unitPrice} > 0`
    ),
    check(
      "shekel_transactions_delta_matches_trade",
      sql`abs(${table.delta}) = ${table.itemQuantity} * ${table.unitPrice}`
    ),
    check("shekel_transactions_reward_or_trade", sql`
      (${table.type}::text = 'request_reward' AND ${table.requestCustomer} IS NOT NULL AND ${table.itemKey} IS NULL AND ${table.itemQuantity} IS NULL AND ${table.unitPrice} IS NULL)
      OR (${table.type}::text IN ('porter_hire', 'building_upgrade', 'building_construction', 'livestock_purchase', 'crop_planting') AND ${table.requestCustomer} IS NULL AND ${table.itemKey} IS NULL AND ${table.itemQuantity} IS NULL AND ${table.unitPrice} IS NULL)
      OR (${table.type}::text NOT IN ('request_reward', 'porter_hire', 'building_upgrade', 'building_construction', 'livestock_purchase', 'crop_planting') AND ${table.requestCustomer} IS NULL AND ${table.itemKey} IS NOT NULL AND ${table.itemQuantity} IS NOT NULL AND ${table.unitPrice} IS NOT NULL)`),
    check(
      "shekel_transactions_direction_matches_type",
      sql`(${table.type}::text IN ('market_sale', 'request_reward') AND ${table.delta} > 0) OR (${table.type}::text IN ('market_purchase', 'porter_hire', 'building_upgrade', 'building_construction', 'livestock_purchase', 'crop_planting') AND ${table.delta} < 0)`
    )
  ]
);

export const npcRequestBoards = pgTable("npc_request_boards", {
  farmId: uuid("farm_id").primaryKey().references(() => farms.id, { onDelete: "cascade" }),
  anchor: timestamp("anchor", { withTimezone: true }).notNull(),
  cycle: integer("cycle").notNull(),
  brewer: boolean("brewer").notNull(),
  requests: jsonb("requests").$type<readonly NpcRequestDefinition[]>(),
  completed: jsonb("completed").$type<readonly number[]>().notNull().default([])
}, table => [check("npc_request_cycle_nonnegative", sql`${table.cycle} >= 0`)]);

export const marketOrders = pgTable(
  "market_orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    playerId: uuid("player_id")
      .notNull()
      .references(() => players.id, { onDelete: "cascade" }),
    idempotencyKey: uuid("idempotency_key").notNull(),
    side: marketOrderSide("side").notNull(),
    status: marketOrderStatus("status").default("open").notNull(),
    itemKey: varchar("item_key", { length: 50 })
      .$type<MarketItemKey>()
      .notNull(),
    unitPrice: integer("unit_price").notNull(),
    originalQuantity: integer("original_quantity").notNull(),
    remainingQuantity: integer("remaining_quantity").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
  },
  table => [
    unique("market_orders_player_idempotency_unique").on(
      table.playerId,
      table.idempotencyKey
    ),
    index("market_orders_order_book_idx").on(
      table.itemKey,
      table.side,
      table.status,
      table.unitPrice,
      table.createdAt
    ),
    index("market_orders_player_status_idx").on(
      table.playerId,
      table.status,
      table.createdAt
    ),
    check("market_orders_unit_price_positive", sql`${table.unitPrice} > 0`),
    check(
      "market_orders_original_quantity_positive",
      sql`${table.originalQuantity} > 0`
    ),
    check(
      "market_orders_remaining_quantity_in_range",
      sql`${table.remainingQuantity} >= 0 AND ${table.remainingQuantity} <= ${table.originalQuantity}`
    ),
    check(
      "market_orders_status_matches_quantity",
      sql`(${table.status} = 'open' AND ${table.remainingQuantity} > 0) OR (${table.status} IN ('filled', 'cancelled') AND ${table.remainingQuantity} = 0)`
    )
  ]
);

export const marketTrades = pgTable("market_trades", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").notNull().references(() => marketOrders.id, { onDelete: "cascade" }),
  buyerId: uuid("buyer_id").notNull().references(() => players.id, { onDelete: "cascade" }),
  sellerId: uuid("seller_id").notNull().references(() => players.id, { onDelete: "cascade" }),
  idempotencyKey: uuid("idempotency_key").notNull(),
  itemKey: varchar("item_key", { length: 50 }).$type<MarketItemKey>().notNull(),
  quantity: integer("quantity").notNull(),
  unitPrice: integer("unit_price").notNull(),
  buyerTransactionId: uuid("buyer_transaction_id").notNull().unique().references(() => shekelTransactions.id, { onDelete: "cascade" }),
  sellerTransactionId: uuid("seller_transaction_id").notNull().unique().references(() => shekelTransactions.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
}, table => [
  unique("market_trades_buyer_idempotency_unique").on(table.buyerId, table.idempotencyKey),
  index("market_trades_item_created_idx").on(table.itemKey, table.createdAt),
  check("market_trades_positive", sql`${table.quantity} > 0 AND ${table.unitPrice} > 0`),
  check("market_trades_distinct_players", sql`${table.buyerId} <> ${table.sellerId}`)
]);

import { emptyMillGoods, type MillGoods, type MillingJob } from "../../game-data/milling";
import { emptyProductionState, type ProductionState } from "../../game-data/production";

export const farms = pgTable(
  "farms",
  {
    farmerProfile: jsonb("farmer_profile").$type<import("../../schemas/farmerProfile").FarmerProfile>(),
    roads: jsonb("roads").$type<readonly import("../../game-data/roads").FarmRoad[]>().notNull().default([]),
    fishing: jsonb("fishing").$type<FishingSession>(),
    milling: jsonb("milling").$type<MillingJob>(),
    production: jsonb("production").$type<ProductionState>().notNull().default(emptyProductionState()),
    millGoods: jsonb("mill_goods").$type<MillGoods>().notNull().default(emptyMillGoods()),
    level: integer("level").default(1).notNull(),
    progressionStats: jsonb("progression_stats").$type<ProgressionStats>().default(INITIAL_PROGRESSION_STATS).notNull(),
    id: uuid("id").defaultRandom().primaryKey(),
    playerId: uuid("player_id")
      .notNull()
      .unique()
      .references(() => players.id, { onDelete: "cascade" }),
    version: integer("version").default(1).notNull(),
    carriedItemKey: varchar("carried_item_key", { length: 50 }).$type<
      InventoryItemKey
    >(),
    carriedItemQuantity: integer("carried_item_quantity").default(0).notNull(),
    carriedItemExpiresAt: timestamp("carried_item_expires_at", {
      withTimezone: true
    }),
    cultivationStartedAt: timestamp("cultivation_started_at", {
      withTimezone: true
    }),
    nextBarleyConsumptionAt: timestamp("next_barley_consumption_at", {
      withTimezone: true
    }),
    hungrySince: timestamp("hungry_since", { withTimezone: true }),
    happiness: integer("happiness").default(70).notNull(),
    homeAppearance: jsonb("home_appearance").$type<HomeAppearance>().notNull().default(DEFAULT_HOME_APPEARANCE),
    sleep: jsonb("sleep").$type<FarmerSleep>().notNull().default(emptyFarmerSleep()),
    happinessCheckedAt: timestamp("happiness_checked_at", { withTimezone: true }).defaultNow().notNull(),
    lastBeerAt: timestamp("last_beer_at", { withTimezone: true }),
    lastBreadAt: timestamp("last_bread_at", { withTimezone: true }),
    lastFishAt: timestamp("last_fish_at", { withTimezone: true }),
    gatheringItemKey: varchar("gathering_item_key", { length: 50 }).$type<
      GatherableResourceKey
    >(),
    gatheringColumn: integer("gathering_column"),
    gatheringRow: integer("gathering_row"),
    gatheringStartedAt: timestamp("gathering_started_at", {
      withTimezone: true
    }),
    gatheringCompletesAt: timestamp("gathering_completes_at", {
      withTimezone: true
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
  },
  table => [
    check(
      "farms_happiness_in_range",
      sql`${table.happiness} >= 0 AND ${table.happiness} <= 100`
    ),
    check("farms_level_valid", sql`${table.level} >= 1 AND ${table.level} <= 13`),
    check(
      "farms_carried_item_quantity_in_range",
      sql`${table.carriedItemQuantity} >= 0 AND ${table.carriedItemQuantity} <= CASE WHEN ${table.carriedItemKey} = 'barley' THEN ${sql.raw(String(MAX_BATCH_HARVEST_FIELDS * CROP_DEFINITIONS.barley.harvestYield))} ELSE ${sql.raw(String(FARMER_CARRY_CAPACITY))} END`
    ),
    check(
      "farms_carried_item_key_matches_quantity",
      sql`(${table.carriedItemKey} IS NULL) = (${table.carriedItemQuantity} = 0)`
    ),
    check(
      "farms_gathering_fields_together",
      sql`(${table.gatheringItemKey} IS NULL AND ${table.gatheringColumn} IS NULL AND ${table.gatheringRow} IS NULL AND ${table.gatheringStartedAt} IS NULL AND ${table.gatheringCompletesAt} IS NULL) OR (${table.gatheringItemKey} IS NOT NULL AND ${table.gatheringColumn} IS NOT NULL AND ${table.gatheringRow} IS NOT NULL AND ${table.gatheringStartedAt} IS NOT NULL AND ${table.gatheringCompletesAt} IS NOT NULL)`
    ),
    check(
      "farms_gathering_completion_after_start",
      sql`${table.gatheringCompletesAt} IS NULL OR ${table.gatheringCompletesAt} > ${table.gatheringStartedAt}`
    )
  ]
);

export const farmGroundItems = pgTable(
  "farm_ground_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    farmId: uuid("farm_id")
      .notNull()
      .references(() => farms.id, { onDelete: "cascade" }),
    itemKey: varchar("item_key", { length: 50 })
      .$type<InventoryItemKey>()
      .notNull(),
    quantity: integer("quantity").default(1).notNull(),
    column: integer("column").notNull(),
    row: integer("row").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull()
  },
  table => [
    unique("farm_ground_items_farm_position_unique").on(
      table.farmId,
      table.column,
      table.row
    ),
    check("farm_ground_items_quantity_positive", sql`${table.quantity} > 0`),
    check(
      "farm_ground_items_barley_has_expiry",
      sql`${table.itemKey} <> 'barley' OR ${table.expiresAt} IS NOT NULL`
    )
  ]
);

export const farmCrops = pgTable(
  "farm_crops",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    farmId: uuid("farm_id")
      .notNull()
      .references(() => farms.id, { onDelete: "cascade" }),
    cropKey: varchar("crop_key", { length: 50 }).$type<CropKey>().notNull(),
    festivalGrowth: jsonb("festival_growth").$type<FestivalGrowth>(),
    decayEligible: boolean("decay_eligible").notNull().default(false),
    column: integer("column").notNull(),
    row: integer("row").notNull(),
    sowingStartedAt: timestamp("sowing_started_at", {
      withTimezone: true
    }).notNull(),
    plantedAt: timestamp("planted_at", { withTimezone: true }).notNull(),
    growthCompletesAt: timestamp("growth_completes_at", {
      withTimezone: true
    }).notNull(),
    harvestStartedAt: timestamp("harvest_started_at", {
      withTimezone: true
    }),
    harvestCompletesAt: timestamp("harvest_completes_at", {
      withTimezone: true
    })
  },
  table => [
    unique("farm_crops_farm_position_unique").on(
      table.farmId,
      table.column,
      table.row
    ),
    check(
      "farm_crops_planting_after_sowing_start",
      sql`${table.plantedAt} > ${table.sowingStartedAt}`
    ),
    check(
      "farm_crops_growth_completion_after_planting",
      sql`${table.growthCompletesAt} > ${table.plantedAt}`
    ),
    check(
      "farm_crops_harvest_dates_together",
      sql`(${table.harvestStartedAt} IS NULL) = (${table.harvestCompletesAt} IS NULL)`
    ),
    check(
      "farm_crops_harvest_completion_after_start",
      sql`${table.harvestCompletesAt} IS NULL OR ${table.harvestCompletesAt} > ${table.harvestStartedAt}`
    )
  ]
);

export const farmObjects = pgTable(
  "farm_objects",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    farmId: uuid("farm_id")
      .notNull()
      .references(() => farms.id, { onDelete: "cascade" }),
    type: farmObjectType("type").notNull(),
    column: integer("column").notNull(),
    row: integer("row").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull()
  },
  table => [
    unique("farm_objects_farm_position_unique").on(
      table.farmId,
      table.column,
      table.row
    )
  ]
);

export const farmInventory = pgTable(
  "farm_inventory",
  {
    farmId: uuid("farm_id")
      .notNull()
      .references(() => farms.id, { onDelete: "cascade" }),
    itemKey: varchar("item_key", { length: 50 })
      .$type<InventoryItemKey>()
      .notNull(),
    quantity: integer("quantity").notNull(),
    locations: jsonb("locations").$type<Record<string, number>>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
  },
  table => [
    primaryKey({
      name: "farm_inventory_pkey",
      columns: [table.farmId, table.itemKey]
    }),
    check("farm_inventory_quantity_nonnegative", sql`${table.quantity} >= 0`),
    check("farm_inventory_donkey_capacity", sql`${table.itemKey} <> 'donkey' OR ${table.quantity} <= 1`),
    check("farm_inventory_fish_capacity", sql`${table.itemKey} <> 'fish' OR ${table.quantity} <= 5`)
  ]
);

export const farmBuildings = pgTable(
  "farm_buildings",
  {
    loadingTile: jsonb("loading_tile").$type<{ column: number; row: number }>(),
    id: uuid("id").defaultRandom().primaryKey(),
    farmId: uuid("farm_id")
      .notNull()
      .references(() => farms.id, { onDelete: "cascade" }),
    type: farmBuildingType("type").notNull(),
    column: integer("column").notNull(),
    row: integer("row").notNull(),
    storedBarley: integer("stored_barley").default(0).notNull(),
    brewingBarley: integer("brewing_barley").default(0).notNull(),
    brewingWater: integer("brewing_water").default(0).notNull(),
    emptyBeerJars: integer("empty_beer_jars").default(0).notNull(),
    beerReadyAt: timestamp("beer_ready_at", { withTimezone: true }),
    beerServed: integer("beer_served").default(0).notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
    completesAt: timestamp("completes_at", { withTimezone: true }).notNull()
  },
  table => [
    unique("farm_buildings_farm_position_unique").on(
      table.farmId,
      table.column,
      table.row
    ),
    check("farm_buildings_empty_jars_valid", sql`${table.emptyBeerJars} >= 0 AND ((${table.type} = 'oilMill' AND ${table.emptyBeerJars} <= 3) OR (${table.type} = 'brewery' AND ${table.emptyBeerJars} <= 10) OR ${table.emptyBeerJars} = 0)`),
    check("farm_buildings_beer_batch_valid", sql`${table.beerReadyAt} IS NULL OR (${table.type} = 'brewery' AND ${table.beerReadyAt} > ${table.completesAt})`),
    check("farm_buildings_beer_served_valid", sql`${table.beerServed} >= 0 AND ${table.beerServed} < 2 AND (${table.beerReadyAt} IS NOT NULL OR ${table.beerServed} = 0)`),
    check("farm_buildings_brewing_barley_capacity", sql`${table.brewingBarley} <= ${sql.raw(String(BEER_RECIPE.barley))}`),
    check(
      "farm_buildings_completion_after_start",
      sql`${table.completesAt} > ${table.startedAt}`
    ),
    check(
      "farm_buildings_stored_barley_in_range",
      sql`${table.storedBarley} >= 0 AND ${table.storedBarley} <= ${sql.raw(String(UPGRADED_GRANARY_CAPACITY))}`
    ),
    check("farm_buildings_brewing_supplies_valid", sql`${table.brewingBarley} >= 0 AND ${table.brewingWater} >= 0 AND ${table.brewingWater} <= ${sql.raw(String(BREWERY_WATER_CAPACITY))} AND (${table.type} = 'brewery' OR (${table.brewingBarley} = 0 AND ${table.brewingWater} = 0))`)
  ]
);

export const farmImprovements = pgTable(
  "farm_improvements",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    farmId: uuid("farm_id")
      .notNull()
      .references(() => farms.id, { onDelete: "cascade" }),
    type: farmImprovementType("type").notNull(),
    column: integer("column").notNull(),
    row: integer("row").notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
    completesAt: timestamp("completes_at", { withTimezone: true }).notNull(),
    destroyStartedAt: timestamp("destroy_started_at", { withTimezone: true }),
    destroyCompletesAt: timestamp("destroy_completes_at", {
      withTimezone: true
    })
  },
  table => [
    unique("farm_improvements_farm_position_unique").on(
      table.farmId,
      table.column,
      table.row
    ),
    check(
      "farm_improvements_completion_after_start",
      sql`${table.completesAt} > ${table.startedAt}`
    ),
    check(
      "farm_improvements_destruction_dates_together",
      sql`(${table.destroyStartedAt} IS NULL) = (${table.destroyCompletesAt} IS NULL)`
    ),
    check(
      "farm_improvements_destruction_completion_after_start",
      sql`${table.destroyCompletesAt} IS NULL OR ${table.destroyCompletesAt} > ${table.destroyStartedAt}`
    )
  ]
);

/** One immutable award per winning contributor and completed neighbourhood project. */
export const zigguratRewards = pgTable("ziggurat_rewards", {
  id: uuid("id").defaultRandom().primaryKey(),
  playerId: uuid("player_id").notNull().references(() => players.id, { onDelete: "cascade" }),
  neighbourhoodId: uuid("neighbourhood_id").notNull().references(() => neighbourhoods.id),
  awardedAt: timestamp("awarded_at", { withTimezone: true }).notNull(),
  objectId: uuid("object_id").references(() => farmObjects.id, { onDelete: "set null" })
}, table => [unique("ziggurat_reward_once").on(table.playerId, table.neighbourhoodId)]);

/** One immutable receipt per player and global festival occurrence. */
export const festivalRegistrations = pgTable("festival_registrations", {
  playerId: uuid("player_id").notNull().references(() => players.id, { onDelete: "cascade" }),
  neighbourhoodId: uuid("neighbourhood_id").notNull().references(() => neighbourhoods.id),
  opensAt: timestamp("opens_at", { withTimezone: true }).notNull(),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
  registeredAt: timestamp("registered_at", { withTimezone: true }).notNull(),
  points: integer("points").notNull()
}, table => [primaryKey({ columns: [table.playerId, table.opensAt] })]);
