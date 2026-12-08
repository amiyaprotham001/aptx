"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  emailSchema,
  newPasswordSchema,
  signInSchema,
  signUpSchema,
} from "@/lib/auth/schemas";
import type { AuthActionState } from "@/lib/auth/action-state";
import { profileSchema } from "@/lib/profile/schemas";
import { getSiteOrigin } from "@/lib/site-url";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

function getConfigurationError(): AuthActionState | null {
  if (getSupabaseConfig()) {
    return null;
  }

  return {
    error:
      "Authentication is not configured yet. Add the Supabase URL and publishable key to your local environment, then restart the app.",
  };
}

export async function signInAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Enter a valid email address and a password of up to 72 characters." };
  }

  const configurationError = getConfigurationError();
  if (configurationError) {
    return configurationError;
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { error: "We couldn't sign you in. Check your email and password, then try again." };
  }

  redirect("/");
}

export async function signUpAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signUpSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    displayName: formData.get("displayName"),
  });

  if (!parsed.success) {
    return {
      error:
        "Enter a valid email, a password between 8 and 72 characters, and a name no longer than 80 characters.",
    };
  }

  const configurationError = getConfigurationError();
  if (configurationError) {
    return configurationError;
  }

  const supabase = await createClient();
  const configuredSiteUrl = process.env.SITE_URL;
  const siteOrigin = getSiteOrigin();
  if (configuredSiteUrl && !siteOrigin) {
    return {
      error: "The configured site URL must be a valid HTTP or HTTPS origin.",
    };
  }

  const emailRedirectTo = siteOrigin
    ? new URL("/auth/callback", siteOrigin).toString()
    : undefined;

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.displayName || null },
      emailRedirectTo,
    },
  });

  if (error) {
    return { error: "We couldn't create your account. Check your details and try again." };
  }

  if (data.session) {
    redirect("/");
  }

  redirect("/auth/check-email");
}

export async function requestPasswordResetAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = emailSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { error: "Enter a valid email address." };
  }

  const configurationError = getConfigurationError();
  if (configurationError) {
    return configurationError;
  }

  const siteOrigin = getSiteOrigin();
  if (!siteOrigin) {
    return {
      error:
        "Set SITE_URL to the app's HTTP or HTTPS origin before requesting a password reset.",
    };
  }

  const supabase = await createClient();
  const redirectTo = new URL(
    "/auth/callback?next=%2Fauth%2Fupdate-password",
    siteOrigin,
  ).toString();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo,
  });

  if (error) {
    return { error: "We couldn't send a reset link. Please try again later." };
  }

  return {
    notice: "If an account exists for that address, a reset link is on its way.",
  };
}

export async function updatePasswordAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = newPasswordSchema.safeParse({
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "Choose a password between 8 and 72 characters." };
  }

  const configurationError = getConfigurationError();
  if (configurationError) {
    return configurationError;
  }

  const supabase = await createClient();
  const { data, error: claimsError } = await supabase.auth.getClaims();
  if (claimsError || !data?.claims) {
    return { error: "This password reset link is invalid or has expired." };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) {
    return { error: "We couldn't update your password. Please try again." };
  }

  redirect("/");
}

export async function updateProfileAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = profileSchema.safeParse({
    displayName: formData.get("displayName"),
  });
  if (!parsed.success) {
    return { error: "Display name must be no longer than 80 characters." };
  }

  const configurationError = getConfigurationError();
  if (configurationError) {
    return configurationError;
  }

  const supabase = await createClient();
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (claimsError || typeof userId !== "string") {
    return { error: "Your session could not be verified. Sign in again and retry." };
  }

  const { data, error } = await supabase
    .from("profiles")
    .update({ display_name: parsed.data.displayName || null })
    .eq("id", userId)
    .select("id")
    .maybeSingle();

  if (error) {
    return {
      error: "We couldn't update your profile. Check the database setup and try again.",
    };
  }
  if (!data) {
    return {
      error: "Your profile record was not found. Apply the profile migration, then retry.",
    };
  }

  revalidatePath("/account");
  return { notice: "Your profile has been updated." };
}

export async function signOutAction(
  previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  void previousState;
  void formData;

  const configurationError = getConfigurationError();
  if (configurationError) {
    return configurationError;
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    return { error: "We couldn't sign you out. Refresh the page and try again." };
  }

  redirect("/auth/sign-in");
}
