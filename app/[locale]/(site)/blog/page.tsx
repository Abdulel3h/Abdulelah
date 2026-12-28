import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { Notes } from "@/components/madda/pages/Notes";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { resolveLocale } from "@/lib/i18n/server";
import { hourOf, hourViewport } from "@/lib/madda/hours";
import { createPageMetadata } from "@/lib/metadata";
import { breadcrumbJsonLd } from "@/lib/structured-data";

type Props = { params: Promise<{ locale: string }> };

export const viewport = hourViewport(hourOf.notes);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale).blog;

  return createPageMetadata({ locale, title: t.metaTitle, description: t.metaDescription, path: "/blog", word: "notes" });
}

export default async function BlogPage({ params }: Props) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: dict.nav.home, path: "/" },
            { name: dict.nav.notes, path: "/blog" }
          ],
          locale
        )}
      />
      <Notes locale={locale} />
    </>
  );
}
