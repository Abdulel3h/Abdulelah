"use client";

import { useEffect, useRef } from "react";
import { LENS_EVENT } from "@/lib/lens/events";
import type { Lens as Running } from "@/lib/lens";
import "@/app/lens.css";

/**
 * The canvas behind a plate. It adds itself to what CSS has already drawn:
 * nothing is fetched until the page is idle, and until the first good frame,
 * or for ever if this device cannot draw it, the plate keeps its CSS look.
 *
 * Inside the home's stage the reel tells it what to draw. With `plate`, it
 * serves the element around it: one word, one hour or one scene (lib/lens/plate).
 */
export function Lens({ plate = false }: { plate?: boolean }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    const holder = plate ? canvas?.closest<HTMLElement>("[data-plate]") : canvas?.parentElement;
    const html = document.documentElement;

    if (!canvas || !holder || !html.hasAttribute("data-motion") || !window.WebGL2RenderingContext) return;

    let gone = false;
    let lens: Running | null = null;
    let stop: (() => void) | null = null;

    const tell = (detail: Running | null) => holder.dispatchEvent(new CustomEvent(LENS_EVENT, { detail }));
    const lost = () => {
      delete html.dataset.lens;
      lens = null;
      tell(null);
    };
    const begin = async () => {
      try {
        const [{ startLens }, single] = await Promise.all([import("@/lib/lens"), plate ? import("@/lib/lens/plate") : null]);
        const bold = getComputedStyle(holder.querySelector(".word") ?? holder).fontFamily;

        await document.fonts.load(`700 100px ${bold}`, "عبـ ABC");
        if (gone) return;

        lens = startLens(canvas, {
          onReady: () => {
            html.dataset.lens = "";
          },
          onLost: lost
        });
        if (single) stop = single.startPlate(holder);
        tell(lens);
      } catch (error) {
        if (process.env.NODE_ENV !== "production") console.warn(error);
        lost();
      }
    };
    const wait = window.setTimeout(
      () => ("requestIdleCallback" in window ? window.requestIdleCallback(() => void begin(), { timeout: 900 }) : void begin()),
      document.readyState === "complete" ? 60 : 350
    );

    return () => {
      gone = true;
      window.clearTimeout(wait);
      stop?.();
      tell(null);
      lens?.dispose();
      delete html.dataset.lens;
    };
  }, [plate]);

  return <canvas ref={ref} className="lens" aria-hidden="true" />;
}
