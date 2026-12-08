import { ArrowLeft, MailCheck } from "lucide-react";
import Link from "next/link";

export default function CheckEmailPage() {
  return (
    <main className="auth-page">
      <section className="auth-panel confirmation-panel">
        <span className="confirmation-icon"><MailCheck size={23} /></span>
        <p className="eyebrow" style={{ justifyContent: "center" }}>ONE LAST STEP</p>
        <h1>Check your inbox</h1>
        <p className="auth-intro">
          If email confirmation is enabled for your Supabase project, follow
          the link sent to your address to finish creating your account.
        </p>
        <p className="auth-back">
          <Link href="/auth/sign-in"><ArrowLeft size={13} /> Back to sign in</Link>
        </p>
      </section>
    </main>
  );
}
