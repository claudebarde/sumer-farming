import { eq, sql } from "drizzle-orm";
import { CRAFTED_FURNITURE, type CraftedFurnitureKey } from "../../game-data/homeFurniture";
import type { Database } from "../db/client";
import { farms } from "../db/schema";
import { advanceFarmLifecycle } from "./farmLifecycle";
import { readFarmSnapshot } from "./farmSnapshot";
import { loadMarketItemStorage, removeFromMarketItemStorage } from "./marketItemStorage";

/** Permanent one-copy entitlement is also the retry guard. Charges and ownership commit together. */
export const craftFurniture = (db: Database, playerId: string, key: CraftedFurnitureKey) => db.transaction(async tx => {
  const [loaded] = await tx.select().from(farms).where(eq(farms.playerId, playerId)).for("update");
  if (!loaded) return { ok: false as const, message: "Farm not found." };
  const cost = CRAFTED_FURNITURE[key];
  const now = new Date();
  const farm = await advanceFarmLifecycle(tx, loaded, now);
  const snapshot = await readFarmSnapshot(tx, farm, false);
  if (farm.homeAppearance.craftedFurniture?.includes(key)) return { ok: true as const, snapshot };
  if (!snapshot.buildings.some(b => b.type === "spinningWorkshop" && Date.parse(b.completesAt) <= now.getTime()))
    return { ok: false as const, message: "Build a spinning workshop first." };
  const yarn = await loadMarketItemStorage(tx, farm.id, "yarn", now);
  const wool = await loadMarketItemStorage(tx, farm.id, "wool", now);
  if (yarn.storedQuantity < cost.yarn || wool.storedQuantity < cost.wool)
    return { ok: false as const, message: `Need ${cost.yarn} yarn${cost.wool ? ` and ${cost.wool} wool` : ""}.` };
  await removeFromMarketItemStorage(tx, yarn, cost.yarn, now);
  if (cost.wool) await removeFromMarketItemStorage(tx, wool, cost.wool, now);
  const [updated] = await tx.update(farms).set({
    homeAppearance: { ...farm.homeAppearance, craftedFurniture: [...(farm.homeAppearance.craftedFurniture ?? []), key] },
    version: sql`${farms.version}+1`, updatedAt: now,
  }).where(eq(farms.id, farm.id)).returning();
  return { ok: true as const, snapshot: await readFarmSnapshot(tx, updated!, false) };
});

export const craftCushion = (db: Database, playerId: string) => craftFurniture(db, playerId, "wool-cushion");
