"use client";

import { useEffect, useRef, type HTMLAttributes } from "react";
import { bend, canBend } from "@/components/glass/lens";
import { cn } from "@/lib/utils";

/**
 * A glass control. The lens is an enhancement: it is cut once the element has
 * its size, and recut after that size settles.
 */
export function Glass({ as: Tag = "div", className, ...rest }: HTMLAttributes<HTMLElement> & { as?: "div" | "nav" | "span" }) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const element = ref.current;

    if (!element || !canBend()) return;

    let timer = 0;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      delete element.dataset.lens;
      timer = window.setTimeout(() => bend(element), 140);
    });

    observer.observe(element);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return <Tag ref={ref as never} className={cn("glass", className)} {...rest} />;
}
