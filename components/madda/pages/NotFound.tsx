import type { Metadata } from "next";
import Link from "next/link";
import { locale as localeParam } from "next/root-params";
import { Lost } from "@/components/madda/Lost";
import { OpenAsk } from "@/components/madda/OpenAsk";
import { siteConfig } from "@/data/site";
import { isLocale, localizeHref, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { maddaCopy } from "@/lib/i18n/experience/madda";

async function currentLocale(): Promise<Locale> {
  try {
    const value = await localeParam();

    return isLocale(value) ? value : "en";
  } catch {
    return "en";
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await currentLocale();
  const dict = getDictionary(locale);
  const name = locale === "ar" ? siteConfig.arabicName : siteConfig.name;

  return {
    title: { absolute: `${dict.notFound.metaTitle} | ${name}` },
    robots: { index: false, follow: true }
  };
}

export default async function NotFound() {
  const locale = await currentLocale();
  const copy = maddaCopy(locale).pages.lost;

  return (
    <Lost id="not-found-title" locale={locale} title={getDictionary(locale).notFound.title} body={copy.body}>
      <Link href={localizeHref("/", locale)} className="btn">
        {copy.home}
      </Link>
      <OpenAsk>{copy.ask}</OpenAsk>
    </Lost>
  );
}
