import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  name: string;
  firstName: string;
  avatarUrl: string | null;
};

/**
 * Returns the signed-in user, or redirects to /login.
 * Middleware already guards routes; this is the server-side source of truth.
 */
export async function requireUser(): Promise<CurrentUser> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const meta = user.user_metadata ?? {};
  const name: string = meta.full_name || meta.name || user.email || "Resident";
  return {
    id: user.id,
    name,
    firstName: name.split(" ")[0],
    avatarUrl: meta.avatar_url || meta.picture || null,
  };
}
