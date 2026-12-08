"use client";

import { useActionState } from "react";
import { ArrowRight } from "lucide-react";
import { signInAction, signUpAction } from "@/app/auth/actions";
import type { AuthActionState } from "@/lib/auth/action-state";

const initialState: AuthActionState = {};

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const action = mode === "sign-in" ? signInAction : signUpAction;
  const [state, formAction, pending] = useActionState(action, initialState);
  const isSignUp = mode === "sign-up";

  return (
    <form action={formAction} className="auth-form">
      {isSignUp && (
        <div className="form-field">
          <label htmlFor="displayName">Name <span>(optional)</span></label>
          <input
            autoComplete="name"
            id="displayName"
            maxLength={80}
            name="displayName"
            placeholder="How should we address you?"
            type="text"
          />
        </div>
      )}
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
      <div className="form-field">
        <label htmlFor="password">Password</label>
        <input
          autoComplete={isSignUp ? "new-password" : "current-password"}
          id="password"
          maxLength={72}
          minLength={isSignUp ? 8 : undefined}
          name="password"
          placeholder={isSignUp ? "At least 8 characters" : "Your password"}
          required
          type="password"
        />
      </div>
      {state.error && <p className="form-message" role="alert">{state.error}</p>}
      {state.notice && <p className="form-notice" role="status">{state.notice}</p>}
      <button className="button button-primary" disabled={pending} type="submit">
        {pending ? "Please wait…" : isSignUp ? "Create account" : "Sign in"}
        {!pending && <ArrowRight size={15} />}
      </button>
    </form>
  );
}
