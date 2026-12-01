import { assertFarmerAvailable, FarmerUnavailableError } from "./farmerAvailability";
import { setStoredQuantity } from "./physicalStorage";
import { findLoadingTile } from "../../game-core/farm/roads";
import { granaryLimitForLevel } from "../../game-data/progression";
import { and, eq, inArray, sql } from "drizzle-orm";
import { farmDecorationTypes, isClearableScenery } from "../../game-data/farmObjects";
import { Clock, Data, Effect } from "effect";
import { match } from "ts-pattern";

import {
  getBuildingFootprint,
  validateBuildingPlacement,
  type BuildingCoordinate,
  type BuildingPlacementRule
} from "../../game-core/farm/buildings";
import { FARM_BUILDING_DEFINITIONS, buildingShekelCost, type FarmBuildingType } from "../../game-data/buildings";
import { INITIAL_FARM_CONFIG } from "../../game-data/initialFarm";
import type { InventoryItemKey } from "../../game-data/inventoryItems";
import type { FarmSnapshot } from "../../schemas/farm";
import type { Database } from "../db/client";
import {
  players, shekelTransactions,
  farmBuildings,
  farmInventory,
  farmCrops,
  farmGroundItems,
  farmImprovements,
  farmObjects,
  farms
} from "../db/schema";
import { removeCompletedImprovementDestructions } from "./farmImprovementLifecycle";
import { readFarmSnapshot } from "./farmSnapshot";
import { advanceFarmLifecycle } from "./farmLifecycle";
import { preservesBuildingAccess } from "../../game-core/farm/buildingAccess";

type BuildFarmBuildingRule =
  | { readonly type: "farm_not_found" }
  | {
      readonly type: "version_conflict";
      readonly expectedVersion: number;
      readonly actualVersion: number;
    }
  | { readonly type: "farmer_busy" }
  | Exclude<BuildingPlacementRule, { readonly type: "valid" }>;

export class BuildFarmBuildingRuleError extends Data.TaggedError(
  "BuildFarmBuildingRuleError"
)<{
  readonly rule: BuildFarmBuildingRule;
}> {}

export class BuildFarmBuildingPersistenceError extends Data.TaggedError(
  "BuildFarmBuildingPersistenceError"
)<{
  readonly cause: unknown;
}> {}

export type BuildFarmBuildingError = FarmerUnavailableError
  | BuildFarmBuildingRuleError
  | BuildFarmBuildingPersistenceError;

type BuildFarmBuildingInput = {
  readonly building: FarmBuildingType;
  readonly playerId: string;
  readonly target: BuildingCoordinate;
  readonly expectedFarmVersion: number;
};

type DatabaseOutcome =
  | { readonly type: "success"; readonly snapshot: FarmSnapshot }
  | { readonly type: "rule_error"; readonly rule: BuildFarmBuildingRule };

const coordinateKey = ({ column, row }: BuildingCoordinate): string =>
  `${column}:${row}`;

const addInitialFarmBuildingCoordinates = (coordinates: Set<string>): void => {
  const { buildingBounds } = INITIAL_FARM_CONFIG;

  for (
    let row = buildingBounds.minimumRow;
    row <= buildingBounds.maximumRow;
    row += 1
  ) {
    for (
      let column = buildingBounds.minimumColumn;
      column <= buildingBounds.maximumColumn;
      column += 1
    ) {
      coordinates.add(coordinateKey({ column, row }));
    }
  }
};

const consumeGroundMaterial = async (
  transaction: Parameters<Parameters<Database["transaction"]>[0]>[0],
  items: readonly (typeof farmGroundItems.$inferSelect)[],
  itemKey: InventoryItemKey,
  requiredQuantity: number
): Promise<void> => {
  let remaining = requiredQuantity;

  for (const item of items.filter(candidate => candidate.itemKey === itemKey)) {
    if (remaining === 0) {
      break;
    }

    const consumed = Math.min(remaining, item.quantity);

    if (consumed === item.quantity) {
      await transaction
        .delete(farmGroundItems)
        .where(eq(farmGroundItems.id, item.id));
    } else {
      await transaction
        .update(farmGroundItems)
        .set({ quantity: item.quantity - consumed })
        .where(eq(farmGroundItems.id, item.id));
    }

    remaining -= consumed;
  }
};

export const buildFarmBuilding = (
  database: Database,
  input: BuildFarmBuildingInput
): Effect.Effect<FarmSnapshot, BuildFarmBuildingError> =>
  Effect.gen(function* () {
    const buildingType = input.building;
    const currentTimeMillis = yield* Clock.currentTimeMillis;
    const startedAt = new Date(currentTimeMillis);
    const completesAt = new Date(
      currentTimeMillis +
        FARM_BUILDING_DEFINITIONS[buildingType].constructionDurationMs
    );
    const outcome = yield* Effect.tryPromise({
      try: (): Promise<DatabaseOutcome> =>
        database.transaction(async transaction => {
          const loadedFarm = (
            await transaction
              .select()
              .from(farms)
              .where(eq(farms.playerId, input.playerId))
              .limit(1)
              .for("update")
          )[0];

          if (loadedFarm === undefined) {
            return { type: "rule_error", rule: { type: "farm_not_found" } };
          }
          const farm = await advanceFarmLifecycle(
            transaction,
            loadedFarm,
            startedAt
          );
          assertFarmerAvailable(farm);

          if (loadedFarm.version !== input.expectedFarmVersion) {
            return {
              type: "rule_error",
              rule: {
                type: "version_conflict",
                expectedVersion: input.expectedFarmVersion,
                actualVersion: loadedFarm.version
              }
            };
          }

          if (buildingType === "butcherWorkshop" && farm.level < 13) return { type: "rule_error", rule: { type: "level_required", level: 13 } };
          if ((buildingType === "sheepPen" || buildingType === "spinningWorkshop") && farm.level < 12) return { type: "rule_error", rule: { type: "level_required", level: 12 } };

          if (farm.gatheringItemKey !== null) {
            return { type: "rule_error", rule: { type: "farmer_busy" } };
          }

          await removeCompletedImprovementDestructions(
            transaction,
            farm.id,
            startedAt
          );

          // A transaction uses one PostgreSQL connection; await each query.
          const groundItems = await transaction
                .select()
                .from(farmGroundItems)
                .where(eq(farmGroundItems.farmId, farm.id));
          const crops = await transaction
                .select({ column: farmCrops.column, row: farmCrops.row })
                .from(farmCrops)
                .where(eq(farmCrops.farmId, farm.id));
          const improvements = await transaction
                .select({
                  column: farmImprovements.column,
                  row: farmImprovements.row
                })
                .from(farmImprovements)
                .where(eq(farmImprovements.farmId, farm.id));
          const objects = await transaction
                .select({ type: farmObjects.type, column: farmObjects.column, row: farmObjects.row })
                .from(farmObjects)
                .where(eq(farmObjects.farmId, farm.id));
          const buildings = await transaction
                .select({
                  type: farmBuildings.type,
                  loadingTile: farmBuildings.loadingTile,
                  column: farmBuildings.column,
                  row: farmBuildings.row
                })
                .from(farmBuildings)
                .where(eq(farmBuildings.farmId, farm.id));
          const occupiedCoordinates = new Set<string>();
          addInitialFarmBuildingCoordinates(occupiedCoordinates);

          for (const occupant of [
            ...groundItems,
            ...crops,
            ...improvements,
            ...objects.filter(object => !isClearableScenery(object.type))
          ]) {
            occupiedCoordinates.add(coordinateKey(occupant));
          }

          for (const building of buildings) {
            for (const coordinate of getBuildingFootprint(
              building.type,
              building
            )) {
              occupiedCoordinates.add(coordinateKey(coordinate));
            }
          }

          const [vessels] = await transaction.select().from(farmInventory).where(and(eq(farmInventory.farmId, farm.id), eq(farmInventory.itemKey, "brewingVessels"))).for("update");
          const [bakingTools] = await transaction.select().from(farmInventory).where(and(eq(farmInventory.farmId, farm.id), eq(farmInventory.itemKey, "bakingTools"))).for("update");
          const storedMaterials = await transaction.select().from(farmInventory).where(eq(farmInventory.farmId, farm.id)).for("update");
          const availableMaterials = groundItems.reduce<
            Partial<Record<InventoryItemKey, number>>
          >(
            (quantities, item) => ({
              ...quantities,
              [item.itemKey]:
                (quantities[item.itemKey] ?? 0) + item.quantity
            }),
            { reed: storedMaterials.find(i => i.itemKey === "reed")?.quantity ?? 0,
              clay: storedMaterials.find(i => i.itemKey === "clay")?.quantity ?? 0,
              brewingVessels: vessels?.quantity ?? 0, bakingTools: bakingTools?.quantity ?? 0 }
          );
          const placement = validateBuildingPlacement({
            roads: farm.roads,
            reservedLoadingTiles: buildings.flatMap(b => b.loadingTile ? [b.loadingTile] : []),
            granaryLimit: granaryLimitForLevel(farm.level),
            existingBuildings: buildings,
            building: buildingType,
            target: input.target,
            occupiedCoordinates,
            carriedItem: farm.carriedItemKey,
            availableMaterials
          });

          if (placement.type !== "valid") {
            return { type: "rule_error", rule: placement };
          }

          if (!preservesBuildingAccess({ buildings: [...buildings, { ...input.target, type: buildingType }] })) {
            return { type: "rule_error", rule: { type: "access_blocked" } };
          }

          const shekelCost = buildingShekelCost(buildingType);
          const [player] = shekelCost > 0 ? await transaction.select().from(players)
            .where(eq(players.id, input.playerId)).for("update") : [];
          if (shekelCost > 0 && (!player || player.shekelBalance < shekelCost))
            return { type: "rule_error", rule: { type: "insufficient_shekels", required: shekelCost } };

          const [building] = await transaction
            .insert(farmBuildings)
            .values({
              farmId: farm.id,
              type: buildingType,
              loadingTile: findLoadingTile(getBuildingFootprint(buildingType, input.target), farm.roads, buildings.flatMap(b => b.loadingTile ? [b.loadingTile] : []), occupiedCoordinates, { building: buildingType }),
              column: input.target.column,
              row: input.target.row,
              startedAt,
              completesAt
            })
            .onConflictDoNothing()
            .returning({ id: farmBuildings.id });

          if (building === undefined) {
            return {
              type: "rule_error",
              rule: { type: "footprint_occupied" }
            };
          }

          if (player && shekelCost > 0) {
            const balanceAfter = player.shekelBalance - shekelCost;
            await transaction.update(players).set({ shekelBalance: balanceAfter, updatedAt: startedAt }).where(eq(players.id, player.id));
            await transaction.insert(shekelTransactions).values({ playerId: player.id,
              idempotencyKey: building.id, type: "building_construction", delta: -shekelCost, balanceAfter });
          }

          // Clear only accepted building footprints, atomically with construction.
          for (const tile of getBuildingFootprint(buildingType, input.target)) {
            await transaction.delete(farmObjects).where(and(
              eq(farmObjects.farmId, farm.id), eq(farmObjects.column, tile.column),
              eq(farmObjects.row, tile.row), inArray(farmObjects.type, [...farmDecorationTypes])
            ));
          }

          for (const [itemKey, quantity] of Object.entries(
            FARM_BUILDING_DEFINITIONS[buildingType].materials
          ) as [InventoryItemKey, number][]) {
            if (itemKey === "brewingVessels" || itemKey === "bakingTools") {
              // Permanent equipment is required, but never consumed by construction.
              continue;
            }
            await consumeGroundMaterial(
              transaction,
              groundItems,
              itemKey,
              Math.max(0, quantity - (storedMaterials.find(i => i.itemKey === itemKey)?.quantity ?? 0))
            );
            const fromStorage = Math.min(quantity, storedMaterials.find(i => i.itemKey === itemKey)?.quantity ?? 0);
            if (fromStorage > 0) await setStoredQuantity(transaction, farm.id, itemKey,
              (storedMaterials.find(i => i.itemKey === itemKey)?.quantity ?? 0) - fromStorage, startedAt);
          }

          const [updatedFarm] = await transaction
            .update(farms)
            .set({
              version: sql`${farms.version} + 1`,
              updatedAt: startedAt
            })
            .where(eq(farms.id, farm.id))
            .returning();

          return updatedFarm === undefined
            ? { type: "rule_error", rule: { type: "farm_not_found" } }
            : {
                type: "success",
                snapshot: await readFarmSnapshot(
                  transaction,
                  updatedFarm,
                  false
                )
              };
        }),
      catch: cause => cause instanceof FarmerUnavailableError ? cause : new BuildFarmBuildingPersistenceError({ cause })
    });

    return yield* match(outcome)
      .with({ type: "success" }, ({ snapshot }) => Effect.succeed(snapshot))
      .with({ type: "rule_error" }, ({ rule }) =>
        Effect.fail(new BuildFarmBuildingRuleError({ rule }))
      )
      .exhaustive();
  });
