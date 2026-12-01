import { LivestockSchema } from "./livestock";
import { CookingSchema, MealBenefitSchema } from "./kitchen";
import { MaterialGatheringSchema } from "./materialGathering";
import { MillingJobSchema } from "./milling";
import { z } from "zod";
import { CropWorkSchema } from "./cropWork";
import { ProductionJourneySchema } from "./productionJourney";
import { BatchPlantingSchema } from "./batchPlanting";
import { PorterSchema } from "./porter";
import { BuildingUpgradesSchema } from "./buildingUpgrades";

export const SPINNING_RECIPE = { wool: 2, output: 1, durationMs: 2 * 60_000 } as const;
export const BREAD_RECIPE = { flour: 2, output: 2, durationMs: 5 * 60_000 } as const;
export const ProductionStackSchema = z.object({ itemKey: z.enum(["beer", "bread", "oil", "yarn"]), quantity: z.int().positive() });
export const ProductionStateSchema = z.object({
  livestock: LivestockSchema.optional(),
  cooking: CookingSchema.nullable().optional(),
  mealBenefit: MealBenefitSchema.nullable().optional(),
  donkeyMilling: MillingJobSchema.nullable().optional(),
  brewing: z.record(z.string(), z.object({ preparation: ProductionJourneySchema, arrivedAt: z.iso.datetime(), startedAt: z.iso.datetime(), completesAt: z.iso.datetime() })).optional(),
  cropWork: CropWorkSchema.nullable().optional(),
  cropWorkQueue: z.array(CropWorkSchema).max(7).optional(),
  palmCycles: z.record(z.string(), z.object({ startedAt: z.number(), originalReadyAt: z.number(), tendedAt: z.number().optional() })).optional(),
  cropYields: z.record(z.string(), z.int().nonnegative()).optional(),
  lastDatesAt: z.iso.datetime().nullable().optional(),
  lastHarvestDelivery: z.object({ batchId: z.uuid(), target: z.object({ column: z.int(), row: z.int() }),
    completedAt: z.iso.datetime(), stored: z.int().nonnegative(), remaining: z.int().nonnegative() }).optional(),
  buildingUpgrades: BuildingUpgradesSchema.optional(),
  porter: PorterSchema.nullable().optional(),
  materialDelivery: z.boolean().optional(),
  materialGathering: MaterialGatheringSchema.nullable().optional(),
  // Compatibility for single-unit jobs accepted before batch gathering.
  materialReservation: z.enum(["reed", "clay"]).nullable().optional(),
  shrineBlessing: z.object({ buildingId: z.uuid(), item: z.enum(["bread", "beer"]).optional(), startedAt: z.iso.datetime(), expiresAt: z.iso.datetime() }).nullable().optional(),
  planting: BatchPlantingSchema.nullable().optional(),
  pending: z.record(z.string(), ProductionStackSchema),
  delivery: ProductionStackSchema.extend({ buildingId: z.uuid() }).nullable(),
  spinning: z.record(z.string(), z.object({ preparation: ProductionJourneySchema, startedAt: z.iso.datetime(), completesAt: z.iso.datetime(), output: z.int().positive() })).optional(),
  baking: z.record(z.string(), z.object({ preparation: ProductionJourneySchema.optional(), startedAt: z.iso.datetime(), completesAt: z.iso.datetime(), output: z.int().positive() }))
});
export type ProductionState = z.infer<typeof ProductionStateSchema>;
export const emptyProductionState = (): ProductionState => ({ pending: {}, delivery: null, baking: {} });
