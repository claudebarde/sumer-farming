import { randomUUID } from "node:crypto";
import { eq, inArray, and } from "drizzle-orm";
import { Effect } from "effect";
import { Client } from "pg";
import { afterAll, afterEach, beforeAll, expect, it } from "vitest";
import { createDatabase } from "../../src/server/db/client";
import { farmBuildings, farmInventory, farms, players, pointAwards } from "../../src/server/db/schema";
import { productionAction } from "../../src/server/services/production";
import { readFarmSnapshot } from "../../src/server/services/farmSnapshot";
import { productionIngredientsAwaitingPickup } from "../../src/client/game/productionIngredientsAwaitingPickup";
import { farmerProductionJob } from "../../src/game-core/farm/farmerProduction";

const client = new Client({ connectionString: process.env.TEST_DATABASE_URL ?? "postgres://sumer:sumer_dev@localhost:5432/sumer_farming" });
const db = createDatabase(client), ids: string[] = [];
beforeAll(() => client.connect());
afterEach(async () => { if(ids.length) await db.delete(players).where(inArray(players.id, ids.splice(0))); });
afterAll(() => client.end());
const fixture = async (level=12, wool=6) => {
  const playerId=randomUUID(); ids.push(playerId);
  await db.insert(players).values({id:playerId,displayName:"Spinning test",pointsStartedAt:new Date(0)});
  const [farm]=await db.insert(farms).values({playerId,level}).returning();
  const [workshop]=await db.insert(farmBuildings).values({farmId:farm!.id,type:"spinningWorkshop",column:5,row:3,startedAt:new Date(0),completesAt:new Date(1)}).returning();
  const [warehouse]=await db.insert(farmBuildings).values({farmId:farm!.id,type:"warehouse",column:8,row:3,startedAt:new Date(0),completesAt:new Date(1)}).returning();
  await db.insert(farmInventory).values({farmId:farm!.id,itemKey:"wool",quantity:wool,locations:{[warehouse!.id]:wool}});
  const refresh=()=>db.transaction(async tx=>{ const [f]=await tx.select().from(farms).where(eq(farms.id,farm!.id)).for("update");return readFarmSnapshot(tx,f!,false); });
  const spin=(version:number)=>productionAction(db,{type:"start_spinning",playerId,buildingId:workshop!.id,expectedFarmVersion:version});
  const finish=async()=>{
    const [f]=await db.select().from(farms).where(eq(farms.id,farm!.id));
    const job=f!.production.spinning![workshop!.id]!;
    const ended=Date.now()-1000;
    await db.update(farms).set({production:{...f!.production,spinning:{[workshop!.id]:{...job,startedAt:new Date(ended-120000).toISOString(),completesAt:new Date(ended).toISOString()}}}}).where(eq(farms.id,farm!.id));
    return refresh();
  };
  return {farm:farm!,workshop:workshop!,warehouse:warehouse!,playerId,refresh,spin,finish};
};
it("reserves two wool once, persists travel and two-minute work, completes offline exactly once",async()=>{
  const f=await fixture(); const before=await f.refresh();
  const started=await Effect.runPromise(f.spin(before.farm.version));
  const job=started.farm.production.spinning![f.workshop.id]!;
  expect(Date.parse(job.completesAt)-Date.parse(job.startedAt)).toBe(120000);
  expect(started.inventory.find(i=>i.itemKey==="wool")?.quantity).toBe(4);
  expect(farmerProductionJob(started.farm)?.type).toBe("spinning");
  expect((await f.refresh()).farm.production.spinning).toEqual(started.farm.production.spinning);
  expect(productionIngredientsAwaitingPickup(started.farm,f.warehouse.id,job.preparation.departedAt).wool).toBe(2);
  await expect(Effect.runPromise(Effect.flip(f.spin(started.farm.version)))).resolves.toMatchObject({_tag:"ProductionRuleError"});
  const finished=await f.finish();
  expect(finished.farm.production.spinning).toEqual({});
  expect(finished.farm.production.pending[f.workshop.id]).toEqual({itemKey:"yarn",quantity:1});
  expect((await f.refresh()).farm.production.pending[f.workshop.id]?.quantity).toBe(1);
  const awards=await db.select().from(pointAwards).where(and(eq(pointAwards.playerId,f.playerId),eq(pointAwards.action,"spinYarn")));
  expect(awards).toHaveLength(1); expect(awards[0]?.points).toBe(30);
  const picked=await Effect.runPromise(productionAction(db,{type:"production_delivery",action:"pickup",playerId:f.playerId,buildingId:f.workshop.id,expectedFarmVersion:finished.farm.version}));
  const stored=await Effect.runPromise(productionAction(db,{type:"production_delivery",action:"store",playerId:f.playerId,buildingId:f.workshop.id,expectedFarmVersion:picked.farm.version}));
  expect(stored.inventory.find(i=>i.itemKey==="yarn")?.locations?.[f.warehouse.id]).toBe(1);
});
it.each([[11,6],[12,1]])("rejects unavailable production (level %i, wool %i)",async(level,wool)=>{
  const f=await fixture(level,wool);const before=await f.refresh();
  await expect(Effect.runPromise(Effect.flip(f.spin(before.farm.version)))).resolves.toMatchObject({_tag:"ProductionRuleError"});
  expect((await f.refresh()).inventory.find(i=>i.itemKey==="wool")?.quantity).toBe(wool);
});
it("caps output at six and retains it without a warehouse",async()=>{
  const f=await fixture();const before=await f.refresh();
  await db.update(farms).set({production:{...before.farm.production,pending:{[f.workshop.id]:{itemKey:"yarn",quantity:6}}}}).where(eq(farms.id,f.farm.id));
  await expect(Effect.runPromise(Effect.flip(f.spin(before.farm.version)))).resolves.toMatchObject({message:"Store finished goods to make room"});
  await db.delete(farmBuildings).where(eq(farmBuildings.id,f.warehouse.id));
  const noWarehouse=await f.refresh();
  await expect(Effect.runPromise(Effect.flip(productionAction(db,{type:"production_delivery",action:"pickup",playerId:f.playerId,buildingId:f.workshop.id,expectedFarmVersion:noWarehouse.farm.version})))).resolves.toMatchObject({message:expect.stringContaining("storage")});
  expect((await f.refresh()).farm.production.pending[f.workshop.id]?.quantity).toBe(6);
});
it("porter stores yarn once and preserves excess output when the warehouse fills", async () => {
  const f = await fixture();
  const now = Date.now();
  await db.insert(farmInventory).values({ farmId: f.farm.id, itemKey: "yarn", quantity: 9, locations: { [f.warehouse.id]: 9 } });
  await db.update(farms).set({ production: { ...f.farm.production,
    pending: { [f.workshop.id]: { itemKey: "yarn", quantity: 2 } },
    porter: { hiredAt: now, expiresAt: now + 3600000, checkedAt: now, position: { column: 3, row: 5 }, job: null }
  } }).where(eq(farms.id, f.farm.id));
  const started = await f.refresh();
  expect(started.farm.production.porter?.job).toMatchObject({ itemKey: "yarn", quantity: 1 });
  expect(started.farm.production.pending[f.workshop.id]?.quantity).toBe(1);
  const { advancePorterLifecycle } = await import("../../src/server/services/porterLifecycle");
  const catchUp = () => db.transaction(async tx => {
    const [farm] = await tx.select().from(farms).where(eq(farms.id, f.farm.id)).for("update");
    return advancePorterLifecycle(tx, farm!, new Date(now + 60000));
  });
  await catchUp();
  const completed = await catchUp();
  expect(completed.production.pending[f.workshop.id]?.quantity).toBe(1);
  const [stock] = await db.select().from(farmInventory).where(and(eq(farmInventory.farmId, f.farm.id), eq(farmInventory.itemKey, "yarn")));
  expect(stock?.quantity).toBe(10);
});
it.each(["wool", "yarn"] as const)("allows %s player-market listings at level 12", async itemKey => {
  const f = await fixture();
  if (itemKey === "yarn") await db.insert(farmInventory).values({ farmId: f.farm.id, itemKey, quantity: 2, locations: { [f.warehouse.id]: 2 } });
  const { createMarketSellOrder } = await import("../../src/server/services/marketSellOrders");
  const before = await f.refresh();
  const listed = await Effect.runPromise(createMarketSellOrder(db, { playerId: f.playerId, itemKey, quantity: 1, unitPrice: 8, idempotencyKey: randomUUID(), expectedFarmVersion: before.farm.version }));
  expect(listed.inventory.find(i => i.itemKey === itemKey)?.quantity).toBe(itemKey === "wool" ? 5 : 1);
});
it.each([["wool", 6, 3], ["yarn", 12, 8]] as const)("trades %s at approved NPC prices and enforces level 12", async (itemKey, buyPrice, sellPrice) => {
  const f = await fixture();
  await db.update(players).set({ shekelBalance: 100 }).where(eq(players.id, f.playerId));
  const { buyFromNpcMarket, sellToNpcMarket } = await import("../../src/server/services/tradeMarketItem");
  const before = await f.refresh();
  const bought = await Effect.runPromise(buyFromNpcMarket(db, { playerId: f.playerId, itemKey, quantity: 1, expectedUnitPrice: buyPrice, idempotencyKey: randomUUID(), expectedFarmVersion: before.farm.version }));
  expect(bought.player.shekelBalance).toBe(100 - buyPrice);
  const sold = await Effect.runPromise(sellToNpcMarket(db, { playerId: f.playerId, itemKey, quantity: 1, expectedUnitPrice: sellPrice, idempotencyKey: randomUUID(), expectedFarmVersion: bought.farm.version }));
  expect(sold.player.shekelBalance).toBe(100 - buyPrice + sellPrice);
  await db.update(farms).set({ level: 11 }).where(eq(farms.id, f.farm.id));
  await expect(Effect.runPromise(Effect.flip(buyFromNpcMarket(db, { playerId: f.playerId, itemKey, quantity: 1, expectedUnitPrice: buyPrice, idempotencyKey: randomUUID(), expectedFarmVersion: sold.farm.version })))).resolves.toMatchObject({ _tag: "MarketTradeRuleError" });
});
it("builds one road-connected workshop for 60 shekels, six clay and two reeds in three minutes", async () => {
  const f = await fixture();
  await db.delete(farmBuildings).where(eq(farmBuildings.id, f.workshop.id));
  await db.update(players).set({ shekelBalance: 100 }).where(eq(players.id, f.playerId));
  await db.insert(farmInventory).values([
    { farmId: f.farm.id, itemKey: "clay", quantity: 6, locations: { [f.warehouse.id]: 6 } },
    { farmId: f.farm.id, itemKey: "reed", quantity: 2, locations: { [f.warehouse.id]: 2 } },
  ]);
  const { buildFarmBuilding } = await import("../../src/server/services/buildFarmBuilding");
  const before = await f.refresh();
  const built = await Effect.runPromise(buildFarmBuilding(db, { playerId: f.playerId, building: "spinningWorkshop", target: { column: 5, row: 3 }, expectedFarmVersion: before.farm.version }));
  const workshop = built.buildings.find(b => b.type === "spinningWorkshop")!;
  expect(Date.parse(workshop.completesAt) - Date.parse(workshop.startedAt)).toBe(180000);
  expect(built.player.shekelBalance).toBe(40);
  expect(built.inventory.find(i => i.itemKey === "clay")?.quantity ?? 0).toBe(0);
  expect(built.inventory.find(i => i.itemKey === "reed")?.quantity ?? 0).toBe(0);
  expect((await f.refresh()).buildings.find(b => b.id === workshop.id)?.completesAt).toBe(workshop.completesAt);
});
