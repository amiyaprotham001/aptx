import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, MessageSquareText } from "lucide-react";
import { WorkspaceChat } from "@/components/workspace-chat";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default function WorkspacePage() {
  return (
    <Suspense fallback={<WorkspaceFallback />}>
      <WorkspaceContent />
    </Suspense>
  );
}

async function WorkspaceContent() {
  await connection();

  if (!getSupabaseConfig()) {
    return (
      <main className="auth-page">
        <section className="auth-panel">
          <p className="eyebrow">AI WORKSPACE</p>
          <h1>Workspace unavailable</h1>
          <p className="auth-setup-notice" role="status">
            Configure Supabase authentication and a provider connection before
            sending AI requests.
          </p>
        </section>
      </main>
    );
  }

  const supabase = await createClient();
  const { data: claims, error: claimsError } = await supabase.auth.getClaims();
  if (claimsError || typeof claims?.claims?.sub !== "string") {
    redirect("/auth/sign-in");
  }

  const { data: provider, error } = await supabase
    .from("provider_connections")
    .select("id, enabled")
    .eq("user_id", claims.claims.sub)
    .eq("provider_id", "openai")
    .maybeSingle();

  return (
    <main className="workspace-page">
      <header className="workspace-page-header">
        <Link className="auth-back" href="/">
          <ArrowLeft size={14} /> Overview
        </Link>
        <p className="eyebrow"><MessageSquareText size={14} /> AI WORKSPACE</p>
        <h1>Chat with your connected model</h1>
        <p>
          Requests are sent to OpenAI using your key. This page does not store
          conversation history.
        </p>
      </header>

      {error ? (
        <p className="form-message" role="alert">
          Provider setup could not be checked. Apply the provider migration and
          reload this page.
        </p>
      ) : !provider?.enabled ? (
        <div className="empty-state">
          <h2>Connect an enabled OpenAI provider</h2>
          <p>Model discovery and chat are unavailable until a key is connected.</p>
          <Link className="button button-primary" href="/providers">Manage providers</Link>
        </div>
      ) : (
        <WorkspaceChat />
      )}
    </main>
  );
}

function WorkspaceFallback() {
  return (
    <main className="workspace-page" aria-busy="true">
      <p className="eyebrow">AI WORKSPACE</p>
      <p className="auth-intro">Checking your provider connection…</p>
    </main>
  );
}
