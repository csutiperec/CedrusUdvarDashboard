"use server";

import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";
import { createClient } from "@/lib/supabase/server";

const PHOTO_BUCKET = "problem-photos";

/**
 * Deletes the signed-in resident's account and everything it owns.
 * Photos go first (SQL can't remove storage objects), then the
 * delete_my_account() RPC deletes the auth user, which cascades.
 */
export async function deleteAccount(): Promise<{ error: string }> {
  const { t } = await getI18n();
  const user = await getUser();
  if (!user) redirect("/login");

  const supabase = await createClient();

  const { data: photos } = await supabase.storage.from(PHOTO_BUCKET).list(user.id, { limit: 1000 });
  if (photos?.length) {
    await supabase.storage.from(PHOTO_BUCKET).remove(photos.map((p) => `${user.id}/${p.name}`));
  }

  const { error } = await supabase.rpc("delete_my_account");
  if (error) {
    console.error("delete_my_account failed", error);
    return { error: t.settings.deleteFailed };
  }

  // The user no longer exists, so only clear this browser's session cookies.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login?deleted=1");
}
