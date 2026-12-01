import { isoPoint, type IsoCell } from "./isometricProjection";

export type DogDepthBuilding = IsoCell & {
  readonly columns: number;
  readonly rows: number;
  readonly depth: number;
};

/** Resolve the front faces from the feet, not a single horizontal sprite baseline. */
export const dogDepth = (position: IsoCell, buildings: readonly DogDepthBuilding[]): number => {
  const feet = isoPoint(position);
  let depth = feet.y + 2;
  for (const building of buildings) {
    const left = isoPoint({ column: building.column - .5, row: building.row + building.rows - .5 }).x;
    const right = isoPoint({ column: building.column + building.columns - .5, row: building.row - .5 }).x;
    // Include the dog's half-width as its body crosses the side corner.
    if (feet.x + 28 < left || feet.x - 28 > right) continue;
    const inFront = position.column >= building.column + building.columns - .5 ||
      position.row >= building.row + building.rows - .5;
    if (inFront) depth = Math.max(depth, building.depth + 2);
  }
  return depth;
};
