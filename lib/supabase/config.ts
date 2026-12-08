import { z } from "zod";

const serverSupabaseConfigSchema = z.object({
  url: z.string().url(),
  publishableKey: z.string().min(1),
});

export function getSupabaseConfig() {
  const result = serverSupabaseConfigSchema.safeParse({
    url: process.env.SUPABASE_URL,
    publishableKey: process.env.SUPABASE_PUBLISHABLE_KEY,
  });

  return result.success ? result.data : null;
}

export function getSupabaseConfigurationStatus() {
  return getSupabaseConfig() ? "ready" : "not-configured";
}
