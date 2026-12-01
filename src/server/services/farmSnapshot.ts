import { readLevel12Work } from "./level12History";
import { readLevel11Work } from "./level11History";
import { readPlayerPoints, readConstructionAwards } from "./playerPoints";
import { settleZigguratRewards } from "./zigguratRewards";
import { zigguratRewards } from "../db/schema";
import { asc, eq, sql } from "drizzle-orm";

import type { FarmSnapshot } from "../../schemas/farm";
import type { DatabaseTransaction } from "../db/client";
import {
  farmCrops,
  farmBuildings,
  farmGroundItems,
  farmImprovements,
  farmInventory,
  farmObjects,
  farms,
  players
} from "../db/schema";
import { shekelTransactions } from "../db/schema";
import { removeCompletedImprovementDestructions } from "./farmImprovementLifecycle";
import { advanceFarmLifecycle } from "./farmLifecycle";
import { readyBuildings } from "../../game-core/farm/buildingReadiness";

type FarmRecord = typeof farms.$inferSelect;

export const readFarmSnapshot = async (
  transaction: DatabaseTransaction,
  farm: FarmRecord,
  created: boolean
): Promise<FarmSnapshot> => {
  const currentFarm = await advanceFarmLifecycle(
    transaction,
    farm,
    new Date()
  );
  await removeCompletedImprovementDestructions(
    transaction,
    currentFarm.id,
    new Date()
  );

  const [player] = await transaction
    .select({ shekelBalance: players.shekelBalance })
    .from(players)
    .where(eq(players.id, currentFarm.playerId))
    .limit(1);

  if (player === undefined) {
    throw new Error("The farm owner could not be found");
  }

  const inventory = await transaction
    .select({
      itemKey: farmInventory.itemKey,
      quantity: farmInventory.quantity,
      locations: farmInventory.locations
    })
    .from(farmInventory)
    .where(eq(farmInventory.farmId, currentFarm.id))
    .orderBy(asc(farmInventory.itemKey));
  const objects = await transaction
    .select({
      id: farmObjects.id,
      type: farmObjects.type,
      column: farmObjects.column,
      row: farmObjects.row
    })
    .from(farmObjects)
    .where(eq(farmObjects.farmId, currentFarm.id))
    .orderBy(asc(farmObjects.row), asc(farmObjects.column));
  const groundItems = await transaction
    .select({
      id: farmGroundItems.id,
      itemKey: farmGroundItems.itemKey,
      quantity: farmGroundItems.quantity,
      column: farmGroundItems.column,
      row: farmGroundItems.row,
      expiresAt: farmGroundItems.expiresAt
    })
    .from(farmGroundItems)
    .where(eq(farmGroundItems.farmId, currentFarm.id))
    .orderBy(asc(farmGroundItems.row), asc(farmGroundItems.column));
  const crops = await transaction
    .select({
      id: farmCrops.id,
      cropKey: farmCrops.cropKey,
      decayEligible: farmCrops.decayEligible,
      festivalGrowth: farmCrops.festivalGrowth,
      column: farmCrops.column,
      row: farmCrops.row,
      sowingStartedAt: farmCrops.sowingStartedAt,
      plantedAt: farmCrops.plantedAt,
      growthCompletesAt: farmCrops.growthCompletesAt,
      harvestStartedAt: farmCrops.harvestStartedAt,
      harvestCompletesAt: farmCrops.harvestCompletesAt
    })
    .from(farmCrops)
    .where(eq(farmCrops.farmId, currentFarm.id))
    .orderBy(asc(farmCrops.row), asc(farmCrops.column));
  const improvements = await transaction
    .select({
      id: farmImprovements.id,
      type: farmImprovements.type,
      column: farmImprovements.column,
      row: farmImprovements.row,
      startedAt: farmImprovements.startedAt,
      completesAt: farmImprovements.completesAt,
      destroyStartedAt: farmImprovements.destroyStartedAt,
      destroyCompletesAt: farmImprovements.destroyCompletesAt
    })
    .from(farmImprovements)
    .where(eq(farmImprovements.farmId, currentFarm.id))
    .orderBy(asc(farmImprovements.row), asc(farmImprovements.column));
  const buildings = await transaction
    .select({
      id: farmBuildings.id,
      loadingTile: farmBuildings.loadingTile,
      type: farmBuildings.type,
      column: farmBuildings.column,
      row: farmBuildings.row,
      storedBarley: farmBuildings.storedBarley,
      brewingBarley: farmBuildings.brewingBarley,
      brewingWater: farmBuildings.brewingWater,
      emptyBeerJars: farmBuildings.emptyBeerJars,
      beerReadyAt: farmBuildings.beerReadyAt,
      beerServed: farmBuildings.beerServed,
      startedAt: farmBuildings.startedAt,
      completesAt: farmBuildings.completesAt
    })
    .from(farmBuildings)
    .where(eq(farmBuildings.farmId, currentFarm.id))
    .orderBy(asc(farmBuildings.row), asc(farmBuildings.column));

  // Re-arm immediately on every material-changing command's returned snapshot,
  // even if no browser observes the intermediate insufficient-material state.
  const ready = readyBuildings({ inventory, groundItems, buildings }, currentFarm.level);
  const workStats = currentFarm.level === 12
    ? await readLevel12Work(transaction, currentFarm)
    : await readLevel11Work(transaction, currentFarm);
  const announced = workStats.buildingReadyAnnounced ?? [];
  const retained = announced.filter(building => ready.includes(building));
  const progressionStats = retained.length === announced.length ? workStats
    : { ...workStats, buildingReadyAnnounced: retained };
  if (progressionStats !== workStats) {
    await transaction.update(farms).set({ progressionStats }).where(eq(farms.id, currentFarm.id));
  }
  const [achievements] = await transaction.select({
    breadSold: sql<number>`coalesce(sum(case when ${shekelTransactions.type} = 'market_sale' and ${shekelTransactions.itemKey} = 'bread' then ${shekelTransactions.itemQuantity} else 0 end), 0)::int`,
    barleySold: sql<number>`coalesce(sum(case when ${shekelTransactions.type} = 'market_sale' and ${shekelTransactions.itemKey} = 'barley' then ${shekelTransactions.itemQuantity} else 0 end), 0)::int`,
    beerSold: sql<number>`coalesce(sum(case when ${shekelTransactions.type} = 'market_sale' and ${shekelTransactions.itemKey} = 'beer' then ${shekelTransactions.itemQuantity} else 0 end), 0)::int`,
    requestsDelivered: sql<number>`count(*) filter (where ${shekelTransactions.type} = 'request_reward')::int`
  }).from(shekelTransactions).where(eq(shekelTransactions.playerId, currentFarm.playerId));
  await settleZigguratRewards(transaction, { type: "player", playerId: currentFarm.playerId });
  const rewards = await transaction.select().from(zigguratRewards).where(eq(zigguratRewards.playerId, currentFarm.playerId));
  return {
    rewards: rewards.map(r => ({ id: r.id, objectId: r.objectId, awardedAt: r.awardedAt.toISOString() })),
    created,
    player: { ...player, points: await readPlayerPoints(transaction, currentFarm.playerId), constructionAwards: await readConstructionAwards(transaction, currentFarm.playerId) },
    farm: {
      homeAppearance: currentFarm.homeAppearance,
      sleep: currentFarm.sleep,
      farmerProfile: currentFarm.farmerProfile,
      roads: currentFarm.roads.map(road => ({ ...road, approachPath: road.approachPath ? [...road.approachPath] : undefined })),
      milling: currentFarm.milling,
      production: currentFarm.production,
      millGoods: currentFarm.millGoods,
      progression: { level: currentFarm.level, stats: progressionStats, ...achievements! },
      id: currentFarm.id,
      playerId: currentFarm.playerId,
      version: currentFarm.version,
      household: {
        cultivationStartedAt:
          currentFarm.cultivationStartedAt?.toISOString() ?? null,
        nextBarleyConsumptionAt:
          currentFarm.nextBarleyConsumptionAt?.toISOString() ?? null,
        hungrySince: currentFarm.hungrySince?.toISOString() ?? null,
        happiness: currentFarm.happiness,
        lastBeerAt: currentFarm.lastBeerAt?.toISOString() ?? null,
        lastBreadAt: currentFarm.lastBreadAt?.toISOString() ?? null,
        lastFishAt: currentFarm.lastFishAt?.toISOString() ?? null
      },
      fishing: currentFarm.fishing === null ? null : { ...currentFarm.fishing, serverNow: Date.now() },
      carriedItem:
        currentFarm.carriedItemKey === null
          ? null
          : {
              itemKey: currentFarm.carriedItemKey,
              quantity: currentFarm.carriedItemQuantity,
              expiresAt:
                currentFarm.carriedItemExpiresAt?.toISOString() ?? null
            },
      gathering:
        currentFarm.gatheringItemKey === null ||
        currentFarm.gatheringColumn === null ||
        currentFarm.gatheringRow === null ||
        currentFarm.gatheringStartedAt === null ||
        currentFarm.gatheringCompletesAt === null
          ? null
          : {
              itemKey: currentFarm.gatheringItemKey,
              target: {
                column: currentFarm.gatheringColumn,
                row: currentFarm.gatheringRow
              },
              startedAt: currentFarm.gatheringStartedAt.toISOString(),
              completesAt: currentFarm.gatheringCompletesAt.toISOString()
            }
    },
    inventory: inventory.map(entry => entry.locations === null ? { itemKey: entry.itemKey, quantity: entry.quantity } : entry),
    objects,
    groundItems: groundItems.map(item => ({
      ...item,
      expiresAt: item.expiresAt?.toISOString() ?? null
    })),
    crops: crops.map(crop => ({
      ...crop,
      sowingStartedAt: crop.sowingStartedAt.toISOString(),
      plantedAt: crop.plantedAt.toISOString(),
      growthCompletesAt: crop.growthCompletesAt.toISOString(),
      harvestStartedAt: crop.harvestStartedAt?.toISOString() ?? null,
      harvestCompletesAt: crop.harvestCompletesAt?.toISOString() ?? null
    })),
    improvements: improvements.map(improvement => ({
      ...improvement,
      startedAt: improvement.startedAt.toISOString(),
      completesAt: improvement.completesAt.toISOString(),
      destroyStartedAt: improvement.destroyStartedAt?.toISOString() ?? null,
      destroyCompletesAt:
        improvement.destroyCompletesAt?.toISOString() ?? null
    })),
    buildings: buildings.map(building => ({
      ...building,
      beerReadyAt: building.beerReadyAt?.toISOString() ?? null,
      startedAt: building.startedAt.toISOString(),
      completesAt: building.completesAt.toISOString()
    }))
  };
};
