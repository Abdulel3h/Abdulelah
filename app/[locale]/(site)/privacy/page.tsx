import type { Metadata } from "next";
import { Privacy } from "@/components/madda/pages/Privacy";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { resolveLocale } from "@/lib/i18n/server";
import { hourOf, hourViewport } from "@/lib/madda/hours";
import { createPageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ locale: string }> };

export const viewport = hourViewport(hourOf.privacy);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale).privacy;

  return createPageMetadata({ locale, title: t.metaTitle, description: t.metaDescription, path: "/privacy", word: "privacy" });
}

export default async function PrivacyPage({ params }: Props) {
  const locale = await resolveLocale(params);

  return <Privacy locale={locale} />;
}
