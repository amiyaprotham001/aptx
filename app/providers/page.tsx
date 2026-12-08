import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, ShieldCheck } from "lucide-react";
import { ConnectOpenAIForm, ProviderConnectionControls } from "@/components/provider-forms";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default function ProvidersPage() {
  return (
    <Suspense fallback={<ProvidersFallback />}>
      <ProvidersContent />
    </Suspense>
  );
}

async function ProvidersContent() {
  await connection();

  if (!getSupabaseConfig()) {
    return (
      <main className="auth-page">
        <section className="auth-panel provider-panel">
          <ProviderPageHeader />
          <p className="eyebrow">PROVIDER CONNECTIONS</p>
          <h1>Connect your AI provider</h1>
          <p className="auth-setup-notice" role="status">
            Authentication is not configured. Set up Supabase before storing
            provider credentials.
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

  const { data: providers, error } = await supabase
    .from("provider_connections")
    .select("id, provider_id, display_name, enabled, last_validated_at")
    .eq("user_id", claims.claims.sub)
    .order("created_at", { ascending: false });

  return (
    <main className="auth-page">
      <section className="auth-panel provider-panel">
        <ProviderPageHeader />
        <p className="eyebrow">PROVIDER CONNECTIONS</p>
        <h1>Bring your own provider key</h1>
        <p className="auth-intro">
          Connect an OpenAI API key to discover models available to your
          account and send requests directly through the server.
        </p>

        {error ? (
          <p className="form-message" role="alert">
            Provider connections could not be loaded. Apply the provider
            migration and try again.
          </p>
        ) : providers?.length ? (
          <div className="provider-list">
            {providers.map((provider) => (
              <article className="provider-card" key={provider.id}>
                <div className="provider-card-heading">
                  <span className="provider-card-icon"><KeyRound size={18} /></span>
                  <div>
                    <h2>{provider.display_name}</h2>
                    <p>
                      {provider.enabled ? "Enabled" : "Disabled"} · OpenAI
                      {provider.last_validated_at
                        ? ` · Last validated ${new Date(provider.last_validated_at).toLocaleDateString()}`
                        : ""}
                    </p>
                  </div>
                  <span className={`provider-status ${provider.enabled ? "is-enabled" : ""}`}>
                    {provider.enabled ? "ACTIVE" : "DISABLED"}
                  </span>
                </div>
                <p className="provider-key-note">
                  The API key is stored encrypted and is never displayed.
                  Replace it by validating and connecting a new key.
                </p>
                <ProviderConnectionControls
                  connectionId={provider.id}
                  displayName={provider.display_name}
                  enabled={provider.enabled}
                />
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state provider-empty-state">
            <h2>No provider connected</h2>
            <p>
              Connections are private to your account. No provider key is
              shared with another user or used for platform billing.
            </p>
          </div>
        )}

        <div className="provider-connect-section">
          <h2>OpenAI</h2>
          <p>
            The connection is verified by requesting the model list from
            OpenAI. Model pricing and free-tier eligibility are not inferred.
          </p>
          <ConnectOpenAIForm />
        </div>

        <div className="provider-security-note provider-data-note">
          <ShieldCheck size={16} />
          Your provider charges, if any, are billed by the provider under
          its terms. OneAPI Hub does not process those payments.
        </div>
      </section>
    </main>
  );
}

function ProviderPageHeader() {
  return (
    <Link className="auth-back provider-back-link" href="/">
      <ArrowLeft size={14} /> Back to overview
    </Link>
  );
}

function ProvidersFallback() {
  return (
    <main className="auth-page" aria-busy="true">
      <section className="auth-panel">
        <p className="eyebrow">PROVIDER CONNECTIONS</p>
        <p className="auth-intro">Checking your provider setup…</p>
      </section>
    </main>
  );
}
