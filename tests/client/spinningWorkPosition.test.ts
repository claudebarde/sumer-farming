import { expect, it } from "vitest";
import { spinningWorkPosition } from "../../src/client/game/phaser/spinningWorkPosition";
const workshop = { id: "workshop", type: "spinningWorkshop" as const, column: 5, row: 0 };
it("keeps the approved position without a right neighbour", () => {
  expect(spinningWorkPosition(workshop, [workshop]).flipX).toBe(false);
});
it("mirrors the worker for a tall neighbour touching either right-edge tile", () => {
  const regular = spinningWorkPosition(workshop, []);
  for (const row of [-1, 0, 1]) {
    const pose = spinningWorkPosition(workshop, [{ id: "other", type: "warehouse", column: 7, row }]);
    expect(pose).toMatchObject({ flipX: true, x: regular.x - 56, y: regular.y, depth: regular.depth });
  }
});
it.each(["mill", "oilMill", "sheepPen"] as const)("ignores the low %s", type => {
  expect(spinningWorkPosition(workshop, [{ id: "low", type, column: 7, row: 0 }]).flipX).toBe(false);
});
it("ignores diagonal and separated buildings", () => {
  for (const position of [{column: 7, row: 2}, {column: 8, row: 0}, {column: 3, row: 0}]) {
    expect(spinningWorkPosition(workshop, [{ id: "other", type: "warehouse", ...position }]).flipX).toBe(false);
  }
});
