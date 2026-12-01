import { expect, it } from "vitest";
import { needsFestivalRegistration } from "../../src/game-core/farm/festivalAttention";

it("shows only during registration for an eligible player who has not registered", () => {
  const status = { opensAt: 100, closesAt: 200, eligible: true, registered: false };
  expect(needsFestivalRegistration(null, 150)).toBe(false);
  expect(needsFestivalRegistration(status, 99)).toBe(false);
  expect(needsFestivalRegistration(status, 100)).toBe(true);
  expect(needsFestivalRegistration(status, 199)).toBe(true);
  expect(needsFestivalRegistration(status, 200)).toBe(false);
  expect(needsFestivalRegistration({ ...status, registered: true }, 150)).toBe(false);
  expect(needsFestivalRegistration({ ...status, eligible: false }, 150)).toBe(false);
});
