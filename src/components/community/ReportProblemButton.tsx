"use client";

import { useActionState, useEffect, useState } from "react";
import { CameraIcon, PlusIcon } from "@/components/ui/icons";
import { reportProblem } from "@/lib/community/actions";
import { PROBLEM_CATEGORIES, type ActionState } from "@/lib/community/types";
import { createClient } from "@/lib/supabase/client";
import { Sheet } from "./Sheet";
import { useI18n } from "@/lib/i18n/client";
import styles from "./community.module.css";

const MAX_BYTES = 5 * 1024 * 1024;

export function ReportProblemButton({ userId }: { userId: string }) {
  const { t } = useI18n();
  const tp = t.problems;
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Upload the photo straight to Supabase Storage from the browser (keeps large
  // files away from the server action's body limit), then save the report.
  const [state, action] = useActionState(async (prev: ActionState, form: FormData) => {
    setUploadError(null);
    const file = form.get("photo");
    form.delete("photo");
    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_BYTES) return { error: tp.photoTooBig };
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
      const path = `${userId}/${crypto.randomUUID()}.${ext}`;
      const { error } = await createClient()
        .storage.from("problem-photos")
        .upload(path, file, { contentType: file.type, upsert: false });
      if (error) return { error: tp.uploadFailed(error.message) };
      form.set("photo_path", path);
    }
    return reportProblem(prev, form);
  }, null);

  useEffect(() => {
    if (state?.ok) {
      setOpen(false);
      setPreview(null);
      setFormKey((k) => k + 1);
    }
  }, [state]);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  return (
    <>
      <button
        type="button"
        className={styles.buttonFilled}
        onClick={() => setOpen(true)}
      >
        <PlusIcon size={16} /> {tp.report}
      </button>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={tp.reportTitle}
        submitLabel={tp.send}
        action={action}
        formKey={formKey}
      >
        <div className={styles.fieldGroup}>
          <div className={styles.fields}>
            <label className={styles.field}>
              <input
                className={styles.input}
                name="title"
                placeholder={tp.whatsWrong}
                required
                minLength={3}
                maxLength={120}
                aria-label={t.tasks.titleLabel}
              />
            </label>
            <label className={styles.field}>
              <textarea
                className={styles.textarea}
                name="description"
                placeholder={tp.moreDetails}
                maxLength={2000}
                aria-label={t.tasks.detailsLabel}
              />
            </label>
          </div>
        </div>

        <div className={styles.fieldGroup}>
          <div className={styles.fields}>
            <label className={styles.field}>
              <span className={styles.fieldName}>{tp.category}</span>
              <select className={styles.select} name="category" defaultValue="maintenance">
                {PROBLEM_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {tp.categories[c.id]}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              <span className={styles.fieldName}>{tp.location}</span>
              <input
                className={`${styles.input} ${styles.inputEnd}`}
                name="location"
                placeholder={tp.locationPlaceholder}
                maxLength={120}
              />
            </label>
            <label className={styles.photoPicker}>
              <input
                className={styles.hiddenInput}
                type="file"
                name="photo"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  setUploadError(file && file.size > MAX_BYTES ? tp.photoTooBig : null);
                  setPreview(file ? URL.createObjectURL(file) : null);
                }}
              />
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className={styles.photoPreview} src={preview} alt={tp.selectedPhoto} />
              ) : (
                <CameraIcon size={22} />
              )}
              {preview ? tp.changePhoto : tp.addPhoto}
            </label>
          </div>
        </div>

        {(uploadError || state?.error) && (
          <p className={styles.error} role="alert">
            {uploadError ?? state?.error}
          </p>
        )}
      </Sheet>
    </>
  );
}
