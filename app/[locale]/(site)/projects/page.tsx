import type { Metadata } from "next";
import { Closing } from "@/components/madda/Closing";
import { Index } from "@/components/madda/work/Index";
import { JsonLd } from "@/components/seo/JsonLd";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { resolveLocale } from "@/lib/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import { hourOf, hourViewport, projectOrder } from "@/lib/madda/hours";
import { breadcrumbJsonLd } from "@/lib/structured-data";

type Props = { params: Promise<{ locale: string }> };

export const viewport = hourViewport(hourOf[projectOrder[0]]);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = getDictionary(locale).projectsPage;

  return createPageMetadata({ locale, title: t.metaTitle, description: t.metaDescription, path: "/projects", word: "projects" });
}

export default async function ProjectsPage({ params }: Props) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: dict.nav.home, path: "/" },
            { name: dict.nav.projects, path: "/projects" }
          ],
          locale
        )}
      />
      <Index locale={locale} />
      <Closing locale={locale} />
    </>
  );
}
