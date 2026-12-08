"use client";

import { useActionState } from "react";
import { LogOut, Save } from "lucide-react";
import {
  signOutAction,
  updateProfileAction,
} from "@/app/auth/actions";
import type { AuthActionState } from "@/lib/auth/action-state";

const initialState: AuthActionState = {};

export function ProfileForm({
  initialDisplayName,
}: {
  initialDisplayName: string;
}) {
  const [state, formAction, pending] = useActionState(
    updateProfileAction,
    initialState,
  );

  return (
    <form action={formAction} className="auth-form">
      <div className="form-field">
        <label htmlFor="displayName">Display name</label>
        <input
          autoComplete="name"
          defaultValue={initialDisplayName}
          id="displayName"
          maxLength={80}
          name="displayName"
          placeholder="Your name"
          type="text"
        />
      </div>
      {state.error && <p className="form-message" role="alert">{state.error}</p>}
      {state.notice && <p className="form-notice" role="status">{state.notice}</p>}
      <button className="button button-primary" disabled={pending} type="submit">
        {pending ? "Saving…" : "Save profile"}
        {!pending && <Save size={15} />}
      </button>
    </form>
  );
}

export function SignOutButton() {
  const [state, formAction, pending] = useActionState(signOutAction, initialState);

  return (
    <form action={formAction} className="sign-out-form">
      {state.error && <p className="form-message" role="alert">{state.error}</p>}
      <button className="button button-secondary" disabled={pending} type="submit">
        {pending ? "Signing out…" : "Sign out"}
        {!pending && <LogOut size={15} />}
      </button>
    </form>
  );
}
