import { expect, it } from "vitest";
import { festivalOccurrence, festivalMusicianActive, FESTIVAL_FIRST_OPEN as OPEN, FESTIVAL_INTERVAL, FESTIVAL_DURATION, FESTIVAL_REGISTRATION_DURATION } from "../../src/game-data/festivals";
it("uses fixed global registration and festival windows, without restarting on reload", () => {
  const event = festivalOccurrence(OPEN - 1000);
  expect(event.startsAt).toBe(OPEN + FESTIVAL_REGISTRATION_DURATION);
  expect(event.endsAt - event.startsAt).toBe(FESTIVAL_DURATION);
  expect(festivalOccurrence(event.startsAt + 5000)).toEqual(event);
  expect(festivalOccurrence(event.endsAt).opensAt).toBe(OPEN + FESTIVAL_INTERVAL);
});
it("shows the musician only for a registered player inside the full saved 24-hour window", () => {
  const event = { ...festivalOccurrence(OPEN), registered: true };
  expect(festivalMusicianActive(null, event.startsAt)).toBe(false);
  expect(festivalMusicianActive(event, event.startsAt - 1)).toBe(false);
  expect(festivalMusicianActive(event, event.startsAt)).toBe(true);
  expect(festivalMusicianActive(event, event.endsAt - 1)).toBe(true);
  expect(festivalMusicianActive(event, event.endsAt)).toBe(false);
  expect(festivalMusicianActive({ ...event, registered: false }, event.startsAt)).toBe(false);
  expect(festivalMusicianActive(event, event.startsAt + FESTIVAL_INTERVAL)).toBe(false);
});
