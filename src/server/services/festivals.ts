import { reconcileFestivalGrowth } from "./festivalGrowth";
import { and, eq, sql } from "drizzle-orm";
import type { Database, DatabaseTransaction } from "../db/client";
import { festivalRegistrations, farms, neighbourhoodMembers, neighbourhoods, pointAwards, zigguratProjects, zigguratDonations } from "../db/schema";
import { festivalOccurrence, FESTIVAL_OFFERING } from "../../game-data/festivals";
import { POINTS_RULE_VERSION } from "../../game-data/points";
import { projectProgress } from "./ziggurat";
import { advanceFarmLifecycle } from "./farmLifecycle";
import { loadMarketItemStorage, removeFromMarketItemStorage } from "./marketItemStorage";

const status = async (tx: DatabaseTransaction, playerId: string, now: Date) => {
  const occurrence = festivalOccurrence(now.getTime());
  const [member] = await tx.select().from(neighbourhoodMembers).where(eq(neighbourhoodMembers.playerId, playerId));
  const [farm] = await tx.select({ level: farms.level }).from(farms).where(eq(farms.playerId, playerId));
  const [project] = member ? await tx.select().from(zigguratProjects).where(eq(zigguratProjects.neighbourhoodId, member.neighbourhoodId)) : [];
  const [receipt] = await tx.select().from(festivalRegistrations).where(and(eq(festivalRegistrations.playerId, playerId), eq(festivalRegistrations.opensAt, new Date(occurrence.opensAt))));
  const donations = member ? await tx.select({ points: zigguratDonations.points }).from(zigguratDonations).where(and(eq(zigguratDonations.playerId, playerId), eq(zigguratDonations.neighbourhoodId, member.neighbourhoodId))) : [];
  return { ...occurrence, eligible: (farm?.level ?? 0) >= 12 && projectProgress(project, now).state.type === "complete",
    registered: !!receipt, points: receipt?.points ?? (donations.some(d => d.points > 0) ? 136 : 124), serverTime: now.getTime() };
};
export const readFestival = (db: Database, playerId: string, now = new Date()) => db.transaction(tx => status(tx, playerId, now));

/** Atomic full offering; repeat submissions return the original registration without spending again. */
export const registerFestival = (db: Database, playerId: string, opensAt: number, now = new Date()) => db.transaction(async tx => {
  const fail = (message: string) => ({ ok: false as const, message });
  const [member] = await tx.select().from(neighbourhoodMembers).where(eq(neighbourhoodMembers.playerId, playerId));
  if (!member) return fail("Join a neighbourhood first.");
  await tx.select().from(neighbourhoods).where(eq(neighbourhoods.id, member.neighbourhoodId)).for("update");
  const [membership] = await tx.select().from(neighbourhoodMembers).where(eq(neighbourhoodMembers.playerId, playerId)).for("share");
  if (membership?.neighbourhoodId !== member.neighbourhoodId) return fail("Your neighbourhood changed. Please try again.");
  const [loaded] = await tx.select().from(farms).where(eq(farms.playerId, playerId)).for("update");
  if (!loaded) return fail("Farm not found.");
  const state = await status(tx, playerId, now);
  if (state.opensAt !== opensAt) return fail("This festival registration has ended.");
  if (state.registered) return { ok: true as const, data: state };
  if (!state.eligible) return fail("Reach level 12 and complete your neighbourhood ziggurat.");
  if (now.getTime() < state.opensAt || now.getTime() >= state.closesAt) return fail("Registration is not open.");
  const farm = await advanceFarmLifecycle(tx, loaded, now);
  const supplies = [];
  for (const [key, quantity] of Object.entries(FESTIVAL_OFFERING)) {
    const storage = await loadMarketItemStorage(tx, farm.id, key as keyof typeof FESTIVAL_OFFERING, now);
    if (storage.storedQuantity < quantity) return fail("Not enough resources for the full offering.");
    supplies.push({ storage, quantity });
  }
  for (const supply of supplies) await removeFromMarketItemStorage(tx, supply.storage, supply.quantity, now);
  await tx.insert(festivalRegistrations).values({ playerId, neighbourhoodId: member.neighbourhoodId,
    opensAt: new Date(state.opensAt), startsAt: new Date(state.startsAt), endsAt: new Date(state.endsAt), registeredAt: now, points: state.points });
  await reconcileFestivalGrowth(tx, farm, now);
  await tx.insert(pointAwards).values({ playerId, source: `festival:${state.opensAt}`, action: "festivalOffering", points: state.points,
    ruleVersion: POINTS_RULE_VERSION, completedAt: now }).onConflictDoNothing();
  await tx.update(farms).set({ version: sql`${farms.version} + 1`, updatedAt: now }).where(eq(farms.id, farm.id));
  return { ok: true as const, data: { ...state, registered: true } };
});
