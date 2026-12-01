import { randomUUID } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { Client } from "pg";
import { afterAll, afterEach, beforeAll, expect, it } from "vitest";
import { createDatabase } from "../../src/server/db/client";
import { farmBuildings, farmInventory, farms, players } from "../../src/server/db/schema";
import { craftCushion, craftFurniture } from "../../src/server/services/craftCushion";
import { saveHomeAppearance, saveHomeFurniture } from "../../src/server/services/homeAppearance";
import { readFarmSnapshot } from "../../src/server/services/farmSnapshot";

const connectionString = process.env.TEST_DATABASE_URL ?? "postgres://sumer:sumer_dev@localhost:5432/sumer_farming";
const client = new Client({ connectionString });
const db = createDatabase(client), ids: string[] = [];
beforeAll(() => client.connect());
afterEach(async () => { if (ids.length) await db.delete(players).where(inArray(players.id, ids.splice(0))); });
afterAll(() => client.end());
const setup = async (yarn = 5, wool = 4, completed = true) => {
  const playerId = randomUUID(); ids.push(playerId);
  await db.insert(players).values({ id: playerId, displayName: "Cushion test" });
  const [farm] = await db.insert(farms).values({ playerId, level: 12 }).returning();
  const [workshop] = await db.insert(farmBuildings).values({ farmId: farm!.id, type: "spinningWorkshop", column: 5, row: 3, startedAt: new Date(0), completesAt: new Date(completed ? 1 : Date.now() + 180_000) }).returning();
  const [warehouse] = await db.insert(farmBuildings).values({ farmId: farm!.id, type: "warehouse", column: 8, row: 3, startedAt: new Date(0), completesAt: new Date(1) }).returning();
  await db.insert(farmInventory).values([
    { farmId: farm!.id, itemKey: "yarn", quantity: yarn, locations: { [warehouse!.id]: yarn } },
    { farmId: farm!.id, itemKey: "wool", quantity: wool, locations: { [warehouse!.id]: wool } },
  ]);
  return { playerId, farm: farm!, workshop: workshop!, warehouse: warehouse! };
};

it("charges exactly once, persists ownership, and keeps it through removal and exterior changes", async () => {
  const f = await setup();
  const result = await craftCushion(db, f.playerId);
  expect(result.ok).toBe(true);
  if (!result.ok) return;
  expect(result.snapshot.inventory.find(i => i.itemKey === "yarn")?.quantity).toBe(3);
  expect(result.snapshot.inventory.find(i => i.itemKey === "wool")?.quantity).toBe(3);
  await db.delete(farmBuildings).where(eq(farmBuildings.id, f.workshop.id));
  expect((await craftCushion(db, f.playerId)).ok).toBe(true);
  await saveHomeAppearance(db, f.playerId, { style: "farm-style-clay", decoration: "none" });
  const [saved] = await db.select().from(farms).where(eq(farms.id, f.farm.id));
  const snapshot = await db.transaction(tx => readFarmSnapshot(tx, saved!, false));
  expect(snapshot.farm.homeAppearance.craftedFurniture).toEqual(["wool-cushion"]);
  expect(snapshot.inventory.find(i => i.itemKey === "yarn")?.quantity).toBe(3);
  const placed = [{ key: "wool-cushion", x: 850, y: 700 }];
  expect((await saveHomeFurniture(db, f.playerId, { revision: 0, items: placed })).ok).toBe(true);
  expect((await saveHomeFurniture(db, f.playerId, { revision: 1, items: [] })).ok).toBe(true);
  expect((await saveHomeFurniture(db, f.playerId, { revision: 2, items: placed })).ok).toBe(true);
  const [stock] = await db.select().from(farmInventory).where(eq(farmInventory.farmId, f.farm.id));
  expect(Object.values(stock!.locations ?? {}).reduce((sum, q) => sum + q, 0)).toBe(stock!.quantity);
});
it.each([[1, 4, true], [5, 0, true], [5, 4, false]])("rejects unavailable ingredients or unfinished workshop (%i, %i, %s)", async (yarn, wool, complete) => {
  const f = await setup(yarn, wool, complete);
  expect((await craftCushion(db, f.playerId)).ok).toBe(false);
  const entries = await db.select().from(farmInventory).where(eq(farmInventory.farmId, f.farm.id));
  expect(entries.find(i => i.itemKey === "yarn")?.quantity).toBe(yarn);
  expect(entries.find(i => i.itemKey === "wool")?.quantity).toBe(wool);
});
it("rejects placement and forged exterior ownership before crafting", async () => {
  const f = await setup();
  await db.delete(farmBuildings).where(eq(farmBuildings.id, f.workshop.id));
  expect((await craftCushion(db, f.playerId)).ok).toBe(false);
  await saveHomeAppearance(db, f.playerId, { style: "farm-level-9", decoration: "none", craftedFurniture: ["wool-cushion"] });
  expect((await saveHomeFurniture(db, f.playerId, { revision: 0, items: [{ key: "wool-cushion", x: 850, y: 700 }] })).ok).toBe(false);
});
it("serializes concurrent crafts without double charging", async () => {
  const f = await setup(2, 1);
  const second = new Client({ connectionString }); await second.connect();
  try {
    const results = await Promise.all([craftCushion(db, f.playerId), craftCushion(createDatabase(second), f.playerId)]);
    expect(results.every(r => r.ok)).toBe(true);
    const entries = await db.select().from(farmInventory).where(eq(farmInventory.farmId, f.farm.id));
    expect(entries.filter(i => i.itemKey === "yarn" || i.itemKey === "wool").every(i => i.quantity === 0)).toBe(true);
    const [saved] = await db.select().from(farms).where(eq(farms.id, f.farm.id));
    expect(saved!.homeAppearance.craftedFurniture).toEqual(["wool-cushion"]);
  } finally { await second.end(); }
});

it.each(["uruk-diamond-rug", "eanna-zigzag-rug"] as const)("crafts %s once for four yarn and preserves other entitlements", async key => {
  const f = await setup(10, 1);
  expect((await craftCushion(db, f.playerId)).ok).toBe(true);
  const results = await Promise.all([craftFurniture(db, f.playerId, key), craftFurniture(db, f.playerId, key)]);
  expect(results.every(result => result.ok)).toBe(true);
  const other = key === "uruk-diamond-rug" ? "eanna-zigzag-rug" : "uruk-diamond-rug";
  expect((await craftFurniture(db, f.playerId, other)).ok).toBe(true);
  await db.delete(farmBuildings).where(eq(farmBuildings.id, f.workshop.id));
  expect((await craftFurniture(db, f.playerId, key)).ok).toBe(true);
  await saveHomeAppearance(db, f.playerId, { style: "farm-level-9", decoration: "none" });
  const [saved] = await db.select().from(farms).where(eq(farms.id, f.farm.id));
  expect(saved!.homeAppearance.craftedFurniture).toEqual(["wool-cushion", key, other]);
  const stock = await db.select().from(farmInventory).where(eq(farmInventory.farmId, f.farm.id));
  expect(stock.find(i => i.itemKey === "yarn")?.quantity ?? 0).toBe(0);
  expect(stock.find(i => i.itemKey === "wool")?.quantity ?? 0).toBe(0);
  const items = [{ key, x: 850, y: 700, orientation: "mirrored" }];
  expect((await saveHomeFurniture(db, f.playerId, { revision: 0, items })).ok).toBe(true);
  expect((await saveHomeFurniture(db, f.playerId, { revision: 1, items: [] })).ok).toBe(true);
  expect((await saveHomeFurniture(db, f.playerId, { revision: 2, items })).ok).toBe(true);
});
it("rejects rugs without enough yarn or a finished workshop and prevents free placement", async () => {
  const f = await setup(3, 0);
  expect((await craftFurniture(db, f.playerId, "uruk-diamond-rug")).ok).toBe(false);
  expect((await saveHomeFurniture(db, f.playerId, { revision: 0, items: [{key: "uruk-diamond-rug", x:850,y:700}] })).ok).toBe(false);
  const g = await setup(4, 0, false);
  expect((await craftFurniture(db, g.playerId, "eanna-zigzag-rug")).ok).toBe(false);
});
