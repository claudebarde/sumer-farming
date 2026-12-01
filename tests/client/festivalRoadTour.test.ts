import { expect, it } from "vitest";
import { festivalRoadRoute, roadCellKey } from "../../src/client/game/phaser/festivalRoadTour";
const cells = (pairs: number[][]) => pairs.map(([column,row]) => ({column,row}));
it("eventually visits every connected branch and loop without using off-road shortcuts", () => {
  const roads = cells([[0,0],[1,0],[2,0],[3,0],[1,1],[1,2],[2,2],[2,1],[1,3],[9,9]]);
  let cell = roads[0];
  const visits = new Map([[roadCellKey(cell),1]]);
  for (let trip = 0; trip < 30; trip++) {
    const route = festivalRoadRoute(roads, cell, visits, () => .4);
    for (const next of route) {
      expect(Math.abs(next.column-cell.column)+Math.abs(next.row-cell.row)).toBe(1);
      expect(roads).toContainEqual(next);
      cell = next; visits.set(roadCellKey(cell),(visits.get(roadCellKey(cell)) ?? 0)+1);
    }
  }
  expect(roads.slice(0,-1).every(c => visits.has(roadCellKey(c)))).toBe(true);
  expect(visits.has("9:9")).toBe(false);
});
it("handles isolated tiles and removed connecting roads", () => {
  const roads = cells([[0,0],[2,0],[3,0]]);
  expect(festivalRoadRoute(roads, roads[0], new Map())).toEqual([]);
  expect(festivalRoadRoute(roads, {column:1,row:0}, new Map())).toEqual([]);
});
