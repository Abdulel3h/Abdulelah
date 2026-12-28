"use client";

import type { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";

/** A CV to download. Records only which one was chosen. */
export function Download({
  href,
  cv,
  meta,
  className = "btn",
  children
}: {
  href: string;
  cv: "engineer" | "specialist";
  meta: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a href={href} download type="application/pdf" className={className} onClick={() => trackEvent("cv_downloaded", { cv, source: "resume-page" })}>
      {children}
      <span className="sr"> ({meta})</span>
    </a>
  );
}
