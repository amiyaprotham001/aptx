import { decryptProviderSecret } from "@/lib/providers/crypto";
import { createClient } from "@/lib/supabase/server";

export async function getOpenAIConnectionSecret() {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (claimsError || typeof userId !== "string") {
    return { supabase, error: "unauthorized" as const };
  }

  const { data: connection, error: connectionError } = await supabase
    .from("provider_connections")
    .select("id, enabled")
    .eq("user_id", userId)
    .eq("provider_id", "openai")
    .maybeSingle();

  if (connectionError) {
    return { supabase, error: "storage" as const };
  }
  if (!connection?.enabled) {
    return { supabase, error: "not-connected" as const };
  }

  const { data: encrypted, error: secretError } = await supabase.rpc(
    "get_own_provider_secret",
    { p_connection_id: connection.id },
  );
  const secret = Array.isArray(encrypted) ? encrypted[0] : null;

  if (secretError || !secret) {
    return { supabase, error: "storage" as const };
  }

  try {
    return {
      supabase,
      apiKey: decryptProviderSecret({
        ciphertext: secret.encrypted_secret,
        nonce: secret.encryption_nonce,
        tag: secret.encryption_tag,
        keyVersion: secret.key_version,
      }, userId),
      error: null,
    };
  } catch {
    return { supabase, error: "encryption" as const };
  }
}

export function getProviderConnectionError(error: string) {
  switch (error) {
    case "unauthorized":
      return {
        status: 401,
        message: "Sign in before using the connected provider.",
      };
    case "not-connected":
      return {
        status: 404,
        message: "Connect an enabled OpenAI provider before using the workspace.",
      };
    case "encryption":
      return {
        status: 503,
        message: "The provider key cannot be decrypted. Verify the server encryption keyring.",
      };
    default:
      return {
        status: 503,
        message: "Provider connection storage is unavailable. Check the Supabase migration.",
      };
  }
}
