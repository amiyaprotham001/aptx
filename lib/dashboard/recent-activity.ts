import { z } from "zod";

const recentActivityEventSchema = z.object({
  request_id: z.string().uuid(),
  provider_id: z.literal("openai"),
  model: z.string().max(200).nullable(),
  http_status: z.number().int().min(100).max(599).nullable(),
  duration_ms: z.number().int().nonnegative().nullable(),
  created_at: z.iso.datetime({ offset: true }),
});

const recentActivitySchema = z.array(recentActivityEventSchema);

export type RecentActivityEvent = z.infer<typeof recentActivityEventSchema>;

export function parseRecentActivity(value: unknown) {
  const result = recentActivitySchema.safeParse(value);
  return result.success ? result.data : null;
}

export function describeRequestOutcome(status: number | null) {
  if (status === null) {
    return { label: "No final status recorded", tone: "unknown" as const };
  }
  if (status >= 200 && status < 300) {
    return { label: `Completed · HTTP ${status}`, tone: "success" as const };
  }
  if (status === 429) {
    return { label: "Rate limited · HTTP 429", tone: "warning" as const };
  }
  return { label: `Failed · HTTP ${status}`, tone: "error" as const };
}
