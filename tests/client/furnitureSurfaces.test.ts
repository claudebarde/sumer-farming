import { expect, it } from "vitest";
import { furnitureLayoutError, furnitureObstacles } from "../../src/game-core/home/furniture";
import { furnitureAtPointer, furniturePosition, furnitureOrientation, removeFurniture, replaceFurniture, tabletopLayoutError } from "../../src/game-core/home/furnitureSurfaces";
import { FurnitureLayoutSchema } from "../../src/schemas/homeFurniture";
import type { FurniturePlacement } from "../../src/game-data/homeFurniture";

const table: FurniturePlacement = { key: "wooden-table", x: 850, y: 700 };
const bowl: FurniturePlacement = { key: "clay-bowl", x: 70, y: 35, surface: "table" };
const second: FurniturePlacement = { key: "clay-bowl-2", x: 119, y: 60, surface: "table" };
const layout = [table, bowl, second];
it("supports the earned cup on a table and returns it when the table is put away", () => {
  const cup: FurniturePlacement = { ...bowl, key: "golden-drinking-cup" };
  expect(furnitureLayoutError([table, cup])).toBeNull();
  expect(FurnitureLayoutSchema.parse([table, cup])).toEqual([table, cup]);
  expect(removeFurniture([table, cup], "wooden-table")).toEqual([]);
});
it("accepts two separate bowls on the tabletop and persists their attachment", () => {
  expect(furnitureLayoutError(layout)).toBeNull();
  expect(FurnitureLayoutSchema.parse(layout)).toEqual(layout);
  expect(furnitureObstacles(layout)).toHaveLength(1);
});
it("rejects unsupported, orphaned, overlapping or overhanging tabletop items", () => {
  expect(tabletopLayoutError([bowl])).not.toBeNull();
  expect(FurnitureLayoutSchema.safeParse([{ ...bowl, key: "plain-jar" }]).success).toBe(false);
  expect(tabletopLayoutError([table, bowl, { ...second, x: 71, y: 35 }])).not.toBeNull();
  expect(tabletopLayoutError([table, { ...bowl, x: 68, y: 3 }])).not.toBeNull();
  expect(furnitureLayoutError([table, { key: "clay-bowl", x: 850, y: 700 }])).not.toBeNull();
});
it("moves and mirrors bowls with their table and resolves pointer placement", () => {
  const before = furniturePosition(bowl, layout);
  const moved = replaceFurniture(layout, { ...table, x: 900, y: 720 });
  expect(furniturePosition(bowl, moved)).toEqual({ x: before.x + 50, y: before.y + 20 });
  const mirrored = replaceFurniture(layout, { ...table, orientation: "mirrored" });
  const after = furniturePosition(bowl, mirrored);
  expect(after).toEqual({ x: 2 * table.x - before.x, y: before.y });
  const placed = furnitureAtPointer(bowl.key, after, "original", mirrored);
  expect(placed.surface).toBe("table");
  expect(placed.x).toBeCloseTo(bowl.x);
  expect(placed.y).toBeCloseTo(bowl.y);
  expect(furnitureAtPointer(bowl.key, {x: 700, y: 700}, "original", layout).surface).toBeUndefined();
  expect(layout[0]).toEqual(table);
});
it("returns attached bowls when putting the table away, leaving floor furniture alone", () => {
  const floor: FurniturePlacement = {key: "wooden-stool", x: 600, y: 600};
  expect(removeFurniture([...layout, floor], "wooden-table")).toEqual([floor]);
  expect(removeFurniture(layout, "clay-bowl")).toEqual([table, second]);
});

it("places a cushion on the floor or mat, carrying it with the moved and rotated mat", () => {
  const mat: FurniturePlacement = { key: "reed-mat", x: 1050, y: 490 };
  const cushion: FurniturePlacement = { key: "wool-cushion", surface: "mat", x: 105, y: 30 };
  const room = [mat, cushion];
  expect(FurnitureLayoutSchema.safeParse(room).success).toBe(true);
  expect(furnitureLayoutError(room)).toBeNull();
  const point = furniturePosition(cushion, room);
  expect(furnitureAtPointer(cushion.key, point, "original", room).surface).toBe("mat");
  const moved = replaceFurniture(room, { ...mat, x: 1070, y: 500 });
  expect(furniturePosition(cushion, moved)).toEqual({ x: point.x + 20, y: point.y + 10 });
  const rotated = replaceFurniture(room, { ...mat, orientation: "mirrored" });
  expect(furnitureOrientation(cushion, rotated)).toBe("mirrored");
  expect(furniturePosition(cushion, rotated)).toEqual({ x: 2 * mat.x - point.x, y: point.y });
  expect(removeFurniture(room, "reed-mat")).toEqual([]);
  expect(furnitureLayoutError([{ key: "wool-cushion", x: 850, y: 700 }])).toBeNull();
  expect(tabletopLayoutError([cushion])).not.toBeNull();
  expect(tabletopLayoutError([mat, { ...cushion, x: 1, y: 1 }])).not.toBeNull();
  expect(FurnitureLayoutSchema.safeParse([{ ...cushion, key: "plain-jar" }]).success).toBe(false);
  expect(FurnitureLayoutSchema.safeParse([{ ...cushion, surface: "table" }]).success).toBe(false);
});
