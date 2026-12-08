"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { encryptProviderSecret } from "@/lib/providers/crypto";
import { listOpenAIModels } from "@/lib/providers/openai";
import { createClient } from "@/lib/supabase/server";

export type ProviderActionState = {
  error?: string;
  notice?: string;
};

const apiKeySchema = z.string().trim().min(20).max(512);
const connectionIdSchema = z.string().uuid();
const displayNameSchema = z.string().trim().min(1).max(80);

async function getOwnerId() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  return {
    supabase,
    userId: !error && typeof userId === "string" ? userId : null,
  };
}

export async function saveOpenAIConnectionAction(
  _previousState: ProviderActionState,
  formData: FormData,
): Promise<ProviderActionState> {
  const parsed = apiKeySchema.safeParse(formData.get("apiKey"));
  if (!parsed.success) {
    return { error: "Enter a provider API key between 20 and 512 characters." };
  }

  const { supabase, userId } = await getOwnerId();
  if (!userId) {
    return { error: "Sign in before connecting a provider." };
  }

  let encrypted;
  try {
    encrypted = encryptProviderSecret(parsed.data, userId);
  } catch {
    return {
      error:
        "Provider-key encryption is unavailable. Configure PROVIDER_ENCRYPTION_KEY on the server.",
    };
  }

  try {
    await listOpenAIModels(parsed.data);
  } catch (error) {
    return {
      error:
        error instanceof Error &&
        error.message === "The provider rejected this API key."
          ? error.message
          : "OpenAI could not validate the key. Check your connection and try again.",
    };
  }

  const { data: existing, error: lookupError } = await supabase
    .from("provider_connections")
    .select("id")
    .eq("user_id", userId)
    .eq("provider_id", "openai")
    .maybeSingle();

  if (lookupError) {
    return {
      error:
        "The key was validated but the provider connection could not be loaded.",
    };
  }

  const connectionValues = {
    display_name: "OpenAI",
    encrypted_secret: encrypted.ciphertext,
    encryption_nonce: encrypted.nonce,
    encryption_tag: encrypted.tag,
    key_version: encrypted.keyVersion,
    enabled: true,
    last_validated_at: new Date().toISOString(),
  };
  const result = existing
    ? await supabase
        .from("provider_connections")
        .update(connectionValues)
        .eq("id", existing.id)
        .eq("user_id", userId)
    : await supabase.from("provider_connections").insert({
      user_id: userId,
      provider_id: "openai",
      ...connectionValues,
    });

  if (result.error) {
    return {
      error:
        "The key was validated but could not be saved. Check that the provider migration is applied.",
    };
  }

  revalidatePath("/providers");
  revalidatePath("/workspace");
  return { notice: "OpenAI connection validated and saved." };
}

export async function renameProviderConnectionAction(
  _previousState: ProviderActionState,
  formData: FormData,
): Promise<ProviderActionState> {
  const connectionId = connectionIdSchema.safeParse(
    formData.get("connectionId"),
  );
  const displayName = displayNameSchema.safeParse(formData.get("displayName"));
  if (!connectionId.success || !displayName.success) {
    return { error: "Enter a valid connection name." };
  }

  const { supabase, userId } = await getOwnerId();
  if (!userId) {
    return { error: "Sign in before changing provider settings." };
  }

  const { data: updated, error } = await supabase
    .from("provider_connections")
    .update({ display_name: displayName.data })
    .eq("id", connectionId.data)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();

  if (error || !updated) {
    return { error: "The provider connection could not be renamed or was not found." };
  }

  revalidatePath("/providers");
  return { notice: "Connection name updated." };
}

export async function setProviderConnectionEnabledAction(
  _previousState: ProviderActionState,
  formData: FormData,
): Promise<ProviderActionState> {
  const connectionId = connectionIdSchema.safeParse(
    formData.get("connectionId"),
  );
  const enabled = z.enum(["true", "false"]).safeParse(formData.get("enabled"));
  if (!connectionId.success || !enabled.success) {
    return { error: "Invalid provider connection request." };
  }

  const { supabase, userId } = await getOwnerId();
  if (!userId) {
    return { error: "Sign in before changing provider settings." };
  }

  const { data: updated, error } = await supabase
    .from("provider_connections")
    .update({ enabled: enabled.data === "true" })
    .eq("id", connectionId.data)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();

  if (error || !updated) {
    return { error: "The provider connection could not be updated or was not found." };
  }

  revalidatePath("/providers");
  revalidatePath("/workspace");
  return {
    notice:
      enabled.data === "true"
        ? "Provider connection enabled."
        : "Provider connection disabled.",
  };
}

export async function revokeProviderConnectionAction(
  _previousState: ProviderActionState,
  formData: FormData,
): Promise<ProviderActionState> {
  const connectionId = connectionIdSchema.safeParse(
    formData.get("connectionId"),
  );
  if (!connectionId.success) {
    return { error: "Invalid provider connection request." };
  }

  const { supabase, userId } = await getOwnerId();
  if (!userId) {
    return { error: "Sign in before revoking a provider." };
  }

  const { data: deleted, error } = await supabase
    .from("provider_connections")
    .delete()
    .eq("id", connectionId.data)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();

  if (error || !deleted) {
    return { error: "The provider connection could not be revoked or was not found." };
  }

  revalidatePath("/providers");
  revalidatePath("/workspace");
  return { notice: "Provider connection revoked." };
}
