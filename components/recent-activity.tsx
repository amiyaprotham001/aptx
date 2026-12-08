import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  describeRequestOutcome,
  parseRecentActivity,
} from "@/lib/dashboard/recent-activity";
import { getSupabaseConfig } from "@/lib/supabase/config";

export async function RecentActivity() {
  if (!getSupabaseConfig()) {
    return (
      <ActivitySection>
        <p className="activity-message">
          Connect Supabase to view account-specific provider activity.
        </p>
      </ActivitySection>
    );
  }

  const supabase = await createClient();
  const { data: claims, error: claimsError } = await supabase.auth.getClaims();
  if (claimsError && claimsError.name !== "AuthSessionMissingError") {
    return (
      <ActivitySection>
        <p className="activity-message" role="alert">
          Account activity could not be checked. Try again later.
        </p>
      </ActivitySection>
    );
  }

  const userId = claims?.claims?.sub;
  if (typeof userId !== "string") {
    return (
      <ActivitySection>
        <p className="activity-message">
          <Link href="/auth/sign-in">Sign in</Link> to view your provider
          activity.
        </p>
      </ActivitySection>
    );
  }

  // The event table grants read access only to safe metadata; RLS scopes rows to this caller.
  const { data, error } = await supabase
    .from("ai_request_events")
    .select("request_id, provider_id, model, http_status, duration_ms, created_at")
    .order("created_at", { ascending: false })
    .limit(5);

  if (error) {
    return (
      <ActivitySection>
        <p className="activity-message" role="alert">
          Provider activity is unavailable. Check that the latest database
          migration has been applied.
        </p>
      </ActivitySection>
    );
  }

  const events = parseRecentActivity(data);
  if (!events) {
    console.error("Recent provider activity returned unexpected metadata.");
    return (
      <ActivitySection>
        <p className="activity-message" role="alert">
          Provider activity returned an unsupported response.
        </p>
      </ActivitySection>
    );
  }

  return (
    <ActivitySection>
      {events.length === 0 ? (
        <p className="activity-message">
          No provider requests yet.{" "}
          <Link href="/providers">Connect a provider</Link> and{" "}
          <Link href="/workspace">start a chat</Link> to see request metadata
          here.
        </p>
      ) : (
        <ol className="activity-list">
          {events.map((event) => {
            const outcome = describeRequestOutcome(event.http_status);
            return (
              <li className="activity-item" key={event.request_id}>
                <div className="activity-item-main">
                  <div>
                    <p className="activity-model">
                      OpenAI · {event.model ?? "Model not recorded"}
                    </p>
                    <p className="activity-details">
                      Request {event.request_id} ·{" "}
                      {formatTimestamp(event.created_at)} ·{" "}
                      {event.duration_ms === null
                        ? "Latency not recorded"
                        : `${event.duration_ms} ms`}
                    </p>
                  </div>
                  <span className={`activity-status is-${outcome.tone}`}>
                    {outcome.label}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </ActivitySection>
  );
}

function ActivitySection({ children }: { children: React.ReactNode }) {
  return (
    <section className="activity-section" aria-labelledby="activity-heading">
      <div className="section-heading">
        <div>
          <p className="eyebrow">RECENT ACTIVITY</p>
          <h2 id="activity-heading">Provider requests</h2>
        </div>
        <span className="future-note">Request metadata only</span>
      </div>
      <div className="activity-panel">{children}</div>
    </section>
  );
}

function formatTimestamp(value: string) {
  return `${new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value))} UTC`;
}
