import { randomUUID } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { Effect } from "effect";
import { Client } from "pg";
import { afterAll, afterEach, beforeAll, expect, it } from "vitest";
import { createDatabase } from "../../src/server/db/client";
import { farmBuildings, farms, players, shekelTransactions } from "../../src/server/db/schema";
import { buyFromNpcMarket, sellToNpcMarket } from "../../src/server/services/tradeMarketItem";
import { destroyBuilding } from "../../src/server/services/destroyBuilding";
import { readFarmSnapshot } from "../../src/server/services/farmSnapshot";
const client = new Client({ connectionString: process.env.TEST_DATABASE_URL ?? "postgres://sumer:sumer_dev@localhost:5432/sumer_farming" });
const db = createDatabase(client);
const ids: string[] = [];
beforeAll(() => client.connect());
afterEach(async () => { if (ids.length) await db.delete(players).where(inArray(players.id, ids)); ids.length = 0; });
afterAll(() => client.end());
const fixture = async (level = 13, shekelBalance = 60) => {
  const playerId = randomUUID(); ids.push(playerId);
  await db.insert(players).values({ id: playerId, displayName: "Butcher tools test", shekelBalance });
  const [farm] = await db.insert(farms).values({ playerId, level }).returning();
  const refresh = () => db.transaction(async tx => {
    const [saved] = await tx.select().from(farms).where(eq(farms.id, farm!.id)).for("update");
    return readFarmSnapshot(tx, saved!, false);
  });
  return { farm: farm!, refresh, input: { playerId, itemKey: "butcherTools" as const, quantity: 1, expectedUnitPrice: 20, expectedFarmVersion: 1, idempotencyKey: randomUUID() } };
};
it.each([[12,60,1,"trade_unavailable"],[13,19,1,"insufficient_shekels"],[13,60,2,"insufficient_storage"]] as const)("rejects invalid purchase %s/%s/%s", async (level, balance, quantity, reason) => {
  const f = await fixture(level, balance);
  expect(await Effect.runPromise(Effect.flip(buyFromNpcMarket(db, {...f.input, quantity})))).toMatchObject({ rule: { type: reason } });
  const saved = await f.refresh();
  expect(saved.player.shekelBalance).toBe(balance);
  expect(saved.inventory.find(i => i.itemKey === "butcherTools")?.quantity ?? 0).toBe(0);
});
it("charges once, preserves ownership on reload and demolition, and prevents buying twice or selling", async () => {
  const f = await fixture();
  const bought = await Effect.runPromise(buyFromNpcMarket(db, f.input));
  expect(bought.player.shekelBalance).toBe(40);
  expect((await Effect.runPromise(buyFromNpcMarket(db, f.input))).player.shekelBalance).toBe(40);
  expect((await f.refresh()).inventory.find(i => i.itemKey === "butcherTools")?.quantity).toBe(1);
  const next = {...f.input, expectedFarmVersion: bought.farm.version, idempotencyKey: randomUUID()};
  expect(await Effect.runPromise(Effect.flip(buyFromNpcMarket(db, next)))).toMatchObject({rule:{type:"insufficient_storage"}});
  expect(await Effect.runPromise(Effect.flip(sellToNpcMarket(db, {...next, expectedUnitPrice:0})))).toMatchObject({rule:{type:"trade_unavailable"}});
  const [workshop] = await db.insert(farmBuildings).values({ farmId:f.farm.id, type:"butcherWorkshop", column:5, row:3, startedAt:new Date(0), completesAt:new Date(180000) }).returning();
  const removed = await Effect.runPromise(destroyBuilding(db, {type:"destroy_building", playerId:f.input.playerId, buildingId:workshop!.id, expectedFarmVersion:bought.farm.version}));
  expect(removed.inventory.find(i => i.itemKey === "butcherTools")?.quantity).toBe(1);
  expect(await db.select().from(shekelTransactions).where(eq(shekelTransactions.playerId,f.input.playerId))).toHaveLength(1);
});
