import { z } from "npm:zod@4";

export const ExtractionSchema = z.object({
  observations: z.array(z.object({
    scene: z.string(), quote: z.string(), concern: z.string(), judgment: z.string(),
  })),
});
export const TraitsSchema = z.object({
  traits: z.array(z.object({
    headline: z.string(), description: z.string(), sceneDifference: z.string().optional(),
    evidenceObservationIds: z.array(z.string()),
  })),
});
