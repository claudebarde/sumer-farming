import { z } from "zod";
export const FestivalStatusSchema = z.object({
  opensAt: z.number(), closesAt: z.number(), startsAt: z.number(), endsAt: z.number(),
  eligible: z.boolean(), registered: z.boolean(), points: z.number(), serverTime: z.number()
});
export type FestivalStatus = z.infer<typeof FestivalStatusSchema>;
export const RegisterFestivalSchema = z.object({ opensAt: z.number().int() }).strict();
