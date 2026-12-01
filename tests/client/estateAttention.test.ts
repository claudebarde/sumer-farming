import { expect, it } from "vitest";
import { estateAttention } from "../../src/game-core/farm/estateAttention";
import { BARLEY_WITHERING_MS as DAY } from "../../src/game-core/farm/barleyDecay";
import type { FarmSnapshot } from "../../src/schemas/farm";
import { emptyLivestock } from "../../src/game-data/livestock";

const crop = (id: string, key: FarmSnapshot["crops"][number]["cropKey"] = "barley", ripe = 0): FarmSnapshot["crops"][number] => ({
  id, cropKey: key, column: 0, row: 0, sowingStartedAt: new Date(0).toISOString(), plantedAt: new Date(0).toISOString(),
  growthCompletesAt: new Date(ripe).toISOString(), harvestStartedAt: null, harvestCompletesAt: null, decayEligible: true
});
const state = (crops: FarmSnapshot["crops"] = []) => ({ crops, farm: { production: { pending: {}, delivery: null, baking: {} } } });
it("groups ripe fields by stage and uses the earliest deadline, then clears expired barley", () => {
  const snapshot = state([crop("a"), crop("b", "barley", 1000)]);
  expect(estateAttention(snapshot, 2000)[0]).toMatchObject({ count: 4, unit: "units", timer: { endsAt: DAY } });
  const rows = estateAttention(snapshot, DAY);
  expect(rows.map(row => row.label)).toEqual(["Harvest barley", "Harvest withered barley"]);
  expect(rows.map(row => row.count)).toEqual([2, 1]);
  expect(estateAttention(snapshot, 2 * DAY + 1000)).toEqual([]);
});
it("keeps dates, sesame and legacy barley ready without inventing expiry", () => {
  const rows = estateAttention(state([crop("a", "datePalm"), crop("b", "sesame"), { ...crop("c"), decayEligible: false }]), 10 * DAY);
  expect(rows).toHaveLength(3);
  expect(rows.every(row => !row.timer)).toBe(true);
  expect(rows.find(row => row.resource === "dates")).toMatchObject({ count: 2, unit: "baskets" });
  expect(rows.find(row => row.resource === "sesame")).toMatchObject({ count: 3, unit: "units" });
});
it("excludes growing crops and work already started", () => {
  expect(estateAttention(state([crop("a", "barley", DAY), { ...crop("b"), harvestStartedAt: new Date(0).toISOString() }]), 1000)).toEqual([]);
});
it("shows hungry arrived animals, suppresses reminders during feeding and after death", () => {
  const livestock = { ...emptyLivestock(), animals: [{ id: "a", purchaseId: "p", penId: "pen", age: "lamb" as const, purchasedAt: 0, arrivesAt: 1000,
    care: { growthMs: 0, fedAt: null, needsFeedAt: 1000 } }] };
  const snapshot = { ...state(), farm: { production: { ...state().farm.production, livestock } } };
  expect(estateAttention(snapshot, 0)).toEqual([]);
  expect(estateAttention(snapshot, 1000)[0]).toMatchObject({ label: "Feed flock", count: 1, timer: { endsAt: 1000 + 2 * DAY } });
  expect(estateAttention(snapshot, 1000 + 2 * DAY)).toEqual([]);
  const feeding = { id: "f", penId: "pen", startedAt: 1000, completesAt: 4000, stepMs: 1000, path: [], pickups: [] };
  expect(estateAttention({ ...snapshot, farm: { production: { ...snapshot.farm.production, livestock: { ...livestock, feeding } } } }, 2000)).toEqual([]);
});
it("adds a bread collection action alongside ripe dates and removes it after pickup", () => {
  const snapshot = state([crop("dates", "datePalm")]);
  const ready = { ...snapshot, farm: { production: { ...snapshot.farm.production,
    pending: { oven: { itemKey: "bread" as const, quantity: 2 } }
  } } };
  expect(estateAttention(snapshot, 1000)).toHaveLength(1);
  expect(estateAttention(ready, 1000)).toHaveLength(2);
  expect(estateAttention(ready, 1000)).toContainEqual({ id: "collect-bread", resource: "bread", label: "Collect bread", count: 2, unit: "bread" });
  const pickedUp = { ...snapshot, farm: { production: { ...snapshot.farm.production,
    delivery: { buildingId: "oven", itemKey: "bread" as const, quantity: 2 }
  } } };
  expect(estateAttention(pickedUp, 1000)).toHaveLength(1);
});
it("groups all finished production by resource and excludes work still baking", () => {
  const snapshot = state();
  const rows = estateAttention({ ...snapshot, farm: {
    production: { ...snapshot.farm.production,
      pending: { a: { itemKey: "bread", quantity: 2 }, b: { itemKey: "bread", quantity: 1 },
        c: { itemKey: "beer", quantity: 2 }, d: { itemKey: "oil", quantity: 3 }, e: { itemKey: "yarn", quantity: 1 } },
      baking: { future: { startedAt: new Date(0).toISOString(), completesAt: new Date(10000).toISOString(), output: 2 } }
    },
    millGoods: { pending: { mill: { flour: 2, brewersGroats: 1 } }, delivery: null }
  } }, 1000);
  expect(rows).toHaveLength(6);
  expect(rows.find(row => row.resource === "bread")?.count).toBe(3);
  expect(rows.find(row => row.resource === "flour")?.count).toBe(2);
  expect(rows.find(row => row.resource === "brewersGroats")?.count).toBe(1);
});
