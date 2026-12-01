import { getBuildingFootprint } from "../../../game-core/farm/buildings";
import type { FarmBuildingType } from "../../../game-data/buildings";
import { INITIAL_FARM_CONFIG } from "../../../game-data/initialFarm";
import { FARM_MARKET_FOOTPRINT } from "../../../game-data/farmMarket";
import { footprintFront, type IsoCell } from "./isometricProjection";

type Building = IsoCell & { readonly id: string; readonly type: FarmBuildingType };
const lowBuildings: ReadonlySet<FarmBuildingType> = new Set(["mill", "oilMill", "sheepPen"]);

/** Only immediate neighbours along the bottom-right footprint edge matter. */
export const spinningWorkPosition = (workshop: Building, buildings: readonly Building[]) => {
  const besideRight = (tile: IsoCell) => tile.column === workshop.column + 2 &&
    tile.row >= workshop.row && tile.row < workshop.row + 2;
  const home = INITIAL_FARM_CONFIG.buildingBounds;
  const homeBlocks = workshop.column + 2 >= home.minimumColumn && workshop.column + 2 <= home.maximumColumn &&
    workshop.row <= home.maximumRow && workshop.row + 1 >= home.minimumRow;
  const flipX = homeBlocks || FARM_MARKET_FOOTPRINT.some(besideRight) || buildings.some(building =>
    building.id !== workshop.id && !lowBuildings.has(building.type) &&
    getBuildingFootprint(building.type, building).some(besideRight));
  const front = footprintFront(workshop, 2, 2);
  return { x: front.x + (flipX ? -28 : 28), y: front.y - 30, depth: front.y - 23, flipX };
};
