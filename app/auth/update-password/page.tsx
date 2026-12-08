import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { Layers3 } from "lucide-react";
import { PasswordUpdateForm } from "@/components/password-reset-forms";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export default function UpdatePasswordPage() {
  return (
    <Suspense fallback={<UpdatePasswordFallback />}>
      <UpdatePasswordContent />
    </Suspense>
  );
}

async function UpdatePasswordContent() {
  await connection();

  if (!getSupabaseConfig()) {
    return (
      <main className="auth-page">
        <section className="auth-panel">
          <h1>Password reset unavailable</h1>
          <p className="auth-intro">Supabase is not configured for this application.</p>
          <p className="auth-back"><Link href="/">Return to OneAPI Hub</Link></p>
        </section>
      </main>
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) {
    redirect("/auth/sign-in");
  }

  return (
    <main className="auth-page">
      <section className="auth-panel" aria-labelledby="auth-title">
        <Link className="brand" href="/" aria-label="OneAPI Hub home">
          <span className="brand-mark" aria-hidden="true"><Layers3 size={18} /></span>
          <span className="brand-name">oneapi<span>hub</span></span>
        </Link>
        <p className="eyebrow">ACCOUNT RECOVERY</p>
        <h1 id="auth-title">Choose a new password</h1>
        <p className="auth-intro">
          Use a password between 8 and 72 characters.
        </p>
        <PasswordUpdateForm />
      </section>
    </main>
  );
}

function UpdatePasswordFallback() {
  return (
    <main className="auth-page" aria-busy="true">
      <section className="auth-panel">
        <p className="eyebrow">ACCOUNT RECOVERY</p>
        <p className="auth-intro">Checking password reset…</p>
      </section>
    </main>
  );
}
