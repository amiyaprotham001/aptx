import { randomUUID } from "node:crypto";
import { chatRequestSchema } from "@/lib/providers/chat-schema";
import {
  getOpenAIConnectionSecret,
  getProviderConnectionError,
} from "@/lib/providers/connection";
import { isSameOriginRequest, readBoundedJson } from "@/lib/providers/requests";
import { listOpenAIModels } from "@/lib/providers/openai";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { getSiteOrigin } from "@/lib/site-url";

const providerEndpoint = "https://api.openai.com/v1/chat/completions";
const requestTimeoutMs = 90_000;
const maxProviderResponseBytes = 2_000_000;
const maxCompletionTokens = 4_096;

async function readBoundedResponse(response: Response) {
  const contentLength = Number(response.headers.get("content-length"));
  if (
    Number.isFinite(contentLength) &&
    contentLength > maxProviderResponseBytes
  ) {
    return null;
  }
  if (!response.body) {
    return null;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      return new TextDecoder().decode(Buffer.concat(chunks, totalBytes));
    }

    totalBytes += value.byteLength;
    if (totalBytes > maxProviderResponseBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
}

function apiError(
  status: number,
  code: string,
  message: string,
  requestId?: string,
) {
  return Response.json(
    { error: { code, message, request_id: requestId } },
    {
      status,
      headers: requestId ? { "X-Request-Id": requestId } : undefined,
    },
  );
}

export async function POST(request: Request) {
  if (!getSiteOrigin()) {
    return apiError(
      503,
      "not_configured",
      "Set SITE_URL to this application's HTTP or HTTPS origin.",
    );
  }
  if (!isSameOriginRequest(request)) {
    return apiError(403, "origin_rejected", "Request origin is not allowed.");
  }

  if (!getSupabaseConfig()) {
    return apiError(503, "not_configured", "Supabase is not configured.");
  }

  const payload = await readBoundedJson(request);
  const parsed = chatRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return apiError(
      400,
      "invalid_request",
      "Provide a supported model, 1–20 messages, and explicit provider-billing confirmation.",
    );
  }

  const connection = await getOpenAIConnectionSecret();
  if (connection.error) {
    const details = getProviderConnectionError(connection.error);
    return apiError(
      details.status,
      connection.error,
      details.message,
    );
  }

  const requestId = randomUUID();
  const startedAt = Date.now();
  let verifiedModel: string | null = null;
  const finalize = async (status: number) => {
    const { error } = await connection.supabase.rpc("finish_ai_request", {
      p_request_id: requestId,
      p_model: verifiedModel,
      p_response_status: status,
      p_elapsed_ms: Date.now() - startedAt,
    });
    if (error) {
      console.error("Could not finalize AI request metadata", { requestId });
    }
  };

  const { data: accepted, error: limitError } = await connection.supabase.rpc(
    "start_ai_request",
    { p_request_id: requestId },
  );
  if (limitError) {
    return apiError(
      503,
      "request_limit_unavailable",
      "Request safety limits are unavailable. Try again later.",
      requestId,
    );
  }
  if (!accepted) {
    return apiError(
      429,
      "rate_limited",
      "The workspace allows up to five AI requests per minute.",
      requestId,
    );
  }

  let models;
  try {
    models = await listOpenAIModels(connection.apiKey, {
      signal: request.signal,
    });
  } catch {
    await finalize(502);
    return apiError(
      502,
      "provider_unavailable",
      "OpenAI could not be reached. Revalidate the provider connection.",
      requestId,
    );
  }

  const selectedModel = models.find((model) => model.id === parsed.data.model);
  if (!selectedModel) {
    await finalize(400);
    return apiError(
      400,
      "unsupported_model",
      "That model was not returned by the connected OpenAI account.",
      requestId,
    );
  }
  verifiedModel = selectedModel.id;

  let providerResponse: Response;
  try {
    providerResponse = await fetch(providerEndpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${connection.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: parsed.data.model,
        messages: parsed.data.messages,
        stream: parsed.data.stream,
        max_completion_tokens: maxCompletionTokens,
      }),
      signal: AbortSignal.any([
        request.signal,
        AbortSignal.timeout(requestTimeoutMs),
      ]),
      cache: "no-store",
    });
  } catch {
    await finalize(502);
    return apiError(
      502,
      "provider_unavailable",
      "The provider request failed or timed out.",
      requestId,
    );
  }

  if (!providerResponse.ok) {
    await finalize(providerResponse.status);
    const isIncompatibleRequest =
      providerResponse.status === 400 || providerResponse.status === 404;
    const status = isIncompatibleRequest
      ? 400
      : providerResponse.status === 429
        ? 429
        : 502;
    return apiError(
      status,
      isIncompatibleRequest
        ? "model_or_request_unsupported"
        : providerResponse.status === 429
          ? "provider_rate_limited"
          : "provider_request_failed",
      isIncompatibleRequest
        ? "The model may not support chat completions or your account may not have access to it."
        : providerResponse.status === 429
          ? "The provider rate limit was reached. Try again later."
          : "The provider rejected the request. Check the connection and try again.",
      requestId,
    );
  }

  if (!parsed.data.stream) {
    let responseText: string | null;
    try {
      responseText = await readBoundedResponse(providerResponse);
    } catch {
      await finalize(502);
      return apiError(
        502,
        "provider_response_unavailable",
        "The provider response could not be read.",
        requestId,
      );
    }
    if (responseText === null) {
      await finalize(502);
      return apiError(
        502,
        "provider_response_too_large",
        "The provider response exceeded the workspace response limit.",
        requestId,
      );
    }

    try {
      JSON.parse(responseText);
    } catch {
      await finalize(502);
      return apiError(
        502,
        "invalid_provider_response",
        "The provider returned an unsupported response.",
        requestId,
      );
    }

    await finalize(providerResponse.status);
    return new Response(responseText, {
      status: providerResponse.status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        "X-Request-Id": requestId,
      },
    });
  }

  const contentType = providerResponse.headers.get("content-type") ?? "";
  if (
    !providerResponse.body ||
    !contentType.toLowerCase().includes("text/event-stream")
  ) {
    await providerResponse.body?.cancel();
    await finalize(502);
    return apiError(
      502,
      "unsupported_provider_stream",
      "The provider did not return a supported event stream.",
      requestId,
    );
  }

  const reader = providerResponse.body.getReader();
  let finalized = false;
  const complete = async (status: number) => {
    if (!finalized) {
      finalized = true;
      await finalize(status);
    }
  };

  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const result = await reader.read();
        if (result.done) {
          controller.close();
          await complete(providerResponse.status);
        } else {
          controller.enqueue(result.value);
        }
      } catch {
        controller.error(new Error("The provider stream was interrupted."));
        await complete(502);
      }
    },
    async cancel(reason) {
      try {
        await reader.cancel(reason);
      } finally {
        await complete(499);
      }
    },
  });

  return new Response(stream, {
    status: providerResponse.status,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Request-Id": requestId,
    },
  });
}
