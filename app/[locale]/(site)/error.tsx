"use client";

import Link from "next/link";
import { useI18n } from "@/components/i18n/LocaleProvider";
import { Lost } from "@/components/madda/Lost";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t, href, locale } = useI18n();

  return (
    <Lost id="error-title" locale={locale} title={t.error.title} body={t.error.body}>
      <button type="button" onClick={reset} className="btn">
        {t.error.retry}
      </button>
      <Link href={href("/")} className="btn btn-line">
        {t.error.home}
      </Link>
    </Lost>
  );
}
