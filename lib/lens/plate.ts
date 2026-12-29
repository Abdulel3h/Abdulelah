import { shapeOf, type ApertureKind } from "@/lib/lens/aperture";
import { LENS_EVENT, type LensEvent } from "@/lib/lens/events";
import { readWord, type WordShape } from "@/lib/lens/geometry";
import type { Body, Film, Lens } from "@/lib/lens";
import { lightAsked } from "@/lib/lens/now";
import type { PictureId } from "@/lib/lens/pictures";
import { plateOf } from "@/lib/lens/palette";

/**
 * One plate on its own: a page's opening frame. The plate carries `data-hour`,
 * and either `data-plate="horizon"` or the id of a scene; a scene fills the
 * frame, in focus through its word, unless `data-aperture` gives it an opening.
 * With `data-picture` the opening shows something real instead.
 * The word stretches by CSS, and the lens keeps up with it.
 */
export function startPlate(plate: HTMLElement): () => void {
  let lens: Lens | null = null;
  let frame = 0;
  let shapes: { word: HTMLElement; shape: WordShape }[] = [];
  let settled = 0;
  const asked = lightAsked();

  function measure() {
    const box = plate.getBoundingClientRect();

    shapes = [];
    plate.querySelectorAll<HTMLElement>(".word").forEach((word) => {
      const shape = readWord(word, box);

      if (shape) shapes.push({ word, shape });
    });
  }

  function film(open: number): { world: Film; slot: Film | null } {
    const hour = plate.dataset.hour ?? "layl";
    const id = plate.dataset.plate ?? "horizon";
    const first = shapes[0]?.shape;
    const horizon = first ? (first.base - first.thick * 0.33) / Math.max(1, plate.clientHeight) : 0.6;
    const sky: Film = { kind: "sky", at: asked ?? plateOf(hour), horizon };
    const real = plate.dataset.picture as PictureId | undefined;

    if (real) return { world: sky, slot: { kind: "picture", id: real, hour, built: open, horizon } };

    const scene: Film | null = lens?.has(id) ? { kind: "scene", id, hour, built: plate.dataset.aperture ? open : 1, day: 0, horizon } : null;

    return plate.dataset.aperture ? { world: sky, slot: scene } : { world: scene ?? sky, slot: null };
  }

  function draw() {
    frame = 0;

    if (!lens) return;

    let moving = false;
    const kind = plate.dataset.aperture as ApertureKind | undefined;
    const bodies: Body[] = shapes.map(({ word, shape }) => {
      const s = parseFloat(getComputedStyle(word).getPropertyValue("--s"));
      const at = Number.isFinite(s) ? s : 1;

      if (at < 0.9995) moving = true;

      return { shape, s: at, swell: 1 };
    });
    const open = bodies[0]?.s ?? 1;
    const { world, slot } = film(open);

    if (kind && bodies[0]) {
      const say = plate.querySelector<HTMLElement>("[data-foot], .say");
      const from = plate.getBoundingClientRect();
      const foot = say ? say.getBoundingClientRect().top - from.top - 18 : from.height * 0.86;
      const pad = from.width < 641 ? 14 : 40;
      const room = { x: pad, y: 84, width: from.width - pad * 2, height: Math.max(120, foot - 84) };

      Object.assign(bodies[0], { aperture: shapeOf(kind, room, bodies[0].shape.base, from.height > from.width), open, through: 0 });
    }

    lens.update({ world, slot, bodies, frame: bodies[0]?.aperture, labels: plate.querySelector<HTMLElement>("[data-labels]") });

    // A word waiting to come into view starts later: look again for a while.
    if (moving && performance.now() - settled < 4000) wake();
  }

  function wake() {
    if (!frame) frame = window.requestAnimationFrame(draw);
  }

  const onLens = (event: Event) => {
    lens = (event as LensEvent).detail;
    refresh();
  };
  const refresh = () => {
    settled = performance.now();
    measure();
    lens?.resize();
    onScroll();
    wake();
  };
  /** The page's sheet slides over a plate that stays pinned: nothing is drawn under it. */
  const onScroll = () => {
    const sheet = plate.nextElementSibling;

    lens?.cover(Boolean(sheet) && sheet!.getBoundingClientRect().top <= 0);
  };
  const size = new ResizeObserver(refresh);
  const seen = new MutationObserver(refresh);

  plate.addEventListener(LENS_EVENT, onLens);
  window.addEventListener("scroll", onScroll, { passive: true });
  size.observe(plate);
  seen.observe(plate, { attributes: true, attributeFilter: ["data-seen", "data-hour"] });
  document.fonts?.ready.then(refresh);

  return () => {
    window.cancelAnimationFrame(frame);
    plate.removeEventListener(LENS_EVENT, onLens);
    window.removeEventListener("scroll", onScroll);
    size.disconnect();
    seen.disconnect();
    lens = null;
  };
}
