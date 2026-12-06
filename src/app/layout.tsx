import type { Metadata, Viewport } from "next";
import { AppIconDefs } from "@/components/ui/appIconArt";
import { I18nProvider } from "@/lib/i18n/client";
import { getI18n } from "@/lib/i18n/server";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: {
      default: t.app.name,
      template: `%s · ${t.app.name}`,
    },
    description: t.app.description,
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f2f7" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale } = await getI18n();
  return (
    <html lang={locale}>
      <body>
        <AppIconDefs />
        <I18nProvider locale={locale}>{children}</I18nProvider>
      </body>
    </html>
  );
}
