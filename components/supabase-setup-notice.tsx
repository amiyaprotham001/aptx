import { connection } from "next/server";
import { getSupabaseConfigurationStatus } from "@/lib/supabase/config";

export async function SupabaseSetupNotice({
  message,
}: {
  message: string;
}) {
  await connection();

  if (getSupabaseConfigurationStatus() === "ready") {
    return null;
  }

  return (
    <p className="auth-setup-notice" role="status">
      {message}
    </p>
  );
}
