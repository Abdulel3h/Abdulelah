"use client";

import { useEffect, useState } from "react";
import { localeTags, type Locale } from "@/lib/i18n/config";

/**
 * The time in Riyadh. The server cannot know the minute a page is read, so the
 * space is reserved and filled in once the page is alive.
 */
export function RiyadhClock({ locale }: { locale: Locale }) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const format = new Intl.DateTimeFormat(localeTags[locale].intl, {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "Asia/Riyadh"
    });
    const tick = () => setTime(format.format(new Date()));

    tick();

    const timer = window.setInterval(tick, 15_000);

    return () => window.clearInterval(timer);
  }, [locale]);

  return <span className="clock num">{time || "\u00a0"}</span>;
}
