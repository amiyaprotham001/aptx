import { describe, expect, it } from "vitest";
import {
  describeRequestOutcome,
  parseRecentActivity,
} from "../lib/dashboard/recent-activity";

describe("recent provider activity", () => {
  it("accepts only safe, supported request metadata", () => {
    const events = parseRecentActivity([
      {
        request_id: "8a5e3a8b-8627-4e56-9ddd-99a92b9bd4cb",
        provider_id: "openai",
        model: "provider-model",
        http_status: 200,
        duration_ms: 321,
        created_at: "2026-12-08T18:00:00+00:00",
        prompt: "must not be displayed",
      },
    ]);

    expect(events).toHaveLength(1);
    expect(events?.[0]).not.toHaveProperty("prompt");
  });

  it("distinguishes completed, limited, failed, and unfinished requests", () => {
    expect(describeRequestOutcome(200)).toEqual({
      label: "Completed · HTTP 200",
      tone: "success",
    });
    expect(describeRequestOutcome(429)).toEqual({
      label: "Rate limited · HTTP 429",
      tone: "warning",
    });
    expect(describeRequestOutcome(502)).toEqual({
      label: "Failed · HTTP 502",
      tone: "error",
    });
    expect(describeRequestOutcome(null)).toEqual({
      label: "No final status recorded",
      tone: "unknown",
    });
  });
});
