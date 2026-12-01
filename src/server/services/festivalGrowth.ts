import { and, eq, gt, lt, inArray, isNull, sql } from "drizzle-orm";
import type { DatabaseTransaction } from "../db/client";
import { farmCrops, farms, festivalRegistrations } from "../db/schema";
import type { CropKey } from "../../game-data/crops";
import { growthDeadline, type FestivalGrowth, type GrowthInterval } from "../../game-core/farm/festivalGrowth";

const savedTiming = (plantedAt: Date, baseCompletesAt: Date, intervals: GrowthInterval[]) => {
  const overlapping = intervals.filter(i => i.endsAt > plantedAt.getTime() && i.startsAt < baseCompletesAt.getTime());
  if (!overlapping.length) return { growthCompletesAt: baseCompletesAt, festivalGrowth: null };
  const festivalGrowth: FestivalGrowth = { baseCompletesAt: baseCompletesAt.getTime(), intervals: overlapping };
  return { festivalGrowth, growthCompletesAt: new Date(growthDeadline(plantedAt.getTime(), baseCompletesAt.getTime()-plantedAt.getTime(), overlapping)) };
};
const registeredIntervals = async (tx: DatabaseTransaction, playerId: string, from: Date, to: Date) => {
  const receipts = await tx.select({ startsAt: festivalRegistrations.startsAt, endsAt: festivalRegistrations.endsAt })
    .from(festivalRegistrations).where(and(eq(festivalRegistrations.playerId, playerId),
      gt(festivalRegistrations.endsAt, from), lt(festivalRegistrations.startsAt, to)));
  return receipts.map(r => ({ startsAt: r.startsAt.getTime(), endsAt: r.endsAt.getTime() })).sort((a,b) => a.startsAt-b.startsAt);
};
/** Only confirmed receipts confer the benefit. Preserve the original duration forever. */
export const festivalCropTiming = async (tx: DatabaseTransaction, playerId: string, cropKey: CropKey,
  plantedAt: Date, baseCompletesAt: Date) => {
  if (cropKey !== "barley" && cropKey !== "sesame") return { growthCompletesAt: baseCompletesAt, festivalGrowth: null };
  return savedTiming(plantedAt, baseCompletesAt, await registeredIntervals(tx, playerId, plantedAt, baseCompletesAt));
};

/** Called under the farm lock before harvest/decay, also for long offline absences. */
export const reconcileFestivalGrowth = async (tx: DatabaseTransaction, farm: typeof farms.$inferSelect, now: Date) => {
  const crops = await tx.select().from(farmCrops).where(and(eq(farmCrops.farmId, farm.id),
    inArray(farmCrops.cropKey, ["barley", "sesame"]), isNull(farmCrops.harvestStartedAt)));
  if (!crops.length) return farm;
  // One bounded receipt read for the whole estate, rather than a query per field.
  const intervals = await registeredIntervals(tx, farm.playerId,
    new Date(Math.min(...crops.map(c => c.plantedAt.getTime()))),
    new Date(Math.max(...crops.map(c => c.festivalGrowth?.baseCompletesAt ?? c.growthCompletesAt.getTime()))));
  if (!intervals.length) return farm;
  let changed = false;
  for (const crop of crops) {
    const timing = savedTiming(crop.plantedAt,
      new Date(crop.festivalGrowth?.baseCompletesAt ?? crop.growthCompletesAt.getTime()), intervals);
    const previous = crop.festivalGrowth;
    const next = timing.festivalGrowth;
    const sameSchedule = previous === null && next === null || previous !== null && next !== null &&
      previous.baseCompletesAt === next.baseCompletesAt && previous.intervals.length === next.intervals.length &&
      previous.intervals.every((interval, index) => interval.startsAt === next.intervals[index].startsAt && interval.endsAt === next.intervals[index].endsAt);
    if (sameSchedule && timing.growthCompletesAt.getTime() === crop.growthCompletesAt.getTime()) continue;
    await tx.update(farmCrops).set(timing).where(eq(farmCrops.id, crop.id));
    changed = true;
  }
  if (!changed) return farm;
  const [updated] = await tx.update(farms).set({ version: sql`${farms.version} + 1`, updatedAt: now }).where(eq(farms.id, farm.id)).returning();
  return updated!;
};
