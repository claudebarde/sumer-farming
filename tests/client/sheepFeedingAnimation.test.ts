import { expect, it } from "vitest";
import { feedingWorkElapsed } from "../../src/client/game/phaser/sheepFeedingAnimation";
import { FEED_STOP_MS, type Livestock } from "../../src/game-data/livestock";
const feeding: NonNullable<Livestock["feeding"]> = {
  id: "feeding", penId: "pen", startedAt: 1000, stepMs: 200,
  path: [{column:0,row:0},{column:1,row:0},{column:2,row:0}],
  completesAt: 1400 + FEED_STOP_MS, pickups: []
};
it("animates only the saved stop, after travel and before feeding completes", () => {
  expect(feedingWorkElapsed(feeding,999)).toBeNull();
  expect(feedingWorkElapsed(feeding,1399)).toBeNull();
  expect(feedingWorkElapsed(feeding,1400)).toBe(0);
  expect(feedingWorkElapsed(feeding,feeding.completesAt-1)).toBe(FEED_STOP_MS-1);
  expect(feedingWorkElapsed(feeding,feeding.completesAt)).toBeNull();
});
it("resumes halfway through a stop and never replays an offline completion", () => {
  expect(feedingWorkElapsed(JSON.parse(JSON.stringify(feeding)),2900)).toBe(1500);
  expect(feedingWorkElapsed(feeding,100000)).toBeNull();
  expect(feedingWorkElapsed({...feeding,path:[feeding.path[0]]},1000)).toBe(0);
});
