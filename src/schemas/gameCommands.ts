import { MAX_PLAYABLE_LEVEL } from "../game-data/progression";
import { InteriorPositionSchema } from "../game-data/kitchen";
import { MealKeySchema } from "../game-data/kitchen";
import { z } from "zod";
import { WorkerPositionSchema } from "../game-data/productionJourney";
import { MillRecipeSchema, MillWorkerSchema } from "../game-data/milling";
import { MAX_BATCH_HARVEST_FIELDS } from "../game-data/batchPlanting";

import { CropKeySchema, PerennialCropKeySchema } from "../game-data/crops";
import { InventoryItemKeySchema } from "../game-data/inventoryItems";
import { GatherableResourceKeySchema } from "../game-data/resources";
import { MarketItemKeySchema } from "../game-data/marketItems";

const FarmCoordinateSchema = z.object({
  column: z.int(),
  row: z.int()
});

export const GameCommandSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("farmer_sleep"), action: z.enum(["sleep", "wake"]), farmerPosition: WorkerPositionSchema.optional(), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("work_sesame"), crop: z.literal("sesame"), action: z.enum(["plant", "harvest"]),
    target: FarmCoordinateSchema, farmerPosition: WorkerPositionSchema.optional(), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("destroy_building"), buildingId: z.uuid(), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("tend_perennial_crop"), action: z.enum(["plant", "harvest", "tend"]), crop: PerennialCropKeySchema,
    target: FarmCoordinateSchema, farmerPosition: WorkerPositionSchema.optional(), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("give_farmer_dates"), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("start_batch_planting"), crop: z.enum(["barley", "sesame"]).optional(), farmerPosition: WorkerPositionSchema.optional(), targets: z.array(FarmCoordinateSchema).min(1).max(MAX_BATCH_HARVEST_FIELDS + 2), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("start_batch_harvesting"), crop: z.enum(["barley", "sesame"]).optional(), farmerPosition: WorkerPositionSchema.optional(), targets: z.array(FarmCoordinateSchema).min(1).max(MAX_BATCH_HARVEST_FIELDS), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("advance_batch_planting"), batchId: z.uuid(), action: z.enum(["collect", "plant", "harvest", "finish", "stop"]), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("build_road"), target: FarmCoordinateSchema, targets: z.array(FarmCoordinateSchema).min(1).max(1024).optional(), farmerPosition: WorkerPositionSchema.optional(), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("destroy_road"), target: FarmCoordinateSchema, farmerPosition: WorkerPositionSchema.optional(), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("start_milling"), farmerPosition: WorkerPositionSchema.optional(), donkeyPosition: WorkerPositionSchema.optional(), recipe: MillRecipeSchema, worker: MillWorkerSchema.optional(), target: FarmCoordinateSchema, expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("hire_porter"), marketRoad: WorkerPositionSchema.optional(), idempotencyKey: z.uuid(), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("upgrade_building"), buildingId: z.uuid(), targetLevel: z.int().min(2), idempotencyKey: z.uuid(), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("mill_delivery"), action: z.enum(["pickup", "store"]), millId: z.uuid(), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("build_butcher_workshop"), target: FarmCoordinateSchema, expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("build_spinning_workshop"), target: FarmCoordinateSchema, expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("build_sheep_pen"), target: FarmCoordinateSchema, expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("build_oil_mill"), target: FarmCoordinateSchema, expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("build_mill"), target: FarmCoordinateSchema, expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("build_bread_oven"), target: FarmCoordinateSchema, expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("cook_meal"), fromFarm: z.boolean().optional(), interiorPosition: InteriorPositionSchema.optional(), meal: MealKeySchema, buildingId: z.uuid(), farmerPosition: WorkerPositionSchema.optional(), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("start_spinning"), farmerPosition: WorkerPositionSchema.optional(), buildingId: z.uuid(), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("start_baking"), farmerPosition: WorkerPositionSchema.optional(), buildingId: z.uuid(), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("shrine_offering"), buildingId: z.uuid(), item: z.enum(["bread", "beer"]), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("build_small_shrine"), target: FarmCoordinateSchema, expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("build_warehouse"), target: FarmCoordinateSchema, expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("production_delivery"), action: z.enum(["pickup", "store"]), buildingId: z.uuid(), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("destroy_ground_material"), groundItemId: z.uuid(), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("claim_farm_level"), expectedLevel: z.int().min(1).max(MAX_PLAYABLE_LEVEL - 1), expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("fishing"), action: z.enum(["start", "store", "release"]), target: FarmCoordinateSchema, expectedFarmVersion: z.int().positive() }),
  z.object({ type: z.literal("cast_fishing"), sessionId: z.uuid(), aim: z.number().min(0).max(1) }),
  z.object({ type: z.literal("cancel_fishing"), sessionId: z.uuid() }),
  z.object({
    type: z.literal("deliver_npc_request"),
    cycle: z.int().nonnegative(),
    slot: z.int().min(0).max(2),
    idempotencyKey: z.uuid(),
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("give_farmer_bread"),
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("give_farmer_beer"),
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("give_farmer_fish"),
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("brewery_supply"),
    action: z.enum(["collect_water", "pour_water", "deliver", "stock_jars", "start_brewing", "collect_beer", "give_beer"]),
    target: FarmCoordinateSchema,
    farmerPosition: FarmCoordinateSchema.optional(),
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("build_irrigation"),
    target: FarmCoordinateSchema,
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("build_brewery"),
    target: FarmCoordinateSchema,
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("build_granary"),
    target: FarmCoordinateSchema,
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("destroy_irrigation"),
    target: FarmCoordinateSchema,
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("plant_crop"),
    crop: CropKeySchema,
    target: FarmCoordinateSchema,
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("start_harvest_crop"),
    target: FarmCoordinateSchema,
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("complete_harvest_crop"),
    target: FarmCoordinateSchema,
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("start_gather_resource"),
    quantity: z.int().positive().max(100).optional(),
    farmerPosition: FarmCoordinateSchema.optional(),
    itemKey: GatherableResourceKeySchema,
    target: FarmCoordinateSchema,
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("complete_gather_resource"),
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("pickup_ground_item"),
    target: FarmCoordinateSchema,
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("drop_carried_item"),
    target: FarmCoordinateSchema,
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("deposit_carried_item"),
    storageId: z.union([z.literal("farm"), z.uuid()]).optional(),
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("deposit_carried_item_in_granary"),
    target: FarmCoordinateSchema,
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("withdraw_inventory_item"),
    itemKey: InventoryItemKeySchema,
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("withdraw_barley_from_granary"),
    target: FarmCoordinateSchema,
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("buy_from_npc_market"),
    itemKey: MarketItemKeySchema,
    quantity: z.int().positive(),
    expectedUnitPrice: z.int().positive(),
    idempotencyKey: z.uuid(),
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("sell_to_npc_market"),
    itemKey: MarketItemKeySchema,
    quantity: z.int().positive(),
    expectedUnitPrice: z.int().positive(),
    idempotencyKey: z.uuid(),
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("create_market_sell_order"),
    itemKey: MarketItemKeySchema,
    quantity: z.int().positive(),
    unitPrice: z.int().positive(),
    idempotencyKey: z.uuid(),
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("cancel_market_sell_order"),
    orderId: z.uuid(),
    expectedFarmVersion: z.int().positive()
  }),
  z.object({
    type: z.literal("buy_market_sell_order"),
    orderId: z.uuid(),
    quantity: z.int().positive().max(2147483647),
    expectedUnitPrice: z.int().positive().max(2147483647),
    idempotencyKey: z.uuid(),
    expectedFarmVersion: z.int().positive()
  })
]);

export type GameCommand = z.infer<typeof GameCommandSchema>;
