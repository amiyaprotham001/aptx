# API status and current workspace endpoints

## Current status

The public developer API at `/api/v1` is **not implemented**. There are no
OneAPI Hub API keys, projects, scopes, cross-user credentials, or public
OpenAI-compatible gateway routes yet. Do not use the workspace routes as an
external developer API.

The app currently provides two authenticated, same-origin endpoints for the
signed-in user's own OpenAI connection:

### `GET /api/workspace/models`

Returns model IDs returned by `GET https://api.openai.com/v1/models` using the
signed-in user's enabled, encrypted OpenAI key.

```json
{
  "data": [
    { "id": "provider-returned-model-id" }
  ]
}
```

The example model ID above is illustrative, not an availability claim. Actual
results are retrieved from the connected provider. The response includes no
prices, free-tier claims, or quota assertions.

The provider's list contains model IDs returned to that account; the list does
not certify that every ID supports chat completions. A selected model that
does not support the chat endpoint is rejected with a normalized error. See
the upstream [OpenAI Models API](https://developers.openai.com/api/reference/go/resources/models/methods/list)
and [Chat Completions API](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create).

### `POST /api/workspace/chat`

Requires a valid Supabase session cookie and an `Origin` matching `SITE_URL`.
Request body is limited to 64 KiB. Chat request:

```json
{
  "model": "provider-returned-model-id",
  "messages": [{ "role": "user", "content": "Your prompt" }],
  "stream": true,
  "confirmProviderBilling": true
}
```

The actual model ID must be listed by the user's connected OpenAI account.
The billing confirmation field must be `true` for every request. OpenAI may
charge the user directly; this app does not verify model pricing or free-tier
eligibility, and does not fall back to another model. The endpoint supports
`system`, `user`, and `assistant` text messages, up to 20 messages with
16,000 characters per message. Output is capped at 4,096 tokens. The model
list does not establish Chat Completions compatibility; incompatible models
fail with a normalized error and no fallback. It forwards to OpenAI Chat Completions and
returns the provider's JSON response or server-streamed SSE response. The
stream response is checked for an event-stream content type. No conversation
content is persisted.

Per-user OpenAI-backed operations (model discovery and chat) are limited to
five per minute using a database transaction and advisory lock. Provider
requests time out after 90 seconds.
Non-streaming responses are limited to 2 MB. Request metadata includes a
request ID, model ID, status, and elapsed time; prompts and provider
credentials are not written to the event table.

### Errors

Errors use a stable shape:

```json
{
  "error": {
    "code": "rate_limited",
    "message": "The workspace allows up to five AI requests per minute.",
    "request_id": "request-uuid"
  }
}
```

Routes return `400` for invalid payload/model, `401` when signed out, `403`
for origin rejection, `404` when no enabled provider connection exists,
`429` for local/provider rate limits, `502` for upstream failures, and `503`
when required configuration or database limits are unavailable. Upstream
error bodies are not returned.

These are workspace-only cookie-authenticated endpoints, not an API-key
surface. cURL or SDK examples for an external OneAPI Hub API are intentionally
omitted until that API's key, scope, project, and billing controls exist.
