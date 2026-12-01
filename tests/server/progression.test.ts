import { randomUUID } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import { Effect } from "effect";
import { Client } from "pg";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { FarmSnapshotSchema } from "../../src/schemas/farm";
import { GameCommandSchema } from "../../src/schemas/gameCommands";
import { INITIAL_PROGRESSION_STATS } from "../../src/game-data/progression";
import { evaluateProgression } from "../../src/game-core/farm/progression";
import { createDatabase } from "../../src/server/db/client";
import { farmBuildings, farmCrops, farmImprovements, farmGroundItems, farmInventory, farms, players, pointAwards, shekelTransactions } from "../../src/server/db/schema";
import { claimFarmLevel } from "../../src/server/services/claimFarmLevel";
import { readFarmSnapshot } from "../../src/server/services/farmSnapshot";
import { claimBuildingReadiness } from "../../src/server/services/buildingReadiness";

const connectionString = process.env.TEST_DATABASE_URL ?? "postgres://sumer:sumer_dev@localhost:5432/sumer_farming";
const client = new Client({ connectionString });
const db = createDatabase(client);
const ids = new Set<string>();
beforeAll(() => client.connect());
afterEach(async () => { if (ids.size) await db.delete(players).where(inArray(players.id, [...ids])); ids.clear(); });
afterAll(() => client.end());
const fixture = async (quantity = 5) => {
  const playerId = randomUUID(); ids.add(playerId);
  await db.insert(players).values({ id: playerId, displayName: "Progression test" });
  const [farm] = await db.insert(farms).values({ playerId, progressionStats: { ...INITIAL_PROGRESSION_STATS, harvestedBarley: 6, harvests: 3 } }).returning();
  await db.insert(farmGroundItems).values({ farmId: farm!.id, itemKey: "barley", quantity, column: 2, row: 2, expiresAt: new Date(Date.now() + 86400000) });
  const input = { playerId, expectedLevel: 1, expectedFarmVersion: 1 };
  const snapshot = () => db.transaction(async tx => {
    const [current] = await tx.select().from(farms).where(eq(farms.id, farm!.id)).for("update");
    return readFarmSnapshot(tx, current!, false);
  });
  return { farmId: farm!.id, input, snapshot };
};
describe("manual farm levels", () => {
  it("claims level 13 from proven history and consumes its offering exactly once", async () => {
    const f = await fixture();
    const now = Date.now();
    await db.update(farms).set({ level: 12, progressionStats: { ...INITIAL_PROGRESSION_STATS, level12Work: { wool: 6, yarn: 0, harvests: 0 } } }).where(eq(farms.id, f.farmId));
    await db.insert(farmBuildings).values(["sheepPen", "spinningWorkshop"].map((type, i) => ({ farmId: f.farmId, type: type as "sheepPen" | "spinningWorkshop", column: 4 + i * 2, row: 0, startedAt: new Date(0), completesAt: new Date(1) })));
    const receipt = (source: string, action: string, at = now - 1000) => ({ playerId: f.input.playerId, source, action, points: 0, ruleVersion: 1, completedAt: new Date(at) });
    await db.insert(pointAwards).values([
      receipt("level:12", "farmLevel", now - 10000),
      ...Array.from({ length: 3 }, (_, i) => receipt(`yarn:${i}`, "spinYarn")),
      ...Array.from({ length: 20 }, (_, i) => receipt(`harvest:${i}`, i % 2 ? "harvestBarley" : "harvestSesame")),
      receipt("old-yarn", "spinYarn", now - 20000), receipt("future-yarn", "spinYarn", now + 60000)
    ]);
    await db.insert(farmInventory).values([{ farmId: f.farmId, itemKey: "yarn", quantity: 2 }, { farmId: f.farmId, itemKey: "bread", quantity: 4 }]);
    const snapshot = await f.snapshot();
    expect(snapshot.farm.progression!.stats.level12Work).toEqual({ wool: 6, yarn: 3, harvests: 20 });
    const progress = evaluateProgression(snapshot, Date.now());
    expect(progress.requirements).toHaveLength(7);
    expect(progress.requirements.every(r => r.met)).toBe(true);
    expect(progress.canClaim).toBe(true);
    const command = GameCommandSchema.parse({ type: "claim_farm_level", expectedLevel: 12, expectedFarmVersion: snapshot.farm.version });
    const input = { ...f.input, ...command, expectedLevel: 12 };
    const result = await Effect.runPromise(claimFarmLevel(db, input));
    expect(FarmSnapshotSchema.parse(result).farm.progression!.level).toBe(13);
    const retry = await Effect.runPromise(claimFarmLevel(db, input));
    expect(retry.player.points).toBe(result.player.points);
    const reloaded = await f.snapshot();
    expect(FarmSnapshotSchema.parse(reloaded).farm.progression!.level).toBe(13);
    expect(reloaded.inventory.filter(i => i.itemKey === "yarn" || i.itemKey === "bread").every(i => i.quantity === 0)).toBe(true);
    expect(evaluateProgression(reloaded, Date.now())).toMatchObject({ upcoming: true, canClaim: false });
    await expect(Effect.runPromise(claimFarmLevel(db, { ...input, expectedLevel: 13, expectedFarmVersion: reloaded.farm.version }))).rejects.toThrow();
  });
  it("does not infer level-12 production from purchased stock or unverifiable history", async () => {
    const f = await fixture();
    await db.update(farms).set({ level: 12 }).where(eq(farms.id, f.farmId));
    await db.insert(pointAwards).values({ playerId: f.input.playerId, source: "old-spin", action: "spinYarn", points: 30, ruleVersion: 1, completedAt: new Date(0) });
    await db.insert(farmInventory).values([{ farmId: f.farmId, itemKey: "wool", quantity: 6 }, { farmId: f.farmId, itemKey: "yarn", quantity: 3 }]);
    const first = await f.snapshot();
    expect(first.farm.progression!.stats.level12Work).toEqual({ wool: 0, yarn: 0, harvests: 0 });
    expect((await f.snapshot()).farm.progression!.stats.level12StartedAt).toBe(first.farm.progression!.stats.level12StartedAt);
  });
  it.each(["ready", "oil-mill", "mill-upgrade", "harvests", "production", "oil-stock", "dates-stock"])("checks level 11 and consumes the offering exactly once: %s", async scenario => {
    const f = await fixture();
    const [mill] = await db.insert(farmBuildings).values({ farmId: f.farmId, type: "mill", column: 4, row: 0, startedAt: new Date(0), completesAt: new Date(1000) }).returning();
    await db.insert(farmBuildings).values({ farmId: f.farmId, type: "oilMill", column: 6, row: 0, startedAt: new Date(0), completesAt: new Date(scenario === "oil-mill" ? Date.now() + 60000 : 1000) });
    await db.insert(farmBuildings).values({ farmId: f.farmId, type: "warehouse", column: 8, row: 0, startedAt: new Date(0), completesAt: new Date(1000) });
    await db.update(farms).set({ level: 10, progressionStats: { ...INITIAL_PROGRESSION_STATS,
      level10Work: { sesameHarvests: scenario === "harvests" ? 11 : 12, oilProduced: scenario === "production" ? 11 : 12 } },
      production: { pending: {}, delivery: null, baking: {}, buildingUpgrades: { [mill!.id]: [{ level: 3,
        startedAt: new Date(0).toISOString(), completesAt: new Date(scenario === "mill-upgrade" ? Date.now() + 60000 : 1000).toISOString(), idempotencyKey: randomUUID() }] } }
    }).where(eq(farms.id, f.farmId));
    await db.insert(farmInventory).values([{ farmId: f.farmId, itemKey: "oil", quantity: scenario === "oil-stock" ? 4 : 5 },
      { farmId: f.farmId, itemKey: "dates", quantity: scenario === "dates-stock" ? 3 : 4 }]);
    const before = await f.snapshot(), ready = scenario === "ready";
    expect(evaluateProgression(before, Date.now()).canClaim).toBe(ready);
    const input = { ...f.input, expectedLevel: 10, expectedFarmVersion: before.farm.version };
    if (ready) {
      const result = await Effect.runPromise(claimFarmLevel(db, input));
      expect(result.farm.progression!.level).toBe(11);
      expect(evaluateProgression(result, Date.now())).toMatchObject({ upcoming: false, canClaim: false });
      const retry = await Effect.runPromise(claimFarmLevel(db, input));
      expect(retry.farm.progression!.level).toBe(11);
      expect(retry.player.points).toBe(100);
      const reloaded = await f.snapshot();
      expect(reloaded.inventory.filter(i => i.itemKey === "oil" || i.itemKey === "dates").every(i => i.quantity === 0)).toBe(true);
    } else {
      await expect(Effect.runPromise(claimFarmLevel(db, input))).rejects.toThrow();
      expect((await f.snapshot()).inventory).toEqual(before.inventory);
    }
  });
  it.each(["ready-oven", "ready-brewery", "kitchen", "meals", "harvests", "upgrade", "oil", "dates"])("validates level 12 with recovered activity and one-time offering: %s", async scenario => {
    const f = await fixture();
    const now = Date.now();
    const [building] = await db.insert(farmBuildings).values({ farmId: f.farmId, type: scenario === "ready-brewery" ? "brewery" : "breadOven", column: 4, row: 0, startedAt: new Date(0), completesAt: new Date(1000) }).returning();
    await db.insert(farmBuildings).values({ farmId: f.farmId, type: "warehouse", column: 8, row: 0, startedAt: new Date(0), completesAt: new Date(1000) });
    await db.update(farms).set({
      level: 11,
      homeAppearance: { ...((await f.snapshot()).farm.homeAppearance), furniture: scenario === "kitchen" ? [] : [{ key: "indoor-kitchen", x: 700, y: 500 }] },
      production: { pending: {}, delivery: null, baking: {}, buildingUpgrades: { [building!.id]: [{ level: 3, startedAt: new Date(0).toISOString(), completesAt: new Date(scenario === "upgrade" ? now + 60000 : 1000).toISOString(), idempotencyKey: randomUUID() }] } }
    }).where(eq(farms.id, f.farmId));
    const receipt = (source: string, action: string, time = now - 1000) => ({ playerId: f.input.playerId, source, action, points: 0, ruleVersion: 1, completedAt: new Date(time) });
    await db.insert(pointAwards).values([
      receipt("level:11", "farmLevel", now - 10000),
      ...Array.from({ length: scenario === "meals" ? 4 : 5 }, (_, i) => receipt("meal:" + i, "cookMeal")),
      ...Array.from({ length: scenario === "harvests" ? 19 : 20 }, (_, i) => receipt("field:" + i, i % 2 ? "harvestBarley" : "harvestSesame")),
      receipt("old-meal", "cookMeal", now - 20000),
      receipt("future-meal", "cookMeal", now + 60000)
    ]);
    await db.insert(farmInventory).values([{ farmId: f.farmId, itemKey: "oil", quantity: scenario === "oil" ? 4 : 5 }, { farmId: f.farmId, itemKey: "dates", quantity: scenario === "dates" ? 3 : 4 }]);
    const before = await f.snapshot();
    expect(before.farm.progression!.stats.level11Work).toEqual({ meals: scenario === "meals" ? 4 : 5, harvests: scenario === "harvests" ? 19 : 20 });
    const ready = scenario.startsWith("ready");
    expect(evaluateProgression(before, now).canClaim).toBe(ready);
    const input = { ...f.input, expectedLevel: 11, expectedFarmVersion: before.farm.version };
    expect(GameCommandSchema.safeParse({ type: "claim_farm_level", expectedLevel: 11, expectedFarmVersion: before.farm.version }).success).toBe(true);
    if (ready) {
      const result = await Effect.runPromise(claimFarmLevel(db, input));
      expect(result.farm.progression!.level).toBe(12);
      expect(evaluateProgression(result, now)).toMatchObject({ upcoming: false, canClaim: false });
      const retry = await Effect.runPromise(claimFarmLevel(db, input));
      expect(retry.farm.progression!.level).toBe(12);
      expect((await f.snapshot()).inventory.filter(i => i.itemKey === "oil" || i.itemKey === "dates").every(i => i.quantity === 0)).toBe(true);
      expect(retry.player.points).toBe(100);
    } else {
      await expect(Effect.runPromise(claimFarmLevel(db, input))).rejects.toThrow();
      expect((await f.snapshot()).inventory).toEqual(before.inventory);
    }
  });
  it("starts level-11 tracking now when no entry history exists and preserves it on reload", async () => {
    const f = await fixture();
    await db.update(farms).set({ level: 11 }).where(eq(farms.id, f.farmId));
    await db.insert(pointAwards).values({ playerId: f.input.playerId, source: "unverifiable-meal", action: "cookMeal", points: 30, ruleVersion: 1, completedAt: new Date(0) });
    const first = await f.snapshot();
    expect(first.farm.progression!.stats.level11Work).toEqual({ meals: 0, harvests: 0 });
    expect((await f.snapshot()).farm.progression!.stats.level11StartedAt).toBe(first.farm.progression!.stats.level11StartedAt);
  });
  it("counts a completed oil batch once even when its point receipt already exists", async () => {
    const f = await fixture();
    const [mill] = await db.insert(farmBuildings).values({ farmId: f.farmId, type: "oilMill", column: 4, row: 0, startedAt: new Date(0), completesAt: new Date(1000) }).returning();
    const startedAt = new Date(Date.now() - 100000).toISOString();
    await db.update(farms).set({ level: 10, milling: { buildingId: mill!.id, recipe: "oil", worker: "donkey", barley: 0, output: 3, startedAt, completesAt: new Date(Date.now() - 1000).toISOString() } }).where(eq(farms.id, f.farmId));
    await db.insert(pointAwards).values({ playerId: f.input.playerId, source: `mill:${mill!.id}:${startedAt}`, action: "millDonkey", points: 35, ruleVersion: 1, completedAt: new Date() });
    expect((await f.snapshot()).farm.progression!.stats.level10Work).toEqual({ sesameHarvests: 0, oilProduced: 3 });
    expect((await f.snapshot()).farm.progression!.stats.level10Work).toEqual({ sesameHarvests: 0, oilProduced: 3 });
  });
  it("recovers level-10 activity once from receipts, never from purchased stock", async () => {
    const f = await fixture();
    const [mill] = await db.insert(farmBuildings).values({ farmId: f.farmId, type: "oilMill", column: 4, row: 0, startedAt: new Date(0), completesAt: new Date(1000) }).returning();
    await db.update(farms).set({ level: 10 }).where(eq(farms.id, f.farmId));
    await db.insert(pointAwards).values([
      { playerId: f.input.playerId, source: "crop-work:old", action: "harvestSesame", points: 20, ruleVersion: 1, completedAt: new Date() },
      { playerId: f.input.playerId, source: `mill:${mill!.id}:old`, action: "millDonkey", points: 35, ruleVersion: 1, completedAt: new Date() }
    ]);
    expect((await f.snapshot()).farm.progression!.stats.level10Work).toEqual({ sesameHarvests: 1, oilProduced: 3 });
    expect((await f.snapshot()).farm.progression!.stats.level10Work).toEqual({ sesameHarvests: 1, oilProduced: 3 });
  });
  it("initializes old level-9 counters once without crediting lifetime production", async () => {
    const f = await fixture();
    await db.update(farms).set({ level: 9, progressionStats: { ...INITIAL_PROGRESSION_STATS, breadProduced: 100, datesStored: 8 } }).where(eq(farms.id, f.farmId));
    const first = await f.snapshot();
    expect(first.farm.progression!.stats.level9Baseline).toEqual({ produced: 100, datesStored: 8 });
    await db.update(farms).set({ progressionStats: { ...first.farm.progression!.stats, breadProduced: 102, datesStored: 10 } }).where(eq(farms.id, f.farmId));
    const next = await f.snapshot();
    expect(next.farm.progression!.stats.level9Baseline).toEqual({ produced: 100, datesStored: 8 });
    expect(evaluateProgression(next, Date.now()).requirements.map(r => r.current).slice(1, 4)).toEqual([2, 0, 2]);
  });
  it.each(["ready-oven", "ready-brewery", "young-palm", "dates-history", "production", "upgrade", "dates-stock", "food-stock"])("checks level-10 requirements and atomic offering: %s", async scenario => {
    const f = await fixture();
    const now = Date.now(), iso = (time: number) => new Date(time).toISOString();
    const [building] = await db.insert(farmBuildings).values({ farmId: f.farmId,
      type: scenario === "ready-brewery" ? "brewery" : "breadOven", column: 5, row: 0, startedAt: new Date(0), completesAt: new Date(1000) }).returning();
    await db.insert(farmBuildings).values({ farmId: f.farmId, type: "warehouse", column: 7, row: 0, startedAt: new Date(0), completesAt: new Date(1000) });
    await db.update(farms).set({ level: 9, progressionStats: { ...INITIAL_PROGRESSION_STATS,
      level9Baseline: { produced: 100, datesStored: 10 },
      breadProduced: scenario === "production" ? 119 : 120, beerProduced: 20,
      datesStored: scenario === "dates-history" ? 13 : 14 },
      production: { pending: {}, delivery: null, baking: {}, buildingUpgrades: { [building!.id]: [{ level: 2,
        startedAt: iso(now - 600000), completesAt: iso(scenario === "upgrade" ? now + 60000 : now - 1000), idempotencyKey: randomUUID() }] } }
    }).where(eq(farms.id, f.farmId));
    await db.insert(farmCrops).values([0,1].map(column => ({ farmId: f.farmId, cropKey: "datePalm" as const, column, row: 8,
      sowingStartedAt: new Date(now - 90010000), plantedAt: new Date(scenario === "young-palm" && column === 1 ? now - 10000 : now - 90000000),
      growthCompletesAt: new Date(now + 3600000) })));
    const dates = scenario === "dates-stock" ? 1 : 3;
    const beer = scenario === "food-stock" ? 3 : 4;
    await db.insert(farmInventory).values([{ farmId: f.farmId, itemKey: "dates", quantity: dates },
      { farmId: f.farmId, itemKey: "bread", quantity: 6 }, { farmId: f.farmId, itemKey: "beer", quantity: beer }]);
    const snapshot = await f.snapshot();
    const ready = scenario.startsWith("ready");
    expect(evaluateProgression(snapshot, Date.now()).canClaim).toBe(ready);
    const input = { ...f.input, expectedLevel: 9, expectedFarmVersion: snapshot.farm.version };
    if (ready) {
      const result = await Effect.runPromise(claimFarmLevel(db, input));
      expect(result.player.points).toBe(100);
      expect(result.farm.progression!.level).toBe(10);
      expect(evaluateProgression(result, Date.now())).toMatchObject({ upcoming: false, canClaim: false });
      const retry = await Effect.runPromise(claimFarmLevel(db, input));
      expect(retry.farm.progression!.level).toBe(10);
      expect(retry.player.points).toBe(100);
    } else expect(await Effect.runPromise(Effect.flip(claimFarmLevel(db, input)))).toMatchObject({ _tag: "LevelClaimRuleError" });
    const after = await f.snapshot();
    const quantity = (key: string) => after.inventory.find(i => i.itemKey === key)?.quantity ?? 0;
    expect(quantity("dates")).toBe(dates - (ready ? 2 : 0));
    expect(quantity("bread")).toBe(ready ? 0 : 6);
    expect(quantity("beer")).toBe(ready ? 0 : beer);
    expect(after.farm.progression!.stats.datesStored).toBe(scenario === "dates-history" ? 13 : 14);
  });
  it("claims building readiness once across concurrent clients and subsequent reloads", async () => {
    const f = await fixture();
    await db.update(farms).set({ level: 2 }).where(eq(farms.id, f.farmId));
    expect(await claimBuildingReadiness(db, f.input.playerId)).toEqual({ building: null });
    await db.insert(farmInventory).values([{ farmId: f.farmId, itemKey: "reed", quantity: 2 }, { farmId: f.farmId, itemKey: "clay", quantity: 3 }]);
    const results = await Promise.all([0, 1].map(async () => {
      const connection = new Client({ connectionString }); await connection.connect();
      try { return await claimBuildingReadiness(createDatabase(connection), f.input.playerId); }
      finally { await connection.end(); }
    }));
    expect(results.filter(r => r.building === "granary")).toHaveLength(1);
    expect((await f.snapshot()).farm.progression!.stats.buildingReadyAnnounced).toEqual(["granary"]);
    expect(await claimBuildingReadiness(db, f.input.playerId)).toEqual({ building: null });
  });
  it("re-arms readiness after a material shortage even without a notification poll in between", async () => {
    const f = await fixture();
    await db.update(farms).set({ level: 5 }).where(eq(farms.id, f.farmId));
    await db.insert(farmInventory).values([{ farmId: f.farmId, itemKey: "reed", quantity: 2 }, { farmId: f.farmId, itemKey: "clay", quantity: 4 }]);
    expect(await claimBuildingReadiness(db, f.input.playerId)).toEqual({ building: "mill" });
    await db.update(farmInventory).set({ quantity: 3 }).where(and(eq(farmInventory.farmId, f.farmId), eq(farmInventory.itemKey, "clay")));
    const low = await f.snapshot();
    expect(low.farm.progression!.stats.buildingReadyAnnounced).not.toContain("mill");
    await db.insert(farmGroundItems).values({ farmId: f.farmId, itemKey: "clay", quantity: 1, column: -2, row: 2 });
    expect(await claimBuildingReadiness(db, f.input.playerId)).toEqual({ building: "mill" });
    await claimBuildingReadiness(db, f.input.playerId); // other eligible building
    expect(await claimBuildingReadiness(db, f.input.playerId)).toEqual({ building: null });
    expect((await f.snapshot()).farm.progression!.stats.buildingReadyAnnounced).toContain("mill");
  });
  it.each([true, false])("suppresses readiness for an existing building (complete: %s)", async complete => {
    const f = await fixture();
    await db.update(farms).set({ level: 2 }).where(eq(farms.id, f.farmId));
    await db.insert(farmInventory).values([{ farmId: f.farmId, itemKey: "reed", quantity: 2 }, { farmId: f.farmId, itemKey: "clay", quantity: 3 }]);
    await db.insert(farmBuildings).values({ farmId: f.farmId, type: "granary", column: 5, row: 2, startedAt: new Date(0), completesAt: new Date(complete ? 1000 : Date.now() + 60000) });
    expect(await claimBuildingReadiness(db, f.input.playerId)).toEqual({ building: null });
  });
  it("tracks introductory objectives only after completion and preserves them after removal", async () => {
    const f = await fixture();
    await db.update(farms).set({ progressionStats: INITIAL_PROGRESSION_STATS }).where(eq(farms.id, f.farmId));
    const checks = async () => evaluateProgression(await f.snapshot(), Date.now()).requirements.slice(0, 2).map(r => r.met);
    expect(await checks()).toEqual([false, false]);
    const future = new Date(Date.now() + 60000);
    await db.insert(farmImprovements).values({ farmId: f.farmId, type: "irrigation", column: 2, row: 9, startedAt: new Date(), completesAt: future });
    expect(await checks()).toEqual([false, false]);
    await db.update(farmImprovements).set({ startedAt: new Date(0), completesAt: new Date(1000), row: 1 }).where(eq(farmImprovements.farmId, f.farmId));
    expect(await checks()).toEqual([false, false]);
    await db.update(farmImprovements).set({ row: 9 }).where(eq(farmImprovements.farmId, f.farmId));
    expect(await checks()).toEqual([true, false]);
    await db.delete(farmImprovements).where(eq(farmImprovements.farmId, f.farmId));
    expect(await checks()).toEqual([true, false]);
    await db.insert(farmCrops).values({ farmId: f.farmId, cropKey: "barley", column: 3, row: 8,
      sowingStartedAt: new Date(0), plantedAt: future, growthCompletesAt: new Date(future.getTime() + 1800000) });
    expect(await checks()).toEqual([true, false]);
    await db.update(farmCrops).set({ plantedAt: new Date(1000) }).where(eq(farmCrops.farmId, f.farmId));
    expect(await checks()).toEqual([true, true]);
    await db.delete(farmCrops).where(eq(farmCrops.farmId, f.farmId));
    expect(await checks()).toEqual([true, true]);
    expect((await f.snapshot()).farm.progression!.stats).toMatchObject({ builtFirstCanal: true, plantedFirstBarley: true });
  });
  it("credits existing harvest history for both introductory objectives", async () => {
    const f = await fixture();
    const snapshot = await f.snapshot();
    expect(evaluateProgression(snapshot, Date.now()).requirements.slice(0, 2)).toMatchObject([
      { label: "Build an irrigation canal", met: true }, { label: "Plant your first barley field", met: true }
    ]);
    expect(snapshot.farm.progression!.stats).toMatchObject({ builtFirstCanal: true, plantedFirstBarley: true });
  });
  it("adds legacy production tracking once while preserving harvest progress", async () => {
    const f = await fixture();
    await db.update(farms).set({ level: 8, progressionStats: { ...INITIAL_PROGRESSION_STATS,
      harvestedBarley: 550, level8Baseline: { harvestedBarley: 500 }, breadProduced: 80, beerProduced: 20
    } }).where(eq(farms.id, f.farmId));
    const first = await f.snapshot();
    expect(first.farm.progression?.stats.level8Baseline).toEqual({ harvestedBarley: 500, produced: 100 });
    expect(evaluateProgression(first, Date.now()).requirements.map(r => r.current)).toEqual([0, 50, 0, 0]);
    await db.update(farms).set({ progressionStats: { ...first.farm.progression!.stats, breadProduced: 90, beerProduced: 40 } }).where(eq(farms.id, f.farmId));
    const next = await f.snapshot();
    expect(next.farm.progression?.stats.level8Baseline).toEqual({ harvestedBarley: 500, produced: 100 });
    expect(evaluateProgression(next, Date.now()).requirements[2]).toMatchObject({ current: 30, required: 30, met: true });
  });
  it.each([
    { barley: 100, produced: 30, bread: 10, beer: 10, complete: true, succeeds: true },
    { barley: 100, produced: 30, bread: 3, beer: 12, complete: true, succeeds: true },
    { barley: 99, produced: 30, bread: 10, beer: 0, complete: true, succeeds: false },
    { barley: 100, produced: 29, bread: 10, beer: 0, complete: true, succeeds: false },
    { barley: 100, produced: 30, bread: 9, beer: 9, complete: true, succeeds: false },
    { barley: 100, produced: 30, bread: 10, beer: 0, complete: false, succeeds: false }
  ])("validates level 9 and consumes only one kind of food once: %j", async scenario => {
    const f = await fixture();
    await db.update(farms).set({ level: 8, progressionStats: { ...INITIAL_PROGRESSION_STATS,
      harvestedBarley: 500 + scenario.barley, level8Baseline: { harvestedBarley: 500, produced: 100 },
      breadProduced: 65, beerProduced: 50 + scenario.produced - 15
    } }).where(eq(farms.id, f.farmId));
    await db.insert(farmBuildings).values({ farmId: f.farmId, type: "warehouse", column: 5, row: 0,
      startedAt: new Date(0), completesAt: new Date(scenario.complete ? 1000 : Date.now() + 60000) });
    await db.insert(farmInventory).values([
      { farmId: f.farmId, itemKey: "bread", quantity: scenario.bread },
      { farmId: f.farmId, itemKey: "beer", quantity: scenario.beer }
    ]);
    const snapshot = await f.snapshot();
    const progress = evaluateProgression(snapshot, Date.now());
    expect(progress.requirements.map(r => [r.current, r.required])).toEqual([
      [scenario.complete ? 1 : 0, 1], [scenario.barley, 100], [scenario.produced, 30], [Math.max(scenario.bread, scenario.beer), 10]
    ]);
    expect(progress.canClaim).toBe(scenario.succeeds);
    const input = { ...f.input, expectedLevel: 8, expectedFarmVersion: snapshot.farm.version };
    if (scenario.succeeds) {
      expect((await Effect.runPromise(claimFarmLevel(db, input))).farm.progression?.level).toBe(9);
      expect((await Effect.runPromise(claimFarmLevel(db, input))).farm.progression?.level).toBe(9);
    } else {
      expect(await Effect.runPromise(Effect.flip(claimFarmLevel(db, input)))).toMatchObject({ _tag: "LevelClaimRuleError" });
    }
    const after = await f.snapshot();
    expect(after.inventory.find(i => i.itemKey === "bread")?.quantity).toBe(scenario.bread - (scenario.succeeds && scenario.bread >= 10 ? 10 : 0));
    expect(after.inventory.find(i => i.itemKey === "beer")?.quantity).toBe(scenario.beer - (scenario.succeeds && scenario.bread < 10 ? 10 : 0));
  });
  it("initializes legacy level-8 harvest tracking once without counting lifetime barley", async () => {
    const f = await fixture();
    await db.update(farms).set({ level: 8, progressionStats: { ...INITIAL_PROGRESSION_STATS, harvestedBarley: 500 } }).where(eq(farms.id, f.farmId));
    const first = await f.snapshot();
    expect(first.farm.progression?.stats.level8Baseline).toEqual({ harvestedBarley: 500, produced: 0 });
    expect(evaluateProgression(first, Date.now()).requirements[1]?.current).toBe(0);
    await db.update(farms).set({ progressionStats: { ...first.farm.progression!.stats, harvestedBarley: 502 } }).where(eq(farms.id, f.farmId));
    const second = await f.snapshot();
    expect(second.farm.progression?.stats.level8Baseline).toEqual({ harvestedBarley: 500, produced: 0 });
    expect(evaluateProgression(second, Date.now()).requirements[1]?.current).toBe(2);
  });
  it.each([
    { barley: 19, donkey: 1, requests: 3, complete: true, succeeds: false },
    { barley: 20, donkey: 0, requests: 3, complete: true, succeeds: false },
    { barley: 20, donkey: 1, requests: 2, complete: true, succeeds: false },
    { barley: 20, donkey: 1, requests: 3, complete: false, succeeds: false },
    { barley: 20, donkey: 1, requests: 3, complete: true, succeeds: true }
  ])("consumes the level-8 barley offering once, only when all requirements pass: %j", async scenario => {
    const f = await fixture();
    await db.update(farms).set({ level: 7 }).where(eq(farms.id, f.farmId));
    await db.insert(farmBuildings).values({ farmId: f.farmId, type: "granary", column: 5, row: 0,
      storedBarley: scenario.barley, startedAt: new Date(0), completesAt: new Date(scenario.complete ? 1000 : Date.now() + 60000) });
    await db.insert(farmInventory).values([
      { farmId: f.farmId, itemKey: "donkey", quantity: scenario.donkey },
      { farmId: f.farmId, itemKey: "barley", quantity: 5 }
    ]);
    await db.insert(shekelTransactions).values(Array.from({ length: scenario.requests }, () => ({
      playerId: f.input.playerId, idempotencyKey: randomUUID(), type: "request_reward" as const,
      requestCustomer: "Test", delta: 5, balanceAfter: 20
    })));
    const snapshot = await f.snapshot();
    const progress = evaluateProgression(snapshot, Date.now());
    expect(progress.requirements.map(r => [r.current, r.required])).toEqual([
      [scenario.requests, 3], [scenario.complete ? scenario.barley : 0, 20], [scenario.donkey, 1]
    ]);
    expect(progress.canClaim).toBe(scenario.succeeds);
    expect(progress.offerings).toEqual([{ source: "granary_barley", quantity: 20 }]);
    const input = { ...f.input, expectedLevel: 7, expectedFarmVersion: snapshot.farm.version };
    if (scenario.succeeds) {
      const claimed = await Effect.runPromise(claimFarmLevel(db, input));
      expect(claimed.farm.progression?.level).toBe(8);
      expect(claimed.farm.progression?.stats.level8Baseline).toEqual({ harvestedBarley: 6, produced: 0 });
      expect((await Effect.runPromise(claimFarmLevel(db, input))).farm.progression?.level).toBe(8);
    } else {
      expect(await Effect.runPromise(Effect.flip(claimFarmLevel(db, input)))).toMatchObject({ _tag: "LevelClaimRuleError" });
    }
    const reloaded = await f.snapshot();
    expect(reloaded.buildings[0]?.storedBarley).toBe(scenario.succeeds ? scenario.barley - 20 : scenario.barley);
    expect(reloaded.inventory.find(i => i.itemKey === "barley")?.quantity).toBe(5);
    expect(reloaded.inventory.find(i => i.itemKey === "donkey")?.quantity).toBe(scenario.donkey);
    expect(reloaded.farm.progression?.level).toBe(scenario.succeeds ? 8 : 7);
  });
  it.each([[14, 10], [15, 9], [6, 2]])("rejects insufficient level-6 progress %i produced / %i sold despite high lifetime totals", async (produced, sold) => {
    const f = await fixture();
    await db.update(farms).set({ level: 6, progressionStats: { ...INITIAL_PROGRESSION_STATS,
      beerProduced: 100 + produced, level6Baseline: { produced: 100, sold: 50 }
    } }).where(eq(farms.id, f.farmId));
    await db.insert(shekelTransactions).values({ playerId: f.input.playerId, idempotencyKey: randomUUID(), type: "market_sale", itemKey: "bread", itemQuantity: 50 + sold, unitPrice: 5, delta: (50 + sold) * 5, balanceAfter: 500 });
    const snapshot = await f.snapshot();
    const progress = evaluateProgression(snapshot, Date.now());
    expect(progress.requirements.map(r => [r.current, r.required])).toEqual([[produced, 15], [sold, 10], [0, 5]]);
    expect(progress.canClaim).toBe(false);
    expect(await Effect.runPromise(Effect.flip(claimFarmLevel(db, { ...f.input, expectedLevel: 6, expectedFarmVersion: snapshot.farm.version })))).toMatchObject({ _tag: "LevelClaimRuleError" });
  });
  it("initializes old level-6 saves once without erasing lifetime totals", async () => {
    const f = await fixture();
    await db.update(farms).set({ level: 6, progressionStats: { ...INITIAL_PROGRESSION_STATS, breadProduced: 12 } }).where(eq(farms.id, f.farmId));
    await db.insert(shekelTransactions).values({ playerId: f.input.playerId, idempotencyKey: randomUUID(), type: "market_sale", itemKey: "bread", itemQuantity: 5, unitPrice: 5, delta: 25, balanceAfter: 25 });
    const first = await f.snapshot();
    expect(first.farm.progression?.stats.level6Baseline).toEqual({ produced: 12, sold: 5 });
    expect(evaluateProgression(first, Date.now()).requirements.map(r => r.current)).toEqual([0, 0, 0]);
    await db.update(farms).set({ progressionStats: { ...first.farm.progression!.stats, breadProduced: 14 } }).where(eq(farms.id, f.farmId));
    const reload = await f.snapshot();
    expect(reload.farm.progression?.stats.breadProduced).toBe(14);
    expect(evaluateProgression(reload, Date.now()).requirements.map(r => r.current)).toEqual([2, 0, 0]);
    expect((await f.snapshot()).farm.progression?.stats.level6Baseline).toEqual({ produced: 12, sold: 5 });
  });
  it.each([[15, 0, 10, 0], [0, 15, 0, 10], [8, 7, 4, 6]])("allows level 7 with bread/beer production %i/%i and sales %i/%i", async (breadProduced, beerProduced, breadSold, beerSold) => {
    const f = await fixture();
    await db.insert(farmInventory).values({ farmId: f.farmId, itemKey: "bread", quantity: 5 });
    await db.update(farms).set({ level: 6, progressionStats: { ...INITIAL_PROGRESSION_STATS, breadProduced, beerProduced, level6Baseline: { produced: 0, sold: 0 } } }).where(eq(farms.id, f.farmId));
    for (const [itemKey, quantity] of [["bread", breadSold], ["beer", beerSold]] as const) {
      if (quantity) await db.insert(shekelTransactions).values({ playerId: f.input.playerId, idempotencyKey: randomUUID(), type: "market_sale", itemKey, itemQuantity: quantity, unitPrice: 5, delta: quantity * 5, balanceAfter: 20 });
    }
    const snapshot = await f.snapshot();
    expect(snapshot.farm.progression).toMatchObject({ breadSold, beerSold });
    expect(evaluateProgression(snapshot, Date.now()).canClaim).toBe(true);
    const claimed = await Effect.runPromise(claimFarmLevel(db, { ...f.input, expectedLevel: 6, expectedFarmVersion: snapshot.farm.version }));
    expect(claimed.farm.progression?.level).toBe(7);
  });
  it.each([[5, 0], [0, 5], [3, 2], [2, 8], [8, 8], [2, 2], [0, 0]])("consumes exactly five stored food for level 7 from bread %i / beer %i, once", async (bread, beer) => {
    const f = await fixture();
    await db.update(farms).set({ level: 6, progressionStats: { ...INITIAL_PROGRESSION_STATS,
      breadProduced: 15, level6Baseline: { produced: 0, sold: 0 } },
      carriedItemKey: "bread", carriedItemQuantity: 2,
      production: { baking: {}, bread: { pending: { [randomUUID()]: 10 }, delivery: null } }
    }).where(eq(farms.id, f.farmId));
    await db.insert(shekelTransactions).values({ playerId: f.input.playerId, idempotencyKey: randomUUID(), type: "market_sale", itemKey: "bread", itemQuantity: 10, unitPrice: 5, delta: 50, balanceAfter: 50 });
    await db.insert(farmInventory).values([{ farmId: f.farmId, itemKey: "bread", quantity: bread }, { farmId: f.farmId, itemKey: "beer", quantity: beer }]);
    const snapshot = await f.snapshot();
    const input = { ...f.input, expectedLevel: 6, expectedFarmVersion: snapshot.farm.version };
    const enough = bread + beer >= 5;
    expect(evaluateProgression(snapshot, Date.now()).canClaim).toBe(enough);
    if (enough) {
      // Concurrent retries must share the farm lock and charge only once.
      const second = new Client({ connectionString });
      await second.connect();
      try {
        const results = await Promise.all([
          Effect.runPromise(claimFarmLevel(db, input)),
          Effect.runPromise(claimFarmLevel(createDatabase(second), input))
        ]);
        expect(results.every(r => r.farm.progression?.level === 7)).toBe(true);
      } finally {
        await second.end();
      }
    } else {
      expect(await Effect.runPromise(Effect.flip(claimFarmLevel(db, input)))).toMatchObject({ _tag: "LevelClaimRuleError" });
    }
    const after = await f.snapshot();
    const takeBread = enough ? Math.min(5, bread) : 0;
    expect(after.inventory.find(i => i.itemKey === "bread")?.quantity).toBe(bread - takeBread);
    expect(after.inventory.find(i => i.itemKey === "beer")?.quantity).toBe(beer - (enough ? 5 - takeBread : 0));
    expect(after.farm.carriedItem?.quantity).toBe(2);
    expect(after.farm.production.bread.pending).toEqual(snapshot.farm.production.bread.pending);
    expect(after.farm.progression?.level).toBe(enough ? 7 : 6);
  });
  it.each([
    { barley: 14, fish: 3, fed: 1, seed: 1, complete: true, succeeds: false },
    { barley: 15, fish: 2, fed: 1, seed: 1, complete: true, succeeds: false },
    { barley: 15, fish: 3, fed: 0, seed: 1, complete: true, succeeds: false },
    { barley: 15, fish: 3, fed: 1, seed: 0, complete: true, succeeds: false },
    { barley: 15, fish: 3, fed: 1, seed: 1, complete: false, succeeds: false },
    { barley: 15, fish: 4, fed: 1, seed: 1, complete: true, succeeds: true }
  ])("validates and consumes both level-5 offerings: %j", async scenario => {
    const f = await fixture(1);
    if (!scenario.seed) await db.delete(farmGroundItems).where(eq(farmGroundItems.farmId, f.farmId));
    await db.update(farms).set({ level: 4, progressionStats: { ...INITIAL_PROGRESSION_STATS, fishFed: scenario.fed } }).where(eq(farms.id, f.farmId));
    await db.insert(farmInventory).values({ farmId: f.farmId, itemKey: "fish", quantity: scenario.fish });
    await db.insert(farmBuildings).values({ farmId: f.farmId, type: "granary", column: 5, row: 0, storedBarley: scenario.barley,
      startedAt: new Date(0), completesAt: new Date(scenario.complete ? 1000 : Date.now() + 60000) });
    const input = { ...f.input, expectedLevel: 4 };
    const progress = evaluateProgression(await f.snapshot(), Date.now());
    expect(progress.canClaim).toBe(scenario.succeeds);
    expect(progress.offerings).toEqual([{ source: "fish", quantity: 3 }, { source: "granary_barley", quantity: 15 }]);
    if (scenario.succeeds) {
      const result = await Effect.runPromise(claimFarmLevel(db, input));
      expect(result.farm.progression?.level).toBe(5);
      expect(result.buildings[0]?.storedBarley).toBe(0);
      expect(result.inventory.find(i => i.itemKey === "fish")?.quantity).toBe(1);
      expect(result.groundItems[0]?.quantity).toBe(1);
      const retry = await Effect.runPromise(claimFarmLevel(db, input));
      expect(retry.farm.progression?.level).toBe(5);
      expect(retry.buildings[0]?.storedBarley).toBe(0);
      expect(retry.inventory.find(i => i.itemKey === "fish")?.quantity).toBe(1);
    } else {
      expect(await Effect.runPromise(Effect.flip(claimFarmLevel(db, input)))).toMatchObject({ _tag: "LevelClaimRuleError" });
      const result = await f.snapshot();
      expect(result.farm.progression?.level).toBe(4);
      expect(result.buildings[0]?.storedBarley).toBe(scenario.barley);
      expect(result.inventory.find(i => i.itemKey === "fish")?.quantity).toBe(scenario.fish);
    }
  });
  it.each(["ground", "planted", "farm", "carried", "expired", "sowing", "none"] as const)(
    "requires a full granary and preserves qualifying seed: %s", async reserve => {
      const f = await fixture(1);
      await db.update(farms).set({ level: 3, progressionStats: { ...INITIAL_PROGRESSION_STATS, harvests: 50, level3Baseline: { harvests: 0 } },
        ...(reserve === "carried" ? { carriedItemKey: "barley", carriedItemQuantity: 1, carriedItemExpiresAt: new Date(Date.now() + 86400000) } : {})
      }).where(eq(farms.id, f.farmId));
      if (reserve !== "ground") await db.delete(farmGroundItems).where(eq(farmGroundItems.farmId, f.farmId));
      if (reserve === "expired") await db.insert(farmGroundItems).values({ farmId: f.farmId, itemKey: "barley", quantity: 1, column: 2, row: 2, expiresAt: new Date(0) });
      if (reserve === "farm") await db.insert(farmInventory).values({ farmId: f.farmId, itemKey: "barley", quantity: 1 });
      if (reserve === "planted" || reserve === "sowing") await db.insert(farmCrops).values({ farmId: f.farmId, cropKey: "barley", column: 4, row: 7,
        sowingStartedAt: new Date(Date.now() - 20000), plantedAt: new Date(Date.now() + (reserve === "planted" ? -10000 : 60000)), growthCompletesAt: new Date(Date.now() + 1800000) });
      await db.insert(farmBuildings).values({ farmId: f.farmId, type: "granary", column: 5, row: 0, storedBarley: 14, startedAt: new Date(0), completesAt: new Date(1000) });
      await db.insert(shekelTransactions).values({ playerId: f.input.playerId, idempotencyKey: randomUUID(), type: "market_sale", itemKey: "barley", itemQuantity: 5, unitPrice: 1, delta: 5, balanceAfter: 5 });
      const input = { ...f.input, expectedLevel: 3 };
      expect(await Effect.runPromise(Effect.flip(claimFarmLevel(db, input)))).toMatchObject({ _tag: "LevelClaimRuleError" });
      await db.update(farmBuildings).set({ storedBarley: 15 }).where(eq(farmBuildings.farmId, f.farmId));
      if (reserve === "ground" || reserve === "planted") {
        const result = await Effect.runPromise(claimFarmLevel(db, input));
        expect(result.farm.progression?.level).toBe(4);
        expect(result.buildings[0]?.storedBarley).toBe(0);
        if (reserve === "ground") expect(result.groundItems[0]?.quantity).toBe(1);
        else expect(result.crops).toHaveLength(1);
        const retry = await Effect.runPromise(claimFarmLevel(db, input));
        expect(retry.farm.progression?.level).toBe(4);
        expect(retry.buildings[0]?.storedBarley).toBe(0);
      } else {
        expect(await Effect.runPromise(Effect.flip(claimFarmLevel(db, input)))).toMatchObject({ _tag: "LevelClaimRuleError" });
        expect((await f.snapshot()).buildings[0]?.storedBarley).toBe(15);
      }
    });
  it("protects existing introductory farms while still consuming automatic rations", async () => {
    const f = await fixture();
    await db.update(farms).set({ happiness: 20, happinessCheckedAt: new Date(0),
      nextBarleyConsumptionAt: new Date(Date.now() - 1000) }).where(eq(farms.id, f.farmId));
    await db.insert(farmInventory).values({ farmId: f.farmId, itemKey: "barley", quantity: 1 });
    const snapshot = await f.snapshot();
    expect(snapshot.farm.household.happiness).toBe(80);
    expect(snapshot.inventory.find(i => i.itemKey === "barley")?.quantity ?? 0).toBe(0);
    expect(snapshot.farm.household.hungrySince).toBeNull();
  });
  it("starts level 4 decay without introductory debt or a fish cooldown", async () => {
    const f = await fixture();
    await db.update(farms).set({ level: 3, progressionStats: { ...INITIAL_PROGRESSION_STATS, harvests: 50, level3Baseline: { harvests: 0 } }, happiness: 70, happinessCheckedAt: new Date(0), hungrySince: new Date(0) }).where(eq(farms.id, f.farmId));
    await db.insert(farmInventory).values({ farmId: f.farmId, itemKey: "barley", quantity: 1 });
    await db.insert(farmBuildings).values({ farmId: f.farmId, type: "granary", column: 5, row: 0, storedBarley: 15, startedAt: new Date(0), completesAt: new Date(1000) });
    await db.insert(shekelTransactions).values({ playerId: f.input.playerId, idempotencyKey: randomUUID(), type: "market_sale", itemKey: "barley", itemQuantity: 5, unitPrice: 1, delta: 5, balanceAfter: 5 });
    const result = await Effect.runPromise(claimFarmLevel(db, { ...f.input, expectedLevel: 3 }));
    // The separate farm ration adds 10 happiness without consuming the offering.
    expect(result.farm.household.happiness).toBe(80);
    expect(result.farm.household.lastFishAt).toBeNull();
    await db.update(farms).set({ happinessCheckedAt: new Date(Date.now() - 3600000) }).where(eq(farms.id, f.farmId));
    expect((await f.snapshot()).farm.household.happiness).toBe(75);
  });
  it("refuses to consume the last five barley without a field", async () => {
    const f = await fixture();
    expect(evaluateProgression(await f.snapshot(), Date.now())).toMatchObject({ canClaim: false, seedSafe: false });
    expect(await Effect.runPromise(Effect.flip(claimFarmLevel(db, f.input)))).toMatchObject({ _tag: "LevelClaimRuleError" });
    expect((await f.snapshot()).groundItems[0]?.quantity).toBe(5);
  });
  it("consumes five and preserves a sixth barley, even on repeated claims", async () => {
    const f = await fixture(6);
    const result = await Effect.runPromise(claimFarmLevel(db, f.input));
    expect(result.farm.progression?.level).toBe(2);
    expect(result.groundItems[0]?.quantity).toBe(1);
    const retry = await Effect.runPromise(claimFarmLevel(db, f.input));
    expect(retry.farm.progression?.level).toBe(2);
    expect(retry.groundItems[0]?.quantity).toBe(1);
  });
  it("allows five barley when another field is planted", async () => {
    const f = await fixture();
    await db.insert(farmCrops).values({ farmId: f.farmId, cropKey: "barley", column: 4, row: 7,
      sowingStartedAt: new Date(Date.now() - 20000), plantedAt: new Date(Date.now() - 10000), growthCompletesAt: new Date(Date.now() + 1800000) });
    const result = await Effect.runPromise(claimFarmLevel(db, f.input));
    expect(result.farm.progression?.level).toBe(2);
    expect(result.groundItems).toHaveLength(0);
    expect(result.crops).toHaveLength(1);
  });
  it("counts carried or stored seed but not expired barley or brewing supplies", async () => {
    const f = await fixture();
    await db.insert(farmGroundItems).values({ farmId: f.farmId, itemKey: "barley", quantity: 1, column: 3, row: 2, expiresAt: new Date(0) });
    expect(evaluateProgression(await f.snapshot(), Date.now()).seedSafe).toBe(false);
    await db.update(farms).set({ carriedItemKey: "barley", carriedItemQuantity: 1, carriedItemExpiresAt: new Date(Date.now() + 86400000) }).where(eq(farms.id, f.farmId));
    expect(evaluateProgression(await f.snapshot(), Date.now()).seedSafe).toBe(true);
    const result = await Effect.runPromise(claimFarmLevel(db, f.input));
    expect(result.farm.carriedItem?.quantity).toBe(1);
  });
  it("does not mistake starter bundles for a harvest or allow skipping levels", async () => {
    const f = await fixture(6);
    await db.update(farms).set({ progressionStats: INITIAL_PROGRESSION_STATS }).where(eq(farms.id, f.farmId));
    expect(evaluateProgression(await f.snapshot(), Date.now()).canClaim).toBe(false);
    expect(await Effect.runPromise(Effect.flip(claimFarmLevel(db, { ...f.input, expectedLevel: 2 })))).toMatchObject({ _tag: "LevelClaimRuleError" });
  });
  it("serializes simultaneous claims so the offering is spent only once", async () => {
    const f = await fixture(6);
    const second = new Client({ connectionString }); await second.connect();
    try {
      const results = await Promise.all([Effect.runPromise(claimFarmLevel(db, f.input)), Effect.runPromise(claimFarmLevel(createDatabase(second), f.input))]);
      expect(results.map(r => r.farm.progression?.level)).toEqual([2, 2]);
      expect((await f.snapshot()).groundItems[0]?.quantity).toBe(1);
    } finally { await second.end(); }
  });
  it("starts legacy level-3 harvest progress at zero and preserves its baseline on reload", async () => {
    const f = await fixture();
    await db.update(farms).set({ level: 3 }).where(eq(farms.id, f.farmId));
    const first = await f.snapshot();
    expect(first.farm.progression?.stats.level3Baseline).toEqual({ harvests: 3 });
    expect(evaluateProgression(first, Date.now()).requirements.find(r => r.label === "Crop plantings harvested")?.current).toBe(0);
    await db.update(farms).set({ progressionStats: { ...first.farm.progression!.stats, harvests: 5 } }).where(eq(farms.id, f.farmId));
    const next = await f.snapshot();
    expect(next.farm.progression?.stats.level3Baseline).toEqual({ harvests: 3 });
    expect(next.farm.progression?.stats.harvests).toBe(5);
    expect(evaluateProgression(next, Date.now()).requirements.find(r => r.label === "Crop plantings harvested")?.current).toBe(2);
  });
  it("starts legacy level-5 harvest progress at zero once, preserving lifetime totals", async () => {
    const f = await fixture();
    await db.update(farms).set({ level: 5, progressionStats: { ...INITIAL_PROGRESSION_STATS, harvests: 136 } }).where(eq(farms.id, f.farmId));
    const first = await f.snapshot();
    expect(first.farm.progression?.stats.level5Baseline).toEqual({ harvests: 136 });
    expect(first.farm.progression?.stats.harvests).toBe(136);
    expect(evaluateProgression(first, Date.now()).requirements.find(r => r.label === "Crop plantings harvested")).toMatchObject({ current: 0, required: 50, met: false });
    await db.update(farms).set({ progressionStats: { ...first.farm.progression!.stats, harvests: 138 } }).where(eq(farms.id, f.farmId));
    for (let reload = 0; reload < 2; reload++) {
      const next = await f.snapshot();
      expect(next.farm.progression?.stats.level5Baseline).toEqual({ harvests: 136 });
      expect(evaluateProgression(next, Date.now()).requirements.find(r => r.label === "Crop plantings harvested")?.current).toBe(2);
    }
  });
  it("supports every playable level and stops before the unbuilt expansion", async () => {
    const f = await fixture(6);
    let snapshot = await Effect.runPromise(claimFarmLevel(db, f.input));
    const claim = () => Effect.runPromise(claimFarmLevel(db, { ...f.input, expectedLevel: snapshot.farm.progression!.level, expectedFarmVersion: snapshot.farm.version }));
    await db.insert(farmBuildings).values({ farmId: f.farmId, type: "granary", column: 5, row: 0, storedBarley: 10, startedAt: new Date(0), completesAt: new Date(1000) });
    snapshot = await claim();
    expect(snapshot.farm.progression?.level).toBe(3);
    expect(snapshot.farm.progression?.stats.level3Baseline).toEqual({ harvests: 3 });
    expect(evaluateProgression(snapshot, Date.now()).requirements.find(r => r.label === "Crop plantings harvested")?.current).toBe(0);
    expect(snapshot.buildings[0]?.storedBarley).toBe(0);
    await db.insert(shekelTransactions).values({ playerId: f.input.playerId, idempotencyKey: randomUUID(), type: "market_sale", itemKey: "barley", itemQuantity: 5, unitPrice: 1, delta: 5, balanceAfter: 5 });
    await db.update(farms).set({ progressionStats: { ...snapshot.farm.progression!.stats, harvests: 22 } }).where(eq(farms.id, f.farmId));
    await db.update(farmBuildings).set({ storedBarley: 15 }).where(eq(farmBuildings.farmId, f.farmId));
    expect(await Effect.runPromise(Effect.flip(claimFarmLevel(db, { ...f.input, expectedLevel: 3, expectedFarmVersion: snapshot.farm.version })))).toMatchObject({ _tag: "LevelClaimRuleError" });
    const beforeUnlock = evaluateProgression(await f.snapshot(), Date.now());
    expect(beforeUnlock.requirements.find(r => r.label === "Crop plantings harvested")).toMatchObject({ current: 19, required: 20, met: false });
    await db.update(farms).set({ progressionStats: { ...snapshot.farm.progression!.stats, harvests: 23 } }).where(eq(farms.id, f.farmId));
    snapshot = await claim(); expect(snapshot.farm.progression?.level).toBe(4);
    expect(snapshot.buildings[0]?.storedBarley).toBe(0);
    expect(snapshot.groundItems[0]?.quantity).toBe(1);
    await db.insert(farmInventory).values({ farmId: f.farmId, itemKey: "fish", quantity: 3 });
    await db.update(farms).set({ progressionStats: { ...snapshot.farm.progression!.stats, fishFed: 1 } }).where(eq(farms.id, f.farmId));
    await db.update(farmBuildings).set({ storedBarley: 15 }).where(eq(farmBuildings.farmId, f.farmId));
    snapshot = await claim(); expect(snapshot.farm.progression?.level).toBe(5);
    expect(snapshot.farm.progression?.stats.level5Baseline).toEqual({ harvests: 23 });
    expect(evaluateProgression(snapshot, Date.now()).requirements.find(r => r.label === "Crop plantings harvested")?.current).toBe(0);
    expect(snapshot.buildings[0]?.storedBarley).toBe(0);
    expect(snapshot.inventory.find(i => i.itemKey === "fish")?.quantity ?? 0).toBe(0);
    await db.insert(farmBuildings).values({ farmId: f.farmId, type: "brewery", column: 2, row: 2, startedAt: new Date(0), completesAt: new Date(1000) });
    await db.insert(farmBuildings).values({ farmId: f.farmId, type: "mill", column: 0, row: 6, startedAt: new Date(0), completesAt: new Date(1000) });
    await db.insert(farmInventory).values({ farmId: f.farmId, itemKey: "flour", quantity: 2 });
    await db.update(farms).set({ progressionStats: { ...snapshot.farm.progression!.stats, harvests: 72, beerProduced: 6, processedBarley: 4 } }).where(eq(farms.id, f.farmId));
    expect(evaluateProgression(await f.snapshot(), Date.now()).requirements.find(r => r.label === "Crop plantings harvested")).toMatchObject({ current: 49, met: false });
    expect(await Effect.runPromise(Effect.flip(claimFarmLevel(db, { ...f.input, expectedLevel: 5, expectedFarmVersion: snapshot.farm.version })))).toMatchObject({ _tag: "LevelClaimRuleError" });
    await db.update(farms).set({ progressionStats: { ...snapshot.farm.progression!.stats, harvests: 73, beerProduced: 6, processedBarley: 4 } }).where(eq(farms.id, f.farmId));
    snapshot = await claim(); expect(snapshot.farm.progression?.level).toBe(6);
    expect(snapshot.farm.progression?.stats.level6Baseline).toEqual({ produced: 6, sold: 0 });
    expect(evaluateProgression(snapshot, Date.now()).requirements.map(r => r.current)).toEqual([0, 0, 0]);
    await db.insert(farmInventory).values({ farmId: f.farmId, itemKey: "beer", quantity: 5 });
    await db.update(farms).set({ progressionStats: { ...snapshot.farm.progression!.stats, beerProduced: 21 } }).where(eq(farms.id, f.farmId));
    await db.insert(shekelTransactions).values({ playerId: f.input.playerId, idempotencyKey: randomUUID(), type: "market_sale", itemKey: "beer", itemQuantity: 10, unitPrice: 5, delta: 50, balanceAfter: 55 });
    snapshot = await claim(); expect(snapshot.farm.progression?.level).toBe(7);
    await db.insert(shekelTransactions).values([0, 1, 2].map(() => ({ playerId: f.input.playerId, idempotencyKey: randomUUID(), type: "request_reward" as const, requestCustomer: "Test", delta: 5, balanceAfter: 20 })));
    await db.update(farmBuildings).set({ storedBarley: 20 }).where(and(eq(farmBuildings.farmId, f.farmId), eq(farmBuildings.type, "granary")));
    await db.insert(farmInventory).values({ farmId: f.farmId, itemKey: "donkey", quantity: 1 });
    snapshot = await claim(); expect(snapshot.farm.progression?.level).toBe(8);
    expect(evaluateProgression(snapshot, Date.now())).toMatchObject({ upcoming: false, canClaim: false });
    await db.insert(farmBuildings).values({ farmId: f.farmId, type: "warehouse", column: 8, row: 0, startedAt: new Date(0), completesAt: new Date(1000) });
    await db.insert(farmInventory).values({ farmId: f.farmId, itemKey: "bread", quantity: 10 });
    expect(snapshot.farm.progression?.stats.level8Baseline).toEqual({ harvestedBarley: 6, produced: 21 });
    await db.update(farms).set({ progressionStats: { ...snapshot.farm.progression!.stats, harvestedBarley: 106, breadProduced: 30 } }).where(eq(farms.id, f.farmId));
    snapshot = await claim(); expect(snapshot.farm.progression?.level).toBe(9);
    expect(evaluateProgression(snapshot, Date.now())).toMatchObject({ upcoming: false, canClaim: false });
    expect((await db.select().from(farmGroundItems).where(and(eq(farmGroundItems.farmId, f.farmId), eq(farmGroundItems.itemKey, "barley"))))[0]?.quantity).toBe(1);
  });
});
