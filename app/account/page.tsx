import { Layers3, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProfileForm, SignOutButton } from "@/components/account-forms";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";

export default function AccountPage() {
  return (
    <Suspense fallback={<AccountFallback />}>
      <AccountContent />
    </Suspense>
  );
}

async function AccountContent() {
  await connection();

  if (!getSupabaseConfig()) {
    redirect("/auth/sign-in");
  }

  const supabase = await createClient();
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();
  if (claimsError || !claimsData?.claims) {
    redirect("/auth/sign-in");
  }

  const userId = claimsData.claims.sub;
  if (typeof userId !== "string") {
    redirect("/auth/sign-in");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", userId)
    .maybeSingle();
  const email =
    typeof claimsData.claims.email === "string"
      ? claimsData.claims.email
      : "Signed-in account";

  return (
    <main className="auth-page">
      <section className="auth-panel account-panel" aria-labelledby="account-title">
        <Link className="brand" href="/" aria-label="OneAPI Hub home">
          <span className="brand-mark" aria-hidden="true"><Layers3 size={18} /></span>
          <span className="brand-name">oneapi<span>hub</span></span>
        </Link>
        <p className="eyebrow">ACCOUNT SETTINGS</p>
        <h1 id="account-title">Your account</h1>
        <p className="auth-intro">{email}</p>

        {profileError ? (
          <p className="form-message" role="alert">
            Your profile could not be loaded. Confirm the database migration is
            applied and try again.
          </p>
        ) : profile ? (
          <ProfileForm initialDisplayName={profile.display_name ?? ""} />
        ) : (
          <p className="auth-setup-notice" role="status">
            Your profile record is missing. Apply the profile migration before
            editing account details.
          </p>
        )}

        <div className="account-security">
          <ShieldCheck size={18} />
          <p>
            Provider connections are not available yet. Do not enter provider
            API keys on this page.
          </p>
        </div>
        <SignOutButton />
        <p className="auth-back"><Link href="/">Back to overview</Link></p>
      </section>
    </main>
  );
}

function AccountFallback() {
  return (
    <main className="auth-page" aria-busy="true">
      <section className="auth-panel">
        <p className="eyebrow">ACCOUNT SETTINGS</p>
        <p className="auth-intro">Checking your account…</p>
      </section>
    </main>
  );
}
