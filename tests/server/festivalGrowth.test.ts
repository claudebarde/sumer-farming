import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { eq, inArray } from "drizzle-orm";
import { beforeAll, afterAll, afterEach, expect, it } from "vitest";
import { createDatabase } from "../../src/server/db/client";
import { players, farms, neighbourhoods, farmCrops, festivalRegistrations, farmInventory } from "../../src/server/db/schema";
import { festivalCropTiming, reconcileFestivalGrowth } from "../../src/server/services/festivalGrowth";
import { advanceFarmLifecycle } from "../../src/server/services/farmLifecycle";
import { advanceBatchPlanting } from "../../src/server/services/batchPlantingLifecycle";
import { readFarmSnapshot } from "../../src/server/services/farmSnapshot";
import { FESTIVAL_FIRST_OPEN, festivalOccurrence } from "../../src/game-data/festivals";
import { CROP_DEFINITIONS } from "../../src/game-data/crops";
import { barleyHarvestYield, BARLEY_CLEARING_MS, BARLEY_WITHERING_MS } from "../../src/game-core/farm/barleyDecay";
const client=new Client({connectionString:process.env.TEST_DATABASE_URL ?? "postgres://sumer:sumer_dev@localhost:5432/sumer_farming"});
const db=createDatabase(client), ids:string[]=[], homes:string[]=[];
const window=festivalOccurrence(FESTIVAL_FIRST_OPEN), start=window.startsAt, end=window.endsAt, minute=60000;
beforeAll(()=>client.connect());
afterEach(async()=>{if(ids.length) await db.delete(players).where(inArray(players.id,ids)); if(homes.length) await db.delete(neighbourhoods).where(inArray(neighbourhoods.id,homes)); ids.length=homes.length=0;});
afterAll(()=>client.end());
async function fixture(registered=true){
  const id=randomUUID(),home=randomUUID();ids.push(id);homes.push(home);
  await db.insert(players).values({id,displayName:"Growth test"});
  const [farm]=await db.insert(farms).values({playerId:id,level:12}).returning();
  await db.insert(neighbourhoods).values({id:home,city:"ur",name:"Growth test"});
  if(registered) await db.insert(festivalRegistrations).values({playerId:id,neighbourhoodId:home,opensAt:new Date(window.opensAt),startsAt:new Date(start),endsAt:new Date(end),registeredAt:new Date(window.opensAt),points:124});
  return farm;
}
it("adjusts saved growing crops once, preserves progress metadata and survives refresh after the festival",async()=>{
  const farm=await fixture();
  await db.insert(farmCrops).values({farmId:farm.id,cropKey:"barley",column:1,row:1,sowingStartedAt:new Date(start-15*minute-10000),plantedAt:new Date(start-15*minute),growthCompletesAt:new Date(start+15*minute),decayEligible:true});
  const reconcile=(now:number)=>db.transaction(async tx=>{const [locked]=await tx.select().from(farms).where(eq(farms.id,farm.id)).for("update");return reconcileFestivalGrowth(tx,locked,new Date(now));});
  const first=await reconcile(start);
  const second=await reconcile(end+minute);
  expect(second.version).toBe(first.version);
  const [crop]=await db.select().from(farmCrops).where(eq(farmCrops.farmId,farm.id));
  expect(crop.growthCompletesAt.getTime()).toBe(start+12*minute);
  const snapshot=await db.transaction(tx=>readFarmSnapshot(tx,second,false));
  expect(snapshot.crops[0].festivalGrowth?.baseCompletesAt).toBe(start+15*minute);
  expect(barleyHarvestYield(crop,crop.growthCompletesAt.getTime()+BARLEY_WITHERING_MS-1)).toBe(2);
  expect(barleyHarvestYield(crop,crop.growthCompletesAt.getTime()+BARLEY_WITHERING_MS)).toBe(1);
});
it("uses saved receipts for new crops even when reconciling after the festival, excluding palms and nonparticipants",async()=>{
  const farm=await fixture(),other=await fixture(false);
  await db.transaction(async tx=>{
    for(const cropKey of ["barley","sesame","datePalm"] as const){
      const duration=CROP_DEFINITIONS[cropKey].growthDurationMs;
      const result=await festivalCropTiming(tx,farm.playerId,cropKey,new Date(start),new Date(start+duration));
      expect(result.growthCompletesAt.getTime()).toBe(start+(cropKey==="datePalm"?duration:duration/1.25));
      const ordinary=await festivalCropTiming(tx,other.playerId,cropKey,new Date(start),new Date(start+duration));
      expect(ordinary.growthCompletesAt.getTime()).toBe(start+duration);
    }
    const crossing=await festivalCropTiming(tx,farm.playerId,"barley",new Date(end-10*minute),new Date(end+20*minute));
    expect(crossing.growthCompletesAt.getTime()).toBe(end+17.5*minute);
    const after=await festivalCropTiming(tx,farm.playerId,"barley",new Date(end),new Date(end+30*minute));
    expect(after.festivalGrowth).toBeNull();
  });
});
it("offline queued planting uses each saved planting timestamp and does not duplicate seeds or crops",async()=>{
  const farm=await fixture();
  const [queued]=await db.update(farms).set({production:{...farm.production,planting:{id:randomUUID(),cropKey:"sesame",mode:"plant",total:1,stopRequested:false,remaining:[{column:2,row:2}],source:{type:"farm",column:1,row:2},phase:{type:"ready"},nextStepAt:new Date(end-10*minute-10000).toISOString(),travelMs:[0],carriedSeeds:{quantity:1,expiresAt:null},decayEligible:true}}}).where(eq(farms.id,farm.id)).returning();
  const finished=await db.transaction(tx=>advanceBatchPlanting(tx,queued,new Date(end+minute)));
  expect(finished.production.planting).toBeNull();
  const [crop]=await db.select().from(farmCrops).where(eq(farmCrops.farmId,farm.id));
  expect(crop.plantedAt.getTime()).toBe(end-10*minute);
  expect(crop.growthCompletesAt.getTime()).toBe(end+47.5*minute);
  await db.transaction(tx=>advanceBatchPlanting(tx,finished,new Date(end+2*minute)));
  expect(await db.select().from(farmCrops).where(eq(farmCrops.farmId,farm.id))).toHaveLength(1);
  expect(await db.select().from(farmInventory).where(eq(farmInventory.farmId,farm.id))).toHaveLength(0);
});
it("reconciles accelerated ripening before clearing expired barley after a long absence",async()=>{
  const farm=await fixture();
  await db.insert(farmCrops).values({farmId:farm.id,cropKey:"barley",column:1,row:1,sowingStartedAt:new Date(start-10000),plantedAt:new Date(start),growthCompletesAt:new Date(start+30*minute),decayEligible:true});
  const at=start+24*minute+BARLEY_CLEARING_MS;
  await db.transaction(tx=>advanceFarmLifecycle(tx,farm,new Date(at)));
  expect(await db.select().from(farmCrops).where(eq(farmCrops.farmId,farm.id))).toHaveLength(0);
});
