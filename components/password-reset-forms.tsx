"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import {
  requestPasswordResetAction,
  updatePasswordAction,
} from "@/app/auth/actions";
import type { AuthActionState } from "@/lib/auth/action-state";

const initialState: AuthActionState = {};

export function PasswordResetRequestForm() {
  const [state, formAction, pending] = useActionState(
    requestPasswordResetAction,
    initialState,
  );

  return (
    <form action={formAction} className="auth-form">
      <div className="form-field">
        <label htmlFor="email">Email address</label>
        <input
          autoComplete="email"
          id="email"
          maxLength={254}
          name="email"
          placeholder="you@example.com"
          required
          type="email"
        />
      </div>
      {state.error && <p className="form-message" role="alert">{state.error}</p>}
      {state.notice && <p className="form-notice" role="status">{state.notice}</p>}
      <button className="button button-primary" disabled={pending} type="submit">
        {pending ? "Please wait…" : "Send reset link"}
        {!pending && <ArrowRight size={15} />}
      </button>
    </form>
  );
}

export function PasswordUpdateForm() {
  const [state, formAction, pending] = useActionState(
    updatePasswordAction,
    initialState,
  );

  return (
    <form action={formAction} className="auth-form">
      <div className="form-field">
        <label htmlFor="password">New password</label>
        <input
          autoComplete="new-password"
          id="password"
          maxLength={72}
          minLength={8}
          name="password"
          placeholder="At least 8 characters"
          required
          type="password"
        />
      </div>
      {state.error && <p className="form-message" role="alert">{state.error}</p>}
      <button className="button button-primary" disabled={pending} type="submit">
        {pending ? "Please wait…" : "Update password"}
        {!pending && <ArrowRight size={15} />}
      </button>
    </form>
  );
}
