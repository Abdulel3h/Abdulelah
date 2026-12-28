/**
 * The line answers a touch like a string: it bends where it is crossed, up to
 * 14px, and rings itself still within 900ms. Its ends are held by the letters,
 * so the word never comes apart.
 */

const DEPTH = 14;
const ROOM = 16;
const RING = 900;
const BEATS = 7.5;
const POINTS = 28;
/** A finger does not land on a line; it lands near one. */
const REACH = 24;

type Ringing = { line: HTMLElement; at: number; depth: number; since: number; width: number; thick: number };

/** How far the string is from rest, `at` where it was plucked and `x` along it, both from 0 to 1. */
export function bend(x: number, at: number, depth: number, ms: number) {
  if (ms >= RING || x <= 0 || x >= 1) return 0;

  const plucked = Math.sin((Math.PI / 2) * (x < at ? x / at : (1 - x) / (1 - at)));
  // It starts bent at the finger and settles into one even wave.
  const settle = Math.min(1, ms / 260);
  const shape = plucked + (Math.sin(Math.PI * x) - plucked) * settle;
  const still = (1 - ms / RING) * Math.exp(-ms / 260);

  return depth * shape * still * Math.cos((ms / 1000) * BEATS * 2 * Math.PI);
}

function draw({ line, at, depth, since, width, thick }: Ringing, now: number) {
  const top: string[] = [];
  const bottom: string[] = [];

  for (let point = 0; point <= POINTS; point += 1) {
    const x = point / POINTS;
    const y = ROOM + bend(x, at, depth, now - since);

    top.push(`${(x * width).toFixed(1)}px ${y.toFixed(2)}px`);
    bottom.unshift(`${(x * width).toFixed(1)}px ${(y + thick).toFixed(2)}px`);
  }

  line.style.insetBlock = `${-ROOM}px`;
  line.style.clipPath = `polygon(${top.concat(bottom).join(",")})`;
}

function rest({ line }: Ringing) {
  line.style.removeProperty("inset-block");
  line.style.removeProperty("clip-path");
}

export function listenToLines() {
  const root = document.documentElement;
  let ringing: Ringing[] = [];
  let frame = 0;
  let last: { x: number; y: number; time: number } | null = null;

  function tick(now: number) {
    ringing = ringing.filter((string) => {
      if (now - string.since < RING && string.line.isConnected) {
        draw(string, now);
        return true;
      }

      rest(string);
      return false;
    });
    frame = ringing.length ? window.requestAnimationFrame(tick) : 0;
  }

  /** Every solid line on screen that a point, or the way it moved, touches. */
  function touch(x: number, from: number, to: number, depth: number) {
    if (!root.hasAttribute("data-motion") || root.hasAttribute("data-paused") || root.hasAttribute("data-asking")) return;

    document.querySelectorAll<HTMLElement>(".word:not(.word-hollow) .line").forEach((line) => {
      const chapter = line.closest(".chapter");

      if ((chapter && !chapter.hasAttribute("data-live")) || line.closest("[data-state]") || ringing.some((string) => string.line === line)) return;

      const { left, right, top, bottom, width, height } = line.getBoundingClientRect();

      if (width < 90 || height < 3 || x < left || x > right || Math.max(from, to) < top || Math.min(from, to) > bottom) return;
      if (window.getComputedStyle(line, "::after").content !== "none") return;

      ringing.push({ line, at: Math.min(0.94, Math.max(0.06, (x - left) / width)), depth, since: performance.now(), width, thick: height });
    });

    if (ringing.length && !frame) frame = window.requestAnimationFrame(tick);
  }

  function onMove(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;

    const before = last;
    const { clientX: x, clientY: y, timeStamp: time } = event;

    last = { x, y, time };

    if (!before || y === before.y || time - before.time > 120) return;

    const speed = (y - before.y) / Math.max(4, time - before.time);

    touch(x, before.y, y, Math.sign(speed) * Math.min(DEPTH, 5 + Math.abs(speed) * 7));
  }

  function onDown(event: PointerEvent) {
    if (event.pointerType !== "mouse") touch(event.clientX, event.clientY - REACH, event.clientY + REACH, DEPTH);
  }

  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });

  return () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onDown);
    window.cancelAnimationFrame(frame);
    ringing.forEach(rest);
  };
}
