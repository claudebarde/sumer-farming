import { describe, expect, it } from "vitest";
import { cropGrowthFraction, cropGrowthMilestone, growthDeadline } from "../../src/game-core/farm/festivalGrowth";
import { cropSprite, nextCropTransition } from "../../src/client/game/phaser/cropPresentation";
import type { FarmSnapshot } from "../../src/schemas/farm";
const minute = 60000;
const start = Date.parse("2026-12-05T18:00:00Z");
const interval = { startsAt: start, endsAt: start + 24 * 60 * minute };
const crop = (planted: number, duration = 30 * minute): FarmSnapshot["crops"][number] => ({
  id: "test", column: 1, row: 1, cropKey: "barley", sowingStartedAt: new Date(planted-10000).toISOString(),
  plantedAt: new Date(planted).toISOString(), growthCompletesAt: new Date(growthDeadline(planted,duration,[interval])).toISOString(),
  festivalGrowth: { baseCompletesAt: planted+duration, intervals: [interval] }, harvestStartedAt: null, harvestCompletesAt: null
});
describe("festival growth clock", () => {
  it("grows barley in 24 minutes and sesame in 48 minutes within the festival", () => {
    expect(growthDeadline(start,30*minute,[interval])).toBe(start+24*minute);
    expect(growthDeadline(start,60*minute,[interval])).toBe(start+48*minute);
  });
  it("preserves existing progress before the start, boosting only the remainder", () => {
    const c = crop(start-15*minute);
    expect(Date.parse(c.growthCompletesAt)).toBe(start+12*minute);
    expect(cropGrowthFraction(c,start-5*minute)).toBeCloseTo(1/3);
    expect(cropGrowthFraction(c,start)).toBe(.5);
    expect(cropGrowthFraction(c,start+6*minute)).toBe(.75);
  });
  it("stops boosting at the end without losing accumulated growth", () => {
    const c=crop(interval.endsAt-10*minute);
    expect(Date.parse(c.growthCompletesAt)).toBe(interval.endsAt+17.5*minute);
    expect(cropGrowthFraction(c,interval.endsAt)).toBeCloseTo(12.5/30);
    expect(cropGrowthFraction(c,interval.endsAt+10*minute)).toBe(.75);
  });
  it("does not boost completed crops, planting at the end, or non-participants", () => {
    expect(growthDeadline(start-30*minute,30*minute,[interval])).toBe(start);
    expect(growthDeadline(interval.endsAt,30*minute,[interval])).toBe(interval.endsAt+30*minute);
    expect(growthDeadline(start,30*minute,[])).toBe(start+30*minute);
  });
  it("handles long absences, multiple periods and overlapping intervals without stacking", () => {
    expect(growthDeadline(0,100,[{startsAt:0,endsAt:20},{startsAt:40,endsAt:60}])).toBe(90);
    expect(growthDeadline(start,30*minute,[interval,interval])).toBe(start+24*minute);
    expect(cropGrowthFraction(crop(start),interval.endsAt+minute)).toBe(1);
    expect(cropGrowthFraction(crop(start),start-1)).toBe(0);
  });
  it("uses actual progress for growth bars and sprite-stage transitions", () => {
    const c=crop(start-15*minute);
    const middle=cropGrowthMilestone(c,1/3);
    expect(middle).toBe(start-5*minute);
    expect(cropSprite(c,middle-1)).toBe("barleySeeded");
    expect(cropSprite(c,middle)).toBe("barleyGrowing");
    expect(nextCropTransition(c,middle-1)).toBe(middle);
    const sesame={...crop(start,60*minute),cropKey:"sesame" as const};
    expect(cropSprite(sesame,start+12*minute)).toBe("sesameGrowing");
    expect(cropSprite(sesame,start+28*minute)).toBe("sesameFlowering");
    expect(cropSprite(sesame,start+48*minute)).toBe("sesameRipe");
  });
});
