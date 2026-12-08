import { randomUUID } from "node:crypto";
import {
  getOpenAIConnectionSecret,
  getProviderConnectionError,
} from "@/lib/providers/connection";
import { isSameOriginRequest } from "@/lib/providers/requests";
import { listOpenAIModels } from "@/lib/providers/openai";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { getSiteOrigin } from "@/lib/site-url";

export async function GET(request: Request) {
  if (!getSiteOrigin()) {
    return Response.json(
      { error: { code: "not_configured", message: "SITE_URL is not configured." } },
      { status: 503 },
    );
  }
  if (!isSameOriginRequest(request)) {
    return Response.json(
      { error: { code: "origin_rejected", message: "Request origin is not allowed." } },
      { status: 403 },
    );
  }

  if (!getSupabaseConfig()) {
    return Response.json(
      { error: { code: "not_configured", message: "Supabase is not configured." } },
      { status: 503 },
    );
  }

  const connection = await getOpenAIConnectionSecret();
  if (connection.error) {
    const details = getProviderConnectionError(connection.error);
    return Response.json(
      {
        error: {
          code: connection.error,
          message: details.message,
        },
      },
      { status: details.status },
    );
  }

  const requestId = randomUUID();
  const startedAt = Date.now();
  const { data: accepted, error: limitError } = await connection.supabase.rpc(
    "start_ai_request",
    { p_request_id: requestId },
  );
  if (limitError) {
    return Response.json(
      { error: { code: "request_limit_unavailable", message: "Request safety limits are unavailable." } },
      { status: 503 },
    );
  }
  if (!accepted) {
    return Response.json(
      { error: { code: "rate_limited", message: "The workspace allows up to five OpenAI-backed operations per minute." } },
      { status: 429 },
    );
  }

  const finishRequest = async (status: number) => {
    const { error: finishError } = await connection.supabase.rpc(
      "finish_ai_request",
      {
        p_request_id: requestId,
        p_model: null,
        p_response_status: status,
        p_elapsed_ms: Date.now() - startedAt,
      },
    );
    if (finishError) {
      console.error("Could not finalize model-list request metadata", {
        requestId,
      });
    }
  };

  try {
    const models = await listOpenAIModels(connection.apiKey, {
      signal: request.signal,
    });
    await finishRequest(200);
    return Response.json({ data: models }, {
      headers: {
        "Cache-Control": "private, no-store",
        "X-Request-Id": requestId,
      },
    });
  } catch {
    await finishRequest(502);
    return Response.json(
      {
        error: {
          code: "provider_unavailable",
          message: "OpenAI models could not be loaded. Revalidate the connection.",
        },
      },
      { status: 502, headers: { "X-Request-Id": requestId } },
    );
  }
}
