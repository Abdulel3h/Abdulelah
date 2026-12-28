import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { preload } from "react-dom";
import { Analytics } from "@vercel/analytics/next";
import { WebVitalsReporter } from "@/components/analytics/WebVitalsReporter";
import { LocaleProvider } from "@/components/i18n/LocaleProvider";
import { Ask } from "@/components/madda/ask/Ask";
import { Bar } from "@/components/madda/Bar";
import { Turn } from "@/components/madda/Turn";
import { Watch } from "@/components/madda/Watch";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/data/site";
import { pickClientDictionary } from "@/lib/i18n/client-dictionary";
import { getDirection, locales, localeTags, otherLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { maddaCopy } from "@/lib/i18n/experience/madda";
import { resolveLocale } from "@/lib/i18n/server";
import { headScript } from "@/lib/madda/head";
import { hourViewport } from "@/lib/madda/hours";
import { shareImageFor } from "@/lib/metadata";
import { buildSearchIndex } from "@/lib/search-index";
import { personJsonLd, websiteJsonLd } from "@/lib/structured-data";
import "../../madda.css";
import "../../arabic.css";
import "../../turn.css";

/*
 * The public site. The token-protected page has a root layout of its own
 * (app/[locale]/(private)) and shares nothing with this one but the data.
 */

// Only emitted on Vercel, where /_vercel/insights exists. Elsewhere (local
// production builds, previews on other hosts) the script would 404.
const analyticsEnabled = process.env.VERCEL === "1";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = hourViewport("paper");

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: dict.home.metaTitle,
      template: `%s | ${dict.common.name}`
    },
    description: dict.home.metaDescription,
    applicationName: dict.common.name,
    authors: [{ name: siteConfig.name, url: siteConfig.url }],
    creator: siteConfig.name,
    formatDetection: { telephone: false, address: false, email: false },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "48x48" },
        { url: "/favicon.svg", type: "image/svg+xml" }
      ],
      apple: "/apple-touch-icon.png"
    },
    openGraph: {
      type: "website",
      siteName: dict.common.name,
      images: [shareImageFor(locale)],
      locale: localeTags[locale].og,
      alternateLocale: [localeTags[otherLocale(locale)].og]
    },
    twitter: {
      card: "summary_large_image",
      images: [shareImageFor(locale).url]
    }
  };
}

export default async function SiteLayout({
  children,
  params
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const locale = await resolveLocale(params);
  const dict = getDictionary(locale);

  // Two weights carry the whole site, in both languages.
  ["Bold", "Medium"].forEach((weight) =>
    preload(`/fonts/thmanyah/thmanyahsans-${weight}.woff2`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" })
  );

  return (
    // The head script sets data-* on <html> before React arrives.
    <html lang={locale} dir={getDirection(locale)} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body>
        <a href="#main-content" className="skip">
          {dict.common.skipToContent}
        </a>
        <JsonLd data={personJsonLd} />
        <JsonLd data={websiteJsonLd(locale)} />
        <LocaleProvider locale={locale} dictionary={pickClientDictionary(dict)}>
          <Bar copy={maddaCopy(locale).bar} />
          <main id="main-content" tabIndex={-1}>
            <Turn>{children}</Turn>
          </main>
          <Ask index={buildSearchIndex(locale)} copy={maddaCopy(locale).ask} />
          <Watch />
          {analyticsEnabled ? <WebVitalsReporter /> : null}
        </LocaleProvider>
        {analyticsEnabled ? <Analytics /> : null}
      </body>
    </html>
  );
}
