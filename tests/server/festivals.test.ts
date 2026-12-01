import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { and, eq, inArray } from "drizzle-orm";
import { beforeAll, afterAll, afterEach, expect, it } from "vitest";
import { createDatabase } from "../../src/server/db/client";
import { players, farms, neighbourhoods, neighbourhoodMembers, zigguratProjects, zigguratDonations, farmInventory, pointAwards, festivalRegistrations } from "../../src/server/db/schema";
import { registerFestival, readFestival } from "../../src/server/services/festivals";
import { FESTIVAL_FIRST_OPEN as OPEN, festivalOccurrence, festivalMusicianActive } from "../../src/game-data/festivals";
import { emptyMaterials } from "../../src/game-data/ziggurat";
const connectionString = process.env.TEST_DATABASE_URL ?? "postgres://sumer:sumer_dev@localhost:5432/sumer_farming";
const client = new Client({ connectionString });
const db = createDatabase(client);
const ids: string[] = [], homes: string[] = [];
beforeAll(() => client.connect());
afterEach(async () => {
  if (ids.length) await db.delete(players).where(inArray(players.id, ids));
  if (homes.length) await db.delete(neighbourhoods).where(inArray(neighbourhoods.id, homes));
  ids.length = 0; homes.length = 0;
});
afterAll(() => client.end());
async function fixture() {
  const id = randomUUID(), home = randomUUID(); ids.push(id); homes.push(home);
  await db.insert(players).values({ id, displayName: "Festival test" });
  const [farm] = await db.insert(farms).values({ playerId: id, level: 12 }).returning();
  await db.insert(neighbourhoods).values({ id: home, city: "ur", name: "Festival test" });
  await db.insert(neighbourhoodMembers).values({ playerId: id, neighbourhoodId: home, slot: 1 });
  const opened = new Date(OPEN - 10 * 86400000), started = new Date(OPEN - 9 * 86400000), completed = new Date(started.getTime() + 6 * 3600000);
  await db.insert(zigguratProjects).values({ neighbourhoodId: home, fundraisingOpenedAt: opened, foundationClay: 30, foundationReed: 15,
    foundationsStartedAt: started, foundationsCompleteAt: completed,
    laterStages: Object.fromEntries([1,2,3].map(stage => [String(stage), { funded: emptyMaterials(), startedAt: started.toISOString(), completesAt: completed.toISOString() }])) });
  for (const [itemKey, quantity] of [["bread",6],["beer",6],["dates",4]] as const)
    await db.insert(farmInventory).values({ farmId: farm.id, itemKey, quantity });
  return { id, home, farm: farm.id };
}
it("persists one offering and award across retries, and restores the musician interval on later reads", async () => {
  const f = await fixture();
  expect((await registerFestival(db, f.id, OPEN, new Date(OPEN-1))).ok).toBe(false);
  const first = await registerFestival(db, f.id, OPEN, new Date(OPEN+1000));
  expect(first).toMatchObject({ ok: true, data: { registered: true, points: 124 } });
  expect(await registerFestival(db, f.id, OPEN, new Date(OPEN+2000))).toMatchObject({ ok: true });
  const stock = await db.select().from(farmInventory).where(eq(farmInventory.farmId,f.farm));
  expect(stock.filter(s => ["bread","beer","dates"].includes(s.itemKey)).every(s => s.quantity === 0)).toBe(true);
  expect(await db.select().from(festivalRegistrations).where(eq(festivalRegistrations.playerId,f.id))).toHaveLength(1);
  expect(await db.select().from(pointAwards).where(and(eq(pointAwards.playerId,f.id),eq(pointAwards.action,"festivalOffering")))).toHaveLength(1);
  const occurrence = festivalOccurrence(OPEN);
  const restored = await readFestival(db, f.id, new Date(occurrence.startsAt+5000));
  expect(festivalMusicianActive(restored, restored.serverTime)).toBe(true);
  const ended = await readFestival(db, f.id, new Date(occurrence.endsAt));
  expect(ended.registered).toBe(false);
  expect(festivalMusicianActive(ended, ended.serverTime)).toBe(false);
});
it("rejects incomplete offerings without partially spending, and enforces level and completed ziggurat", async () => {
  const f = await fixture();
  await db.update(farmInventory).set({quantity:3}).where(and(eq(farmInventory.farmId,f.farm),eq(farmInventory.itemKey,"beer")));
  expect((await registerFestival(db,f.id,OPEN,new Date(OPEN+1000))).ok).toBe(false);
  expect((await db.select().from(farmInventory).where(and(eq(farmInventory.farmId,f.farm),eq(farmInventory.itemKey,"bread"))))[0].quantity).toBe(6);
  await db.update(farms).set({level:11}).where(eq(farms.id,f.farm));
  expect((await readFestival(db,f.id,new Date(OPEN))).eligible).toBe(false);
  await db.update(farms).set({level:12}).where(eq(farms.id,f.farm));
  await db.update(zigguratProjects).set({laterStages:{}}).where(eq(zigguratProjects.neighbourhoodId,f.home));
  expect((await readFestival(db,f.id,new Date(OPEN))).eligible).toBe(false);
});
it("rounds the construction bonus and refuses registrations at the closing boundary", async () => {
  const f = await fixture();
  await db.insert(zigguratDonations).values({playerId:f.id,neighbourhoodId:f.home,idempotencyKey:randomUUID(),requestedClay:1,requestedReed:0,clay:1,reed:0,points:1});
  const occurrence = festivalOccurrence(OPEN);
  expect((await registerFestival(db,f.id,OPEN,new Date(occurrence.closesAt))).ok).toBe(false);
  expect(await registerFestival(db,f.id,OPEN,new Date(OPEN+1000))).toMatchObject({ok:true,data:{points:136}});
});
it("serializes simultaneous registration attempts across separate connections", async () => {
  const f = await fixture();
  const other = new Client({ connectionString }); await other.connect();
  try {
    const results = await Promise.all([
      registerFestival(db,f.id,OPEN,new Date(OPEN+1000)),
      registerFestival(createDatabase(other),f.id,OPEN,new Date(OPEN+1000))
    ]);
    expect(results.every(result => result.ok)).toBe(true);
    expect(await db.select().from(festivalRegistrations).where(eq(festivalRegistrations.playerId,f.id))).toHaveLength(1);
    const awards = await db.select().from(pointAwards).where(and(eq(pointAwards.playerId,f.id),eq(pointAwards.action,"festivalOffering")));
    expect(awards).toHaveLength(1); expect(awards[0].points).toBe(124);
  } finally { await other.end(); }
});
