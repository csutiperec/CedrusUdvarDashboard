import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  name: string;
  firstName: string;
  avatarUrl: string | null;
};

/**
 * Returns the signed-in user, or null.
 *
 * Uses getClaims(), which verifies the session JWT locally against the
 * project's cached signing keys instead of calling the Auth server on every
 * request (Supabase falls back to a server check for legacy secret keys).
 * Wrapped in React cache() so the layout, page and data helpers share one
 * check per request instead of each doing their own.
 */
export const getUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;

  const meta = (claims.user_metadata ?? {}) as Record<string, string | undefined>;
  const name: string = meta.full_name || meta.name || (claims.email as string | undefined) || "Resident";
  return {
    id: claims.sub,
    name,
    firstName: name.split(" ")[0],
    avatarUrl: meta.avatar_url || meta.picture || null,
  };
});

/**
 * Returns the signed-in user, or redirects to /login.
 * Middleware already guards routes; this is the server-side source of truth.
 */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}
