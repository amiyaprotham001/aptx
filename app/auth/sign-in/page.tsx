import { Suspense } from "react";
import Link from "next/link";
import { Layers3 } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";

export default function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <main className="auth-page">
      <section className="auth-panel" aria-labelledby="auth-title">
        <Link className="brand" href="/" aria-label="OneAPI Hub home">
          <span className="brand-mark" aria-hidden="true"><Layers3 size={18} /></span>
          <span className="brand-name">oneapi<span>hub</span></span>
        </Link>
        <p className="eyebrow">WELCOME BACK</p>
        <h1 id="auth-title">Sign in to your workspace</h1>
        <p className="auth-intro">
          Access your OneAPI Hub workspace and continue where you left off.
        </p>
        <Suspense fallback={null}>
          <SupabaseSetupNotice
            message="Supabase is not configured. You can preview this page, but sign-in will be unavailable until the environment is set up."
          />
        </Suspense>
        <Suspense fallback={null}>
          <ConfirmationError searchParams={searchParams} />
        </Suspense>
        <AuthForm mode="sign-in" />
        <p className="auth-switch auth-forgot-password">
          <Link href="/auth/forgot-password">Forgot your password?</Link>
        </p>
        <p className="auth-switch">
          New to OneAPI Hub? <Link href="/auth/sign-up">Create an account</Link>
        </p>
      </section>
    </main>
  );
}

async function ConfirmationError({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return error === "confirmation" ? (
    <p className="form-message" role="alert">
      That confirmation link is invalid or has expired. Request a new sign-up or
      password reset link and try again.
    </p>
  ) : null;
}
