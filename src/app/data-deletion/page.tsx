import type { Metadata } from "next";
import { LegalPage, legalLocale } from "@/components/legal/LegalPage";
import { getMessages } from "@/lib/i18n/messages";

type Props = { searchParams: Promise<{ lang?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const t = getMessages(await legalLocale((await searchParams).lang));
  return { title: t.legal.deletionTitle };
}

/** Public data deletion instructions (Facebook Login requires its URL). */
export default async function DataDeletionPage({ searchParams }: Props) {
  const locale = await legalLocale((await searchParams).lang);
  const t = getMessages(locale);
  return (
    <LegalPage
      locale={locale}
      path="/data-deletion"
      title={t.legal.deletionTitle}
      intro={t.legal.deletionIntro}
      sections={t.legal.deletion}
      numbered
    />
  );
}
