"use client";

import { useEffect, useState } from "react";

/**
 * Keyboard-aware bottom offset for small screens. Chrome on Android resizes
 * the layout (see the viewport's interactive-widget), but iOS Safari only
 * shrinks the visual viewport, so the panel is lifted by the keyboard height.
 */
export function useKeyboardInset(active: boolean) {
  const [inset, setInset] = useState(0);

  useEffect(() => {
    const maybeVisual = window.visualViewport;

    if (!active || !maybeVisual) {
      return;
    }

    const visual: VisualViewport = maybeVisual;

    function update() {
      const overlap = window.innerHeight - (visual.height + visual.offsetTop);

      setInset(overlap > 60 ? Math.round(overlap) : 0);
    }

    const frame = window.requestAnimationFrame(update);

    visual.addEventListener("resize", update);
    visual.addEventListener("scroll", update);

    return () => {
      window.cancelAnimationFrame(frame);
      visual.removeEventListener("resize", update);
      visual.removeEventListener("scroll", update);
    };
  }, [active]);

  return active ? inset : 0;
}
