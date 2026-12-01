/** Saved intervals, not the browser clock, determine the extra growth earned. */
export type GrowthInterval = { startsAt: number; endsAt: number };
export type FestivalGrowth = { baseCompletesAt: number; intervals: GrowthInterval[] };
export const FESTIVAL_GROWTH_RATE = 1.25;

/** Solve for the instant at which the required normal-speed growing time is earned. */
export const growthDeadline = (plantedAt: number, duration: number, intervals: readonly GrowthInterval[]): number => {
  let cursor = plantedAt;
  let remaining = duration;
  for (const interval of [...intervals].sort((a, b) => a.startsAt - b.startsAt)) {
    const start = Math.max(cursor, interval.startsAt);
    if (interval.endsAt <= start) continue;
    if (remaining <= start - cursor) return Math.ceil(cursor + remaining);
    remaining -= start - cursor;
    cursor = start;
    const boosted = (interval.endsAt - cursor) * FESTIVAL_GROWTH_RATE;
    if (remaining <= boosted) return Math.ceil(cursor + remaining / FESTIVAL_GROWTH_RATE);
    remaining -= boosted;
    cursor = interval.endsAt;
  }
  return Math.ceil(cursor + remaining);
};

type CropClock = { plantedAt: string; growthCompletesAt: string; festivalGrowth?: FestivalGrowth | null };
export const cropGrowthFraction = (crop: CropClock, now: number): number => {
  const planted = Date.parse(crop.plantedAt);
  const baseEnd = crop.festivalGrowth?.baseCompletesAt ?? Date.parse(crop.growthCompletesAt);
  let elapsed = Math.max(0, now - planted);
  let cursor = planted;
  for (const interval of [...(crop.festivalGrowth?.intervals ?? [])].sort((a, b) => a.startsAt - b.startsAt)) {
    const start = Math.max(cursor, interval.startsAt);
    const end = Math.min(now, interval.endsAt);
    elapsed += Math.max(0, end - start) * (FESTIVAL_GROWTH_RATE - 1);
    cursor = Math.max(cursor, interval.endsAt);
  }
  return Math.min(1, elapsed / Math.max(1, baseEnd - planted));
};
export const cropGrowthMilestone = (crop: CropClock, fraction: number): number => {
  const planted = Date.parse(crop.plantedAt);
  return growthDeadline(planted, ((crop.festivalGrowth?.baseCompletesAt ?? Date.parse(crop.growthCompletesAt)) - planted) * fraction,
    crop.festivalGrowth?.intervals ?? []);
};
