import { expect, it } from "vitest";
import { shearingProgress, sheepIsShorn, WOOL_REGROW_MS, type Livestock } from "../../src/game-data/livestock";

const job: NonNullable<Livestock["shearing"]> = {
  id: "job", penId: "pen", animalIds: ["one", "two", "three"], quantity: 6,
  warehouseId: "warehouse", startedAt: 0, shearsAt: 10_000,
  shearedAt: 190_000, completesAt: 200_000, stepMs: 180,
  outbound: [{ column: 0, row: 0 }], inbound: [{ column: 1, row: 0 }], settled: false,
};
const state: Livestock = {
  animals: [], delivery: null, shearing: job,
  fleece: { remainingMs: WOOL_REGROW_MS, updatedAt: job.shearedAt },
};

it.each([
  [0, 0, undefined], [10_000, 0, "one"], [69_999, 0, "one"],
  [70_000, 2, "two"], [129_999, 2, "two"], [130_000, 4, "three"],
  [189_999, 4, "three"], [190_000, 6, undefined], [200_000, 6, undefined],
] as const)("samples collected wool and active sheep at %i", (now, wool, activeId) => {
  expect(shearingProgress(job, now)).toMatchObject({ wool, activeId });
  expect(job.animalIds.filter(id => sheepIsShorn(state, id, now))).toHaveLength(wool / 2);
});

it("does not turn an animal outside the batch brown", () => {
  expect(sheepIsShorn(state, "not-in-batch", 10_000)).toBe(false);
  expect(sheepIsShorn(state, "not-in-batch", 190_000)).toBe(false);
});

it("resumes a settled job without replaying shearing and restores regrown fleece", () => {
  const settled = { ...state, shearing: { ...job, settled: true } };
  expect(shearingProgress(settled.shearing, 200_000).wool).toBe(6);
  expect(sheepIsShorn(settled, "three", 200_000)).toBe(true);
  expect(sheepIsShorn({ ...settled, fleece: { remainingMs: 0, updatedAt: 200_000 } }, "three", 200_000)).toBe(false);
});
