"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { arrived, going } from "@/lib/madda/going";

type Boundary = React.ComponentType<{ children: React.ReactNode; enter: string; exit: string; default: string }>;

// The React that Next bundles has it; the installed types are a version behind.
const ViewTransition = (React as unknown as { ViewTransition?: Boundary }).ViewTransition;

const html = () => document.documentElement;

/**
 * From one page to the next: a line runs out from where the reader pressed,
 * and opens on the new page (app/turn.css). Back and forward are immediate,
 * and so is everything in a browser that cannot do it.
 */
export function Turn({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  React.useEffect(arrived, [pathname]);

  React.useEffect(() => {
    const from = (x: number, y: number) => {
      const root = html();

      delete root.dataset.back;
      root.dataset.turned = "";
      root.style.setProperty("--press-x", `${Math.round(x)}px`);
      root.style.setProperty("--press-y", `${Math.round(Math.min(window.innerHeight - 24, Math.max(24, y)))}px`);
    };
    const middle = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return;

      const { left, top, width, height } = target.getBoundingClientRect();

      from(left + width / 2, top + height / 2);
    };
    const onClick = (event: MouseEvent) => {
      if (event.detail) from(event.clientX, event.clientY);
      else middle(event.target);

      const link = event.target instanceof Element ? event.target.closest("a") : null;
      const plain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

      if (link && plain && !link.target && !link.hasAttribute("download") && link.origin === window.location.origin && link.pathname !== window.location.pathname) going();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Enter") middle(event.target);
    };
    const onBack = () => {
      html().dataset.back = "";
    };

    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKey, true);
    window.addEventListener("popstate", onBack);

    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKey, true);
      window.removeEventListener("popstate", onBack);
    };
  }, []);

  if (!ViewTransition) return <>{children}</>;

  return (
    <ViewTransition key={pathname} enter="turn-in" exit="turn-out" default="none">
      <div className="page">{children}</div>
    </ViewTransition>
  );
}
