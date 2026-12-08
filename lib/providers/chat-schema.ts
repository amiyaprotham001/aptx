import { z } from "zod";

export const chatRequestSchema = z.object({
  model: z.string().min(1).max(200),
  messages: z
    .array(
      z.object({
        role: z.enum(["system", "user", "assistant"]),
        content: z.string().min(1).max(16_000),
      }),
    )
    .min(1)
    .max(20),
  stream: z.boolean().default(true),
  confirmProviderBilling: z.literal(true),
});
