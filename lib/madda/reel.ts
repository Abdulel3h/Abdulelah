import type { Body, Film, Lens } from "@/lib/lens";
import { shapeOf, type Aperture, type ApertureKind } from "@/lib/lens/aperture";
import { LENS_EVENT, type LensEvent } from "@/lib/lens/events";
import type { PictureId } from "@/lib/lens/pictures";
import { readWord, type WordShape } from "@/lib/lens/geometry";
import { lightAsked, lightNow } from "@/lib/lens/now";
import { nearest, onwards, plateOf } from "@/lib/lens/palette";
import { glassOver, type Hour } from "@/lib/madda/hours";
import { clamp, follow, lerp, seg, smooth } from "@/lib/madda/motion";
import { beatAt, chapterAt, CUE_EVENT, handAt, PHASES, REST, spans, type Beat, type Span } from "@/lib/madda/reel-plan";

/**
 * The home's one stage. Scrolling is always the browser's own; this follows it
 * and decides, for the chapter on stage and the one coming after it, how far
 * the word has stretched (`--s`), its line opened (`--b`) and the opening taken
 * the frame (`--o`). CSS moves the page by those; the lens, when it runs, is
 * told the same and draws the picture.
 */

const TALL = "(max-width: 900px) and (orientation: portrait), (max-width: 640px)";
const HIDDEN = "inset(50%)";

export const SPOT_EVENT = "madda:spot";
export const MOTION_EVENT = "madda:motion";

type Part = {
  element: HTMLElement;
  hour: Hour;
  words: WordShape[];
  aperture: Aperture | null;
  /** The horizon's height, a share of the stage. */
  horizon: number;
  written: Record<string, string>;
};

/** Which item of the capsule a chapter belongs to. */
const spotOf = (id: string) => (id === "contact" ? "contact" : id === "top" ? "" : "work");

export function startReel(root: HTMLElement): () => void {
  const html = document.documentElement;
  const stage = root.querySelector<HTMLElement>("[data-reel-stage]");

  if (!stage) return () => undefined;

  const parts: Part[] = Array.from(stage.querySelectorAll<HTMLElement>("[data-chapter]")).map((element) => ({
    element,
    hour: element.dataset.hour as Hour,
    words: [],
    aperture: null,
    horizon: 0.6,
    written: {}
  }));
  const ending = parts.length - 1;
  const lastWord = parts[ending].element.querySelector<HTMLElement>(".word");
  const tall = window.matchMedia(TALL);

  let lens: Lens | null = null;
  let list: Span[] = [];
  let top = 0;
  let unit = 1;
  let shown = 0;
  let last = 0;
  let frame = 0;
  let current = -1;
  let behind = "";
  // An address that asks for a light is read once.
  const asked = lightAsked();
  let now = asked ?? lightNow();
  /** The last word opens by itself: how far it has got. */
  let landed = 0;

  const write = (part: Part, name: string, value: string) => {
    if (part.written[name] === value) return;

    part.written[name] = value;
    part.element.style.setProperty(name, value);
  };
  const flag = (part: Part, name: string, on: boolean) => {
    if (on !== part.element.hasAttribute(name)) part.element.toggleAttribute(name, on);
  };
  const target = () => clamp((window.scrollY - top) / unit, 0, list[list.length - 1].start);

  function measure() {
    const kept = list.length ? chapterAt(list, target()) : null;
    const inside = window.scrollY > top + 4;

    list = spans(parts.map(({ element }) => Number(tall.matches ? element.dataset.tall : element.dataset.wide)));

    const box = stage!.getBoundingClientRect();

    top = root.getBoundingClientRect().top + window.scrollY;
    unit = Math.max(1, (root.offsetHeight - stage!.offsetHeight) / list[ending].start);
    parts.forEach((part) => {
      part.words = Array.from(part.element.querySelectorAll<HTMLElement>(".word"))
        .map((word) => readWord(word, box))
        .filter((shape): shape is WordShape => shape !== null);

      const ground = part.words[part.words.length - 1];

      if (!ground) return;

      // The horizon runs through the lower part of the line.
      part.horizon = (ground.base - ground.thick * 0.33) / box.height;

      const kind = part.element.dataset.aperture as ApertureKind | undefined;

      if (!kind) return;

      const say = part.element.querySelector<HTMLElement>(".say");
      const head = tall.matches ? 78 : 92;
      // offsetTop: the caption may be on its way in.
      const foot = say ? say.offsetTop - (tall.matches ? 14 : 20) : window.innerHeight * (tall.matches ? 0.8 : 0.9);
      const pad = tall.matches ? 14 : 48;

      part.aperture = shapeOf(
        kind,
        { x: pad, y: head, width: box.width - pad * 2, height: Math.max(120, foot - head) },
        ground.base - ground.thick / 2,
        tall.matches
      );
    });
    lens?.resize();

    // Turning a phone changes every length: stay where the reader was.
    if (kept && inside) {
      const span = list[kept.index];

      window.scrollTo({ top: top + (span.start + kept.phase * span.length) * unit, behavior: "instant" as ScrollBehavior });
      shown = target();
    }
  }

  /** The pictures of this chapter and the next are on their way before they are needed. */
  function fetchFor(index: number) {
    parts.slice(index, index + 2).forEach(({ element }) => {
      const id = element.dataset.picture as PictureId | undefined;

      if (id) lens?.near(id);
    });
  }

  function announce(index: number) {
    const { element } = parts[index];

    html.dataset.at = element.id;
    window.dispatchEvent(new CustomEvent<string>(SPOT_EVENT, { detail: spotOf(element.id) }));
  }

  /** The bar floats above the plate, so it takes its ink from the hour on it. */
  function light(name: string) {
    if (name === behind) return;

    behind = name;
    html.dataset.now = name;
    html.dataset.glass = glassOver(name);
  }

  /** Where the sky of a chapter stands: the first one runs from the light now to the morning. */
  const skyOf = (index: number, phase: number) =>
    index === 0 ? lerp(now, onwards(now, "sabah"), smooth(seg(phase, PHASES.open[0], PHASES.through[0] - 0.06))) : plateOf(parts[index].hour);

  function picture(index: number, phase: number, beat: Beat) {
    if (!lens) return;

    const part = parts[index];
    const next = parts[index + 1];
    const hand = handAt(beat.hand);
    const coming = beat.hand > 0 && Boolean(next);
    const id = part.element.dataset.scene;
    const sky: Film = { kind: "sky", at: skyOf(index, phase), horizon: part.horizon };
    const real = part.element.dataset.picture as PictureId | undefined;
    const scene: Film | null = real
      ? { kind: "picture", id: real, hour: part.hour, built: beat.open, horizon: part.horizon }
      : id && lens.has(id)
        ? {
            kind: "scene",
            id,
            hour: part.hour,
            cue: part.element.dataset.cue,
            built: beat.open,
            // Scrolling moves the sun, from the first shade to the last.
            day: clamp(seg(phase, PHASES.open[0], PHASES.hand[0]), 0.001, 1),
            horizon: part.horizon
          }
        : null;
    const bodies: Body[] = [];

    if (!coming) {
      part.words.forEach((shape) =>
        bodies.push({
          shape,
          s: index === ending ? landed : beat.stretch,
          swell: 1,
          aperture: part.aperture ?? undefined,
          open: beat.open,
          through: beat.through
        })
      );
    } else {
      // Words that never opened thin out where they stand.
      if (!part.aperture && beat.hand < 0.5) {
        part.words.forEach((shape) => bodies.push({ shape, s: beat.stretch, swell: 1 - smooth(seg(beat.hand, 0, 0.45)) }));
      }
      next.words.forEach((shape) => bodies.push({ shape, s: 0, swell: hand.swell }));
    }

    lens.update({
      world: coming ? { kind: "sky", at: skyOf(index + 1, 0), horizon: next.horizon } : sky,
      slot: scene ?? (coming ? sky : null),
      show: coming ? hand.show : 0,
      focus: part.aperture ? hand.focus : 0,
      bodies,
      frame: part.aperture,
      labels: part.element.querySelector<HTMLElement>("[data-labels]")
    });
  }

  function render() {
    const { index, phase } = chapterAt(list, shown);
    const beat = beatAt(phase, index === ending);

    if (index !== current) {
      current = index;
      announce(index);
      fetchFor(index);
    }

    // The first screen's own light, for its ink and its CSS sky.
    const first = nearest(lens ? skyOf(0, index === 0 ? phase : 1) : now);

    if (parts[0].element.dataset.hour !== first) parts[0].element.dataset.hour = first;

    parts.forEach((part, at) => {
      const here = at === index;
      const next = at === index + 1 && beat.hand > 0;

      flag(part, "data-live", here || next);

      if (!here && !next) {
        write(part, "clip-path", HIDDEN);
        flag(part, "data-open", false);
        if (at === ending) flag(part, "data-seen", false);

        return;
      }

      write(part, "clip-path", "none");
      write(part, "--in", here ? "1" : smooth(seg(beat.hand, 0.35, 1)).toFixed(3));
      if (at === ending) return flag(part, "data-seen", here || beat.hand > 0.97);

      write(part, "--s", here ? beat.stretch.toFixed(4) : "0");
      write(part, "--b", here ? beat.open.toFixed(4) : "0");
      write(part, "--o", here ? Math.max(beat.through, part.aperture ? 0 : seg(beat.hand, 0, 0.6)).toFixed(4) : "0");
      flag(part, "data-open", here && beat.open > 0.5 && beat.through < 0.3);
    });

    landed = index === ending && lastWord ? parseFloat(getComputedStyle(lastWord).getPropertyValue("--s")) || 0 : 0;
    picture(index, phase, beat);
    light(index === 0 ? first : parts[beat.hand > 0.5 ? index + 1 : index].hour);
  }

  function tick(at: number) {
    frame = 0;

    const seconds = Math.min(0.1, last ? (at - last) / 1000 : 0.016);
    const goal = target();

    last = at;
    // A jump is a cut, not a ride through every chapter in between.
    shown = Math.abs(goal - shown) > 2.4 ? goal : follow(shown, goal, seconds);
    if (Math.abs(goal - shown) < 0.0004) shown = goal;
    render();

    if (shown !== goal || (lens && current === ending && landed < 0.9995)) wake();
    else last = 0;
  }

  function wake() {
    if (!frame) frame = window.requestAnimationFrame(tick);
  }

  function settle(index: number, behavior: ScrollBehavior) {
    const span = list[index];
    const at = span.start + (index === 0 || index === ending ? 0 : REST * span.length);

    window.scrollTo({ top: Math.round(top + at * unit), behavior });
  }

  const find = (hash: string) => parts.findIndex(({ element }) => `#${element.id}` === decodeURIComponent(hash));

  function onHash() {
    const index = find(window.location.hash);

    if (index >= 0) settle(index, "instant" as ScrollBehavior);
  }

  /** Links inside the page, and the skip link, lead to a chapter at rest. */
  function onClick(event: MouseEvent) {
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[href*='#']");

    if (!link || link.origin !== window.location.origin || link.pathname !== window.location.pathname) return;

    const skip = link.classList.contains("skip");
    const index = skip ? 0 : find(link.hash);

    if (index < 0) return;

    event.preventDefault();
    if (!skip) window.history.pushState(null, "", link.hash);
    settle(index, "instant" as ScrollBehavior);
    parts[index].element.tabIndex = -1;
    parts[index].element.focus({ preventScroll: true });
  }

  /** Whatever takes the focus is brought on stage. */
  function onFocus(event: FocusEvent) {
    const index = parts.findIndex(({ element }) => element !== event.target && element.contains(event.target as Node));

    if (index < 0) return;

    const { index: at, phase } = chapterAt(list, target());

    if (at === index && (index === 0 ? phase < 0.2 : phase >= PHASES.open[0] + 0.2 && phase < PHASES.through[0] + 0.04)) return;
    settle(index, "instant" as ScrollBehavior);
  }

  function onLens(event: Event) {
    lens = (event as LensEvent).detail;

    if (lens) {
      const from = Math.max(0, current);
      const order = parts.slice(from).concat(parts.slice(0, from));

      measure();
      lens.prepare(
        order.reduce<WordShape[]>((all, part) => all.concat(part.words), []),
        order.map(({ element }) => element.dataset.scene ?? "").filter(Boolean)
      );
      fetchFor(from);
    }

    wake();
  }

  const observer = new ResizeObserver(() => {
    measure();
    wake();
  });
  const clock = window.setInterval(() => {
    now = asked ?? lightNow();
    wake();
  }, 60_000);

  root.dataset.running = "";
  measure();
  if (window.location.hash) onHash();
  shown = target();
  observer.observe(stage);
  document.fonts?.ready.then(() => {
    measure();
    wake();
  });
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("hashchange", onHash);
  window.addEventListener(MOTION_EVENT, wake);
  document.addEventListener("visibilitychange", wake);
  document.addEventListener("click", onClick);
  stage.addEventListener("focusin", onFocus);
  stage.addEventListener(LENS_EVENT, onLens);
  stage.addEventListener(CUE_EVENT, wake);
  wake();

  return () => {
    observer.disconnect();
    window.clearInterval(clock);
    window.cancelAnimationFrame(frame);
    window.removeEventListener("scroll", wake);
    window.removeEventListener("hashchange", onHash);
    window.removeEventListener(MOTION_EVENT, wake);
    document.removeEventListener("visibilitychange", wake);
    document.removeEventListener("click", onClick);
    stage.removeEventListener("focusin", onFocus);
    stage.removeEventListener(LENS_EVENT, onLens);
    stage.removeEventListener(CUE_EVENT, wake);
    delete html.dataset.at;
    delete html.dataset.now;
    delete html.dataset.glass;
    delete root.dataset.running;
  };
}
