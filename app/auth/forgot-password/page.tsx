import { Suspense } from "react";
import Link from "next/link";
import { Layers3 } from "lucide-react";
import { PasswordResetRequestForm } from "@/components/password-reset-forms";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";

export default function ForgotPasswordPage() {
  return (
    <main className="auth-page">
      <section className="auth-panel" aria-labelledby="auth-title">
        <Link className="brand" href="/" aria-label="OneAPI Hub home">
          <span className="brand-mark" aria-hidden="true"><Layers3 size={18} /></span>
          <span className="brand-name">oneapi<span>hub</span></span>
        </Link>
        <p className="eyebrow">ACCOUNT RECOVERY</p>
        <h1 id="auth-title">Reset your password</h1>
        <p className="auth-intro">
          Enter your account email and we’ll send a reset link if an account
          exists for that address.
        </p>
        <Suspense fallback={null}>
          <SupabaseSetupNotice
            message="Supabase is not configured. Password recovery is unavailable until the environment is set up."
          />
        </Suspense>
        <PasswordResetRequestForm />
        <p className="auth-switch">
          Remembered it? <Link href="/auth/sign-in">Back to sign in</Link>
        </p>
      </section>
    </main>
  );
}
