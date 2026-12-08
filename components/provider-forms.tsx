"use client";

import { useActionState, useEffect, useRef } from "react";
import { KeyRound, RefreshCw, ShieldCheck, Trash2 } from "lucide-react";
import {
  renameProviderConnectionAction,
  revokeProviderConnectionAction,
  saveOpenAIConnectionAction,
  setProviderConnectionEnabledAction,
  type ProviderActionState,
} from "@/lib/providers/actions";

const initialState: ProviderActionState = {};

export function ConnectOpenAIForm() {
  const [state, formAction, pending] = useActionState(
    saveOpenAIConnectionAction,
    initialState,
  );
  const keyInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!pending && state.notice && keyInput.current) {
      keyInput.current.value = "";
    }
  }, [pending, state.notice]);

  return (
    <form action={formAction} className="provider-form">
      <div className="form-field">
        <label htmlFor="openai-api-key">OpenAI API key</label>
        <input
          autoComplete="off"
          id="openai-api-key"
          maxLength={512}
          name="apiKey"
          placeholder="Paste your key; it is sent only to this server"
          ref={keyInput}
          required
          type="password"
        />
      </div>
      <p className="provider-security-note">
        <ShieldCheck size={16} />
        The key is validated with OpenAI and stored encrypted on this server.
        It is never sent back to your browser after saving.
      </p>
      {state.error && <p className="form-message" role="alert">{state.error}</p>}
      {state.notice && <p className="form-notice" role="status">{state.notice}</p>}
      <button className="button button-primary" disabled={pending} type="submit">
        {pending ? "Validating and saving…" : "Validate and connect"}
        {!pending && <KeyRound size={15} />}
      </button>
    </form>
  );
}

export function ProviderConnectionControls({
  connectionId,
  displayName,
  enabled,
}: {
  connectionId: string;
  displayName: string;
  enabled: boolean;
}) {
  const [renameState, renameAction, renamePending] = useActionState(
    renameProviderConnectionAction,
    initialState,
  );
  const [enabledState, enabledAction, enabledPending] = useActionState(
    setProviderConnectionEnabledAction,
    initialState,
  );
  const [revokeState, revokeAction, revokePending] = useActionState(
    revokeProviderConnectionAction,
    initialState,
  );

  return (
    <div className="provider-controls">
      <form action={renameAction} className="provider-rename-form">
        <input name="connectionId" type="hidden" value={connectionId} />
        <label className="visually-hidden" htmlFor={`provider-name-${connectionId}`}>
          Connection name
        </label>
        <input
          defaultValue={displayName}
          id={`provider-name-${connectionId}`}
          maxLength={80}
          name="displayName"
          required
        />
        <button className="button button-secondary button-small" disabled={renamePending} type="submit">
          {renamePending ? "Saving…" : "Rename"}
        </button>
        {renameState.error && <p className="form-message" role="alert">{renameState.error}</p>}
        {renameState.notice && <p className="form-notice" role="status">{renameState.notice}</p>}
      </form>

      <form action={enabledAction}>
        <input name="connectionId" type="hidden" value={connectionId} />
        <input name="enabled" type="hidden" value={String(!enabled)} />
        <button
          className="button button-secondary button-small"
          disabled={enabledPending}
          type="submit"
        >
          <RefreshCw size={14} />
          {enabled ? "Disable" : "Enable"}
        </button>
        {enabledState.error && <p className="form-message" role="alert">{enabledState.error}</p>}
        {enabledState.notice && <p className="form-notice" role="status">{enabledState.notice}</p>}
      </form>

      <form
        action={revokeAction}
        onSubmit={(event) => {
          if (!window.confirm("Revoke this provider connection? Its encrypted key will be deleted.")) {
            event.preventDefault();
          }
        }}
      >
        <input name="connectionId" type="hidden" value={connectionId} />
        <button
          className="button button-danger button-small"
          disabled={revokePending}
          type="submit"
        >
          <Trash2 size={14} />
          {revokePending ? "Revoking…" : "Revoke"}
        </button>
        {revokeState.error && <p className="form-message" role="alert">{revokeState.error}</p>}
        {revokeState.notice && <p className="form-notice" role="status">{revokeState.notice}</p>}
      </form>
    </div>
  );
}
