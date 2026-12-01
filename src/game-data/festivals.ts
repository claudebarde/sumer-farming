/** Global UTC calendar; player registrations apply to one occurrence only. */
export const FESTIVAL_FIRST_OPEN = Date.parse("2026-12-03T18:00:00Z");
export const FESTIVAL_INTERVAL = 14 * 24 * 60 * 60 * 1000;
export const FESTIVAL_REGISTRATION_DURATION = 48 * 60 * 60 * 1000;
export const FESTIVAL_DURATION = 24 * 60 * 60 * 1000;
export const FESTIVAL_OFFERING = { bread: 6, beer: 6, dates: 4 } as const;
export const festivalOccurrence = (now: number) => {
  const index = Math.max(0, Math.floor((now - FESTIVAL_FIRST_OPEN) / FESTIVAL_INTERVAL));
  let opensAt = FESTIVAL_FIRST_OPEN + index * FESTIVAL_INTERVAL;
  if (now >= opensAt + FESTIVAL_REGISTRATION_DURATION + FESTIVAL_DURATION) opensAt += FESTIVAL_INTERVAL;
  return { opensAt, closesAt: opensAt + FESTIVAL_REGISTRATION_DURATION,
    startsAt: opensAt + FESTIVAL_REGISTRATION_DURATION,
    endsAt: opensAt + FESTIVAL_REGISTRATION_DURATION + FESTIVAL_DURATION };
};
export const festivalMusicianActive = (festival: { registered: boolean; startsAt: number; endsAt: number } | null, now: number) =>
  !!festival?.registered && now >= festival.startsAt && now < festival.endsAt;
