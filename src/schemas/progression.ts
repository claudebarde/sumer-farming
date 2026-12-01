import { MAX_PLAYABLE_LEVEL } from "../game-data/progression";
import { ProductionSpecialtySchema } from "./productionSpecialty";
import { z } from "zod";
import { FarmBuildingTypeSchema } from "../game-data/buildings";
export const ProgressionStatsSchema = z.object({
  attendance: z.object({ lastDay: z.int().nonnegative().optional(), streak: z.int().min(0).max(5), unlocked: z.boolean(), activeUntil: z.number().finite().optional() }).optional(),
  achievementTreasures: z.array(z.enum(["golden-drinking-cup", "patterned-reed-chest", "fine-household-pottery-set", "painted-large-jar"])).readonly().optional(),
  beerRequestsFulfilled: z.int().nonnegative().optional(),
  productionSpecialty: ProductionSpecialtySchema.optional(),
  level12StartedAt: z.string().datetime().optional(),
  level12Work: z.object({ wool: z.int().nonnegative(), yarn: z.int().nonnegative(), harvests: z.int().nonnegative() }).optional(),
  level11StartedAt: z.string().datetime().optional(),
  level11Work: z.object({ meals: z.int().nonnegative(), harvests: z.int().nonnegative() }).optional(),
  level10Work: z.object({ sesameHarvests: z.int().nonnegative(), oilProduced: z.int().nonnegative() }).optional(),
  datesStored: z.int().nonnegative().optional(),
  level9Baseline: z.object({ produced: z.int().nonnegative(), datesStored: z.int().nonnegative() }).optional(),
  buildingReadyAnnounced: z.array(FarmBuildingTypeSchema).readonly().optional(),
  builtFirstCanal: z.boolean().optional(),
  plantedFirstBarley: z.boolean().optional(),
  level3Baseline: z.object({ harvests: z.int().nonnegative() }).optional(),
  level5Baseline: z.object({ harvests: z.int().nonnegative() }).optional(),
  level8Baseline: z.object({ harvestedBarley: z.int().nonnegative(), produced: z.int().nonnegative().optional() }).optional(),
  level6Baseline: z.object({ produced: z.int().nonnegative(), sold: z.int().nonnegative() }).optional(),
  breadProduced: z.int().nonnegative().default(0),
  processedBarley: z.int().nonnegative().default(0),
  harvestedBarley: z.int().nonnegative(), harvests: z.int().nonnegative(),
  beerProduced: z.int().nonnegative(), fishFed: z.int().nonnegative()
});
export const ProgressionSchema = z.object({
  breadSold: z.int().nonnegative().default(0),
  level: z.int().min(1).max(MAX_PLAYABLE_LEVEL), stats: ProgressionStatsSchema,
  barleySold: z.int().nonnegative(), beerSold: z.int().nonnegative(), requestsDelivered: z.int().nonnegative()
});
