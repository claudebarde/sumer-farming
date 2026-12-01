import { z } from "zod";
import { WORKER_MOVE_DURATION_PER_TILE } from "./movement";

export const PORTER_COST = 20;
export const PORTER_HIRE_MS = 24 * 60 * 60_000;
export const PORTER_STEP_MS = WORKER_MOVE_DURATION_PER_TILE;
export const PorterItemSchema = z.enum(["flour", "brewersGroats", "bread", "beer", "oil", "yarn"]);
const Position = z.object({ column: z.number(), row: z.number() });
export const PorterSchema = z.object({
  hiredAt: z.number(), expiresAt: z.number(), checkedAt: z.number(), position: Position,
  home: Position.optional(),
  returnTrip: z.object({ path: z.array(Position).min(1), startedAt: z.number(), completesAt: z.number() }).nullable().optional(),
  job: z.object({
    buildingId: z.string(), itemKey: z.union([PorterItemSchema, z.literal("emptyBeerJar")]), quantity: z.int().positive(),
    startedAt: z.number(), pickupAt: z.number(), completesAt: z.number(),
    path: z.array(Position), pickupIndex: z.int().nonnegative(),
    storageId: z.string().optional()
  }).nullable()
});
export type Porter = z.infer<typeof PorterSchema>;
export type PorterItem = z.infer<typeof PorterItemSchema>;
export const porterReserved = (porter: Porter | null | undefined, item: string): number => porter?.job?.itemKey === item ? porter.job.quantity : 0;
export const porterStorageReservation = (porter: Porter | null | undefined, item: string) =>
  ({ quantity: porterReserved(porter, item), storageId: porter?.job?.itemKey === item ? porter.job.storageId : undefined });
