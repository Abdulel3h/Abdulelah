"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { startReel } from "@/lib/madda/reel";

/**
 * Pins the chapters of the home on one stage. The markup is complete without
 * it: `html[data-motion]` is set before the first paint only when scripts run
 * and the reader has not asked for less motion.
 */
export function Reel({ wide, tall, children }: { wide: number; tall: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!ref.current || !document.documentElement.hasAttribute("data-motion")) return;

    return startReel(ref.current);
  }, []);

  return (
    <div ref={ref} className="reel" style={{ "--screens-wide": wide, "--screens-tall": tall } as CSSProperties}>
      <div className="reel-stage" data-reel-stage="">
        {children}
      </div>
    </div>
  );
}
