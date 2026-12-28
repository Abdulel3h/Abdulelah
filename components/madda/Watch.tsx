"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { listenToLines } from "@/lib/madda/string";

/**
 * Marks `[data-watch]` elements as seen once they come into view, so their
 * words can open, and lets every line on the page answer a touch.
 */
export function Watch() {
  const pathname = usePathname();

  useEffect(listenToLines, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;

          target.setAttribute("data-seen", "");
          observer.unobserve(target);
        }),
      { threshold: 0.35 }
    );

    document.querySelectorAll("[data-watch]:not([data-seen])").forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
