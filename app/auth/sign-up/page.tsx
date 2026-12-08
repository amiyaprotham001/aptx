import { Suspense } from "react";
import Link from "next/link";
import { Layers3 } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";

export default function SignUpPage() {
  return (
    <main className="auth-page">
      <section className="auth-panel" aria-labelledby="auth-title">
        <Link className="brand" href="/" aria-label="OneAPI Hub home">
          <span className="brand-mark" aria-hidden="true"><Layers3 size={18} /></span>
          <span className="brand-name">oneapi<span>hub</span></span>
        </Link>
        <p className="eyebrow">YOUR AI WORKSPACE</p>
        <h1 id="auth-title">Create your account</h1>
        <p className="auth-intro">
          Start with a secure personal workspace. Provider integrations are
          added only after you connect and authorize them.
        </p>
        <Suspense fallback={null}>
          <SupabaseSetupNotice
            message="Supabase is not configured. You can preview this page, but account creation will be unavailable until the environment is set up."
          />
        </Suspense>
        <AuthForm mode="sign-up" />
        <p className="auth-switch">
          Already have an account? <Link href="/auth/sign-in">Sign in</Link>
        </p>
      </section>
    </main>
  );
}
