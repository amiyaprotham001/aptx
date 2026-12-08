import { z } from "zod";

export const emailSchema = z.object({
  email: z.string().trim().email().max(254),
});

export const signInSchema = emailSchema.extend({
  password: z.string().min(1).max(72),
});

export const signUpSchema = emailSchema.extend({
  password: z.string().min(8).max(72),
  displayName: z.string().trim().max(80).optional(),
});

export const newPasswordSchema = z.object({
  password: z.string().min(8).max(72),
});
