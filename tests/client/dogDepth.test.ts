import { expect, it } from "vitest";
import { FARM_BUILDING_DEFINITIONS } from "../../src/game-data/buildings";
import { dogDepth } from "../../src/client/game/phaser/dogDepth";
import { footprintFront, isoPoint } from "../../src/client/game/phaser/isometricProjection";

const buildings = { farmhouse: { columns: 2, rows: 2 }, market: { columns: 2, rows: 2 },
  ...Object.fromEntries(Object.entries(FARM_BUILDING_DEFINITIONS).map(([key, value]) => [key, value.footprint])) };
it.each(Object.entries(buildings))("keeps the dog in front along both front faces of %s", (type, size) => {
  const origin = { column: 3, row: 2 };
  const depth = type === "mill" || type === "oilMill"
    ? isoPoint({ column: origin.column + .5, row: origin.row + .5 }).y + 4
    : (type === "smallShrine" ? isoPoint(origin) : footprintFront(origin, size.columns, size.rows)).y - 24;
  const building = { ...origin, ...size, depth };
  for (let step = 0; step <= 200; step++) {
    const t = step / 200;
    for (const feet of [
      { column: origin.column - .5 + t * size.columns, row: origin.row + size.rows },
      { column: origin.column + size.columns, row: origin.row - .5 + t * size.rows },
    ]) expect(dogDepth(feet, [building])).toBeGreaterThan(depth);
  }
  const behind = { column: origin.column - 1, row: origin.row - 1 };
  expect(dogDepth(behind, [building])).toBe(isoPoint(behind).y + 2);
  expect(dogDepth(behind, [building])).toBeLessThan(depth);
});
it("does not raise the dog for distant buildings or depend on building iteration order", () => {
  const feet = { column: 0, row: 3 };
  const nearby = { column: 0, row: 1, columns: 2, rows: 2, depth: 96 };
  const distant = { column: 20, row: 1, columns: 2, rows: 2, depth: 600 };
  expect(dogDepth(feet, [distant])).toBe(isoPoint(feet).y + 2);
  expect(dogDepth(feet, [nearby, distant])).toBe(dogDepth(feet, [distant, nearby]));
  expect(dogDepth(feet, [nearby, distant])).toBe(98);
});

it("keeps a foreground building in front when the dog walks between two buildings", () => {
  const behindDog = { column: 0, row: 0, columns: 2, rows: 2, depth: 48 };
  const aheadOfDog = { column: 0, row: 3, columns: 2, rows: 2, depth: 120 };
  for (let column = -.5; column <= 1.5; column += .025) {
    const depth = dogDepth({ column, row: 2 }, [behindDog, aheadOfDog]);
    expect(depth).toBeGreaterThan(behindDog.depth);
    expect(depth).toBeLessThan(aheadOfDog.depth);
  }
});
