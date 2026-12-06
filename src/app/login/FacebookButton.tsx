"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { FacebookIcon } from "@/components/ui/icons";
import { useI18n } from "@/lib/i18n/client";
import styles from "./login.module.css";

export function FacebookButton({ next }: { next?: string }) {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setLoading(true);
    setError(null);
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    const callback = new URL("/auth/callback", siteUrl);
    if (next) callback.searchParams.set("next", next);

    const { error } = await createClient().auth.signInWithOAuth({
      provider: "facebook",
      options: {
        redirectTo: callback.toString(),
        scopes: "email,public_profile",
      },
    });
    // On success the browser navigates to Facebook, so we only land here on error.
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  }

  return (
    <>
      <button className={styles.facebook} onClick={signIn} disabled={loading}>
        <FacebookIcon size={20} />
        {loading ? t.login.connecting : t.login.continueWithFacebook}
      </button>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </>
  );
}
