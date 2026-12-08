"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowUp, LoaderCircle, RotateCcw } from "lucide-react";
import { appendOpenAIChatChunk } from "@/lib/providers/chat-stream";
import type { ProviderModel } from "@/lib/providers/openai";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type ModelsResult =
  | { data: ProviderModel[] }
  | { error: { message: string } };

export function WorkspaceChat() {
  const [models, setModels] = useState<ProviderModel[]>([]);
  const [selectedModel, setSelectedModel] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [prompt, setPrompt] = useState("");
  const [confirmedBilling, setConfirmedBilling] = useState(false);
  const [error, setError] = useState("");
  const [loadingModels, setLoadingModels] = useState(true);
  const [sending, setSending] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const activeRequestId = useRef(0);

  useEffect(() => {
    const abortController = new AbortController();
    fetch("/api/workspace/models", {
      signal: abortController.signal,
      cache: "no-store",
    })
      .then(async (response) => {
        const result = (await response.json()) as ModelsResult;
        if (!response.ok || !("data" in result)) {
          throw new Error(
            "error" in result ? result.error.message : "Models could not be loaded.",
          );
        }
        setModels(result.data);
        setSelectedModel(result.data[0]?.id ?? "");
      })
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === "AbortError") {
          return;
        }
        setError(
          cause instanceof Error ? cause.message : "Models could not be loaded.",
        );
      })
      .finally(() => setLoadingModels(false));

    return () => abortController.abort();
  }, []);

  async function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = prompt.trim();
    if (!content || sending) {
      return;
    }
    if (!confirmedBilling) {
      setError("Confirm that your provider may charge for model usage.");
      return;
    }
    if (!selectedModel) {
      setError("Select an available model before sending.");
      return;
    }

    const conversation = [...messages, { role: "user" as const, content }];
    if (conversation.length > 20) {
      setError("This page supports up to 20 messages per conversation. Clear it to start again.");
      return;
    }
    setMessages([...conversation, { role: "assistant", content: "" }]);
    setPrompt("");
    setError("");
    const confirmedThisRequest = confirmedBilling;
    setConfirmedBilling(false);
    setSending(true);

    const controller = new AbortController();
    abortRef.current = controller;
    const requestId = activeRequestId.current + 1;
    activeRequestId.current = requestId;
    let partialAnswer = "";

    try {
      const response = await fetch("/api/workspace/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: selectedModel,
          messages: conversation,
          stream: true,
          confirmProviderBilling: confirmedThisRequest,
        }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        const body: unknown = await response.json().catch(() => null);
        const message =
          typeof body === "object" &&
          body !== null &&
          "error" in body &&
          typeof body.error === "object" &&
          body.error !== null &&
          "message" in body.error &&
          typeof body.error.message === "string"
            ? body.error.message
            : "The provider request failed.";
        throw new Error(message);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }
        buffer = appendOpenAIChatChunk(
          buffer,
          decoder.decode(value, { stream: true }),
          (token) => {
            partialAnswer += token;
            if (activeRequestId.current !== requestId) {
              return;
            }
            setMessages([
              ...conversation,
              { role: "assistant", content: partialAnswer },
            ]);
          },
        );
      }
      buffer = appendOpenAIChatChunk(
        buffer,
        decoder.decode(),
        (token) => {
          partialAnswer += token;
          if (activeRequestId.current !== requestId) {
            return;
          }
          setMessages([
            ...conversation,
            { role: "assistant", content: partialAnswer },
          ]);
        },
      );
      if (!partialAnswer) {
        throw new Error("The provider returned no message content.");
      }
    } catch (cause) {
      if (activeRequestId.current !== requestId) {
        return;
      }
      if (cause instanceof DOMException && cause.name === "AbortError") {
        setMessages(
          partialAnswer
            ? [...conversation, { role: "assistant", content: partialAnswer }]
            : conversation,
        );
        if (partialAnswer) {
          setError("Generation stopped. The partial response is shown.");
        }
        return;
      }
      setMessages(
        partialAnswer
          ? [...conversation, { role: "assistant", content: partialAnswer }]
          : conversation,
      );
      setError(
        cause instanceof Error ? cause.message : "The provider request failed.",
      );
    } finally {
      if (activeRequestId.current === requestId) {
        abortRef.current = null;
        setSending(false);
      }
    }
  }

  function clearConversation() {
    activeRequestId.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    setMessages([]);
    setError("");
    setSending(false);
  }

  return (
    <section className="workspace-chat" aria-label="AI chat workspace">
      <div className="workspace-toolbar">
        <label htmlFor="chat-model">OpenAI model</label>
        <select
          disabled={loadingModels || models.length === 0 || sending}
          id="chat-model"
          onChange={(event) => setSelectedModel(event.target.value)}
          value={selectedModel}
        >
          {models.map((model) => (
            <option key={model.id} value={model.id}>{model.id}</option>
          ))}
        </select>
        <button
          className="button button-secondary button-small"
          disabled={messages.length === 0 && !error}
          onClick={clearConversation}
          type="button"
        >
          <RotateCcw size={14} />
          Clear
        </button>
      </div>

      {loadingModels && <p className="empty-state">Loading models from OpenAI…</p>}
      {!loadingModels && models.length === 0 && !error && (
        <p className="empty-state">No models were returned by the connected provider account.</p>
      )}
      {!loadingModels && messages.length === 0 && models.length > 0 && (
        <div className="empty-state">
          <h2>Start a conversation</h2>
          <p>Responses come directly from OpenAI using your connected key.</p>
        </div>
      )}

      <div className="chat-messages" aria-live="polite">
        {messages.map((message, index) => (
          <article className={`chat-message chat-message-${message.role}`} key={`${index}-${message.role}`}>
            <strong>{message.role === "user" ? "You" : selectedModel}</strong>
            <p>{message.content || (sending && message.role === "assistant" ? "Thinking…" : "")}</p>
          </article>
        ))}
      </div>

      <form className="chat-composer" onSubmit={submitMessage}>
        <label className="billing-confirmation">
          <input
            checked={confirmedBilling}
            onChange={(event) => setConfirmedBilling(event.target.checked)}
            type="checkbox"
          />
          <span>
            I understand my provider may charge me. Pricing and free-tier
            eligibility are not verified here.
          </span>
        </label>
        <textarea
          aria-label="Message"
          maxLength={8_000}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="Ask your connected model…"
          required
          rows={3}
          value={prompt}
        />
        <div className="chat-composer-footer">
          <span>Responses are capped at 4,096 output tokens; history stays only in this page.</span>
          <button
            className="button button-primary"
            disabled={sending || loadingModels || models.length === 0 || !prompt.trim()}
            type="submit"
          >
            {sending ? <LoaderCircle className="spin" size={16} /> : <ArrowUp size={16} />}
            {sending ? "Generating…" : "Send"}
          </button>
        </div>
        {sending && (
          <button
            className="button button-secondary button-small"
            onClick={() => abortRef.current?.abort()}
            type="button"
          >
            Stop response
          </button>
        )}
        {error && <p className="form-message" role="alert">{error}</p>}
      </form>
    </section>
  );
}
