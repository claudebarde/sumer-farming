import type { FarmSnapshot } from "../../../schemas/farm";
import { getBuildingFootprint, validateBuildingPlacement, type BuildingPlacementRule } from "../../../game-core/farm/buildings";
import { preservesBuildingAccess } from "../../../game-core/farm/buildingAccess";
import { findLoadingTile } from "../../../game-core/farm/roads";
import { FARM_BUILDING_DEFINITIONS, buildingShekelCost } from "../../../game-data/buildings";
import { farmOrigin, presentCanals } from "./isometricFarm";
import type { IsoCell } from "./isometricProjection";
import { granaryLimitForLevel } from "../../../game-data/progression";
import { plantingBlocker } from "./isometricPlanting";
import { isClearableScenery } from "../../../game-data/farmObjects";

export type PlaceableBuilding = "butcherWorkshop" | "spinningWorkshop" | "sheepPen" | "oilMill" | "granary" | "mill" | "breadOven" | "brewery" | "smallShrine" | "warehouse";
export const constructionNames = { butcherWorkshop: "butcher’s workshop", spinningWorkshop: "spinning workshop", sheepPen: "sheep pen", oilMill: "oil mill", granary: "granary", mill: "mill", breadOven: "bread oven", brewery: "brewery", smallShrine: "small shrine", warehouse: "warehouse" } as const;
export const constructionCommands = { butcherWorkshop: "build_butcher_workshop", spinningWorkshop: "build_spinning_workshop", sheepPen: "build_sheep_pen", oilMill: "build_oil_mill", granary: "build_granary", mill: "build_mill", breadOven: "build_bread_oven", brewery: "build_brewery", smallShrine: "build_small_shrine", warehouse: "build_warehouse" } as const;
export const constructionSummary = (type: PlaceableBuilding) => {
  const definition = FARM_BUILDING_DEFINITIONS[type];
  return `Build ${constructionNames[type]} · ${buildingShekelCost(type) ? `${buildingShekelCost(type)} shekels · ` : ""}${Object.entries(definition.materials).map(([key, quantity]) => `${quantity} ${key === "bakingTools" ? "baking tools" : key === "brewingVessels" ? "brewing jars" : key}`).join(" · ")} · ${definition.constructionDurationMs / 60000} minutes`;
};
const availableMaterials = (snapshot: FarmSnapshot) => ({
  reed: [...snapshot.inventory, ...snapshot.groundItems].filter(i => i.itemKey === "reed").reduce((sum, i) => sum + i.quantity, 0),
  clay: [...snapshot.inventory, ...snapshot.groundItems].filter(i => i.itemKey === "clay").reduce((sum, i) => sum + i.quantity, 0),
  bakingTools: snapshot.inventory.find(i => i.itemKey === "bakingTools")?.quantity ?? 0,
  brewingVessels: snapshot.inventory.find(i => i.itemKey === "brewingVessels")?.quantity ?? 0,
});
/** Non-material status; material shortages are already shown by the requirement rows. */
export const buildingAvailabilityBlocker = (snapshot: FarmSnapshot, now: number, type: PlaceableBuilding): string | null => {
  const unlock = { butcherWorkshop: 13, spinningWorkshop: 12, sheepPen: 12, oilMill: 10, granary: 2, mill: 5, breadOven: 6, brewery: 6, smallShrine: 8, warehouse: 8 }[type];
  if ((snapshot.farm.progression?.level ?? 1) < unlock) return `Unlock at level ${unlock}`;
  if (snapshot.buildings.filter(b => b.type === type).length >= (type === "granary" ? granaryLimitForLevel(snapshot.farm.progression?.level ?? 1) : 1)) return "Already built";
  if (snapshot.farm.carriedItem) return "Empty the farmer’s hands first.";
  return plantingBlocker(snapshot, now);
};
export const buildingBuildBlocker = (snapshot: FarmSnapshot, now: number, type: PlaceableBuilding): string | null => {
  const availability = buildingAvailabilityBlocker(snapshot, now, type);
  if (availability) return availability;
  if (snapshot.player.shekelBalance < buildingShekelCost(type)) return `Requires ${buildingShekelCost(type)} shekels.`;
  for (const [key, required] of Object.entries(FARM_BUILDING_DEFINITIONS[type].materials)) {
    const available = availableMaterials(snapshot)[key as keyof ReturnType<typeof availableMaterials>];
    if (available < required) return key === "bakingTools" ? `Buy ${required} baking tools at the baking market.`
      : key === "brewingVessels" ? `Buy ${required} brewing jars at the beer market.`
      : type === "sheepPen" ? `Gather ${required} ${key}.` : `Gather ${"reed" in FARM_BUILDING_DEFINITIONS[type].materials ? FARM_BUILDING_DEFINITIONS[type].materials.reed : 0} reed and ${FARM_BUILDING_DEFINITIONS[type].materials.clay} clay.`;
  }
  return null;
};

/** Spatial-only mock: never spends materials or writes a building. Existing
 * buildings still occupy space, but ownership/cost/level gates are bypassed. */
export const mockGranaryPlacement = (snapshot: FarmSnapshot, target: IsoCell, farmer: IsoCell, now: number, real = false, type: PlaceableBuilding = "granary") => {
  const footprint = getBuildingFootprint(type, target);
  const occupied = new Set([
    ...getBuildingFootprint("granary", farmOrigin),
    ...snapshot.buildings.flatMap(b => getBuildingFootprint(b.type, b)),
    ...snapshot.objects.filter(object => !isClearableScenery(object.type)), ...snapshot.crops, ...snapshot.groundItems,
    ...presentCanals(snapshot, now),
    { column: Math.round(farmer.column), row: Math.round(farmer.row) }
  ].map(p => `${p.column}:${p.row}`));
  const reserved = snapshot.buildings.flatMap(b => b.loadingTile ? [b.loadingTile] : []);
  const validation = validateBuildingPlacement({ building: type, target,
    existingBuildings: real ? snapshot.buildings : [], granaryLimit: real ? granaryLimitForLevel(snapshot.farm.progression?.level ?? 1) : undefined,
    occupiedCoordinates: occupied, carriedItem: real ? snapshot.farm.carriedItem?.itemKey ?? null : null,
    availableMaterials: real ? availableMaterials(snapshot) : FARM_BUILDING_DEFINITIONS[type].materials,
    roads: snapshot.farm.roads, reservedLoadingTiles: reserved });
  const rule: BuildingPlacementRule = validation.type === "valid" &&
    !preservesBuildingAccess({ buildings: [...snapshot.buildings, { ...target, type }] })
    ? { type: "access_blocked" } : validation;
  return { footprint, rule, loading: rule.type === "valid"
    ? findLoadingTile(footprint, snapshot.farm.roads, reserved, occupied, { building: type, now }) : null };
};

export const granaryPlacement = (snapshot: FarmSnapshot, target: IsoCell, farmer: IsoCell, now: number) =>
  mockGranaryPlacement(snapshot, target, farmer, now, true);

export const granaryBuildBlocker = (snapshot: FarmSnapshot, now: number) => buildingBuildBlocker(snapshot, now, "granary");
export const buildingPlacement = (snapshot: FarmSnapshot, target: IsoCell, farmer: IsoCell, now: number, type: PlaceableBuilding) =>
  mockGranaryPlacement(snapshot, target, farmer, now, true, type);
