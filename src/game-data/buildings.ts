import { z } from "zod";

import type { InventoryItemKey } from "./inventoryItems";

export const farmBuildingTypes = ["butcherWorkshop", "spinningWorkshop", "sheepPen", "granary", "brewery", "mill", "oilMill", "breadOven", "smallShrine", "warehouse"] as const;

export const FarmBuildingTypeSchema = z.enum(farmBuildingTypes);

export type FarmBuildingType = z.infer<typeof FarmBuildingTypeSchema>;

// Estate-level caps; future progression can supply higher limits here.
export const FARM_BUILDING_LIMITS: Readonly<Partial<Record<FarmBuildingType, number>>> = { butcherWorkshop: 1, spinningWorkshop: 1, sheepPen: 1, granary: 1, smallShrine: 1, warehouse: 1 };

// Shared construction balance for both level-6 processing buildings.
const PROCESSING_BUILDING_CONSTRUCTION = {
  footprint: { columns: 2, rows: 2 },
  constructionDurationMs: 3 * 60 * 1_000,
  barleyStorageBonus: 0,
  materials: { reed: 4, clay: 6, brewingVessels: 2 }
} as const;

export const BREAD_OVEN_DEFINITION = {
  ...PROCESSING_BUILDING_CONSTRUCTION,
  materials: { reed: 4, clay: 6, bakingTools: 2 }
} as const;

export const FARM_BUILDING_DEFINITIONS = {
  butcherWorkshop: { footprint: { columns: 2, rows: 2 }, constructionDurationMs: 3 * 60_000, barleyStorageBonus: 0, materials: { clay: 6, reed: 2 } },
  spinningWorkshop: { footprint: { columns: 2, rows: 2 }, constructionDurationMs: 3 * 60_000, barleyStorageBonus: 0, materials: { clay: 6, reed: 2 } },
  sheepPen: { footprint: { columns: 2, rows: 2 }, constructionDurationMs: 3 * 60_000, barleyStorageBonus: 0, materials: { clay: 6 } },
  warehouse: {
    footprint: { columns: 2, rows: 2 },
    constructionDurationMs: 3 * 60_000,
    barleyStorageBonus: 20,
    materials: { reed: 4, clay: 6 }
  },
  smallShrine: {
    footprint: { columns: 1, rows: 1 },
    constructionDurationMs: 2 * 60_000,
    barleyStorageBonus: 0,
    materials: { reed: 2, clay: 4 }
  },
  breadOven: BREAD_OVEN_DEFINITION,
  oilMill: { footprint: { columns: 2, rows: 2 }, constructionDurationMs: 2 * 60_000, barleyStorageBonus: 0, materials: { reed: 2, clay: 4 } },
  mill: {
    footprint: { columns: 2, rows: 2 },
    constructionDurationMs: 2 * 60 * 1_000,
    barleyStorageBonus: 0,
    materials: { reed: 2, clay: 4 }
  },
  brewery: PROCESSING_BUILDING_CONSTRUCTION,
  granary: {
    footprint: { columns: 2, rows: 2 },
    constructionDurationMs: 2 * 60 * 1_000,
    barleyStorageBonus: 15,
    materials: {
      reed: 2,
      clay: 3
    }
  }
} as const satisfies Record<
  FarmBuildingType,
  {
    readonly footprint: {
      readonly columns: number;
      readonly rows: number;
    };
    readonly constructionDurationMs: number;
    readonly barleyStorageBonus: number;
    readonly materials: Partial<Record<InventoryItemKey, number>>;
  }
>;

export const buildingShekelCost = (type: FarmBuildingType): number => type === "butcherWorkshop" ? 40 : (type === "sheepPen" || type === "spinningWorkshop") ? 60 : 0;
