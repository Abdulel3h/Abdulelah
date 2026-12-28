"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Glass } from "@/components/glass/Glass";
import { useI18n } from "@/components/i18n/LocaleProvider";
import { Icon } from "@/components/madda/icons";
import { otherLocale, splitLocalePath, switchLocaleHref } from "@/lib/i18n/config";
import type { MaddaCopy } from "@/lib/i18n/experience/madda";
import { glassOver } from "@/lib/madda/hours";
import { MOTION_EVENT, SPOT_EVENT } from "@/lib/madda/reel";
import { openSearch } from "@/lib/ui-events";

const ITEMS = [
  { key: "work", href: "/projects" },
  { key: "about", href: "/about" },
  { key: "resume", href: "/resume" },
  { key: "contact", href: "/contact" }
] as const;

type Spot = "" | (typeof ITEMS)[number]["key"];

const PAUSED = "madda.paused";
const BECKONED = "madda.beckoned";
/** The bar's own middle: whatever hour passes under it lends it its ink. */
const PROBE = 46;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function onPause(change: () => void) {
  window.addEventListener(MOTION_EVENT, change);
  return () => window.removeEventListener(MOTION_EVENT, change);
}

function spotOf(path: string): Spot {
  return ITEMS.find(({ href }) => path === href || path.startsWith(`${href}/`))?.key ?? "";
}

/** One edge of the glass: `cut` is the bevel, `line` the crisp light on it, `fall` how far its shadow reaches. */
function Edge({ id, cut, line, fall, hollow = false, flat = false }: { id: string; cut: number; line: number; fall: number; hollow?: boolean; flat?: boolean }) {
  return (
    <filter id={id} x="-15%" y={flat ? "-150%" : "-15%"} width="130%" height={flat ? "480%" : "145%"} colorInterpolationFilters="sRGB">
      {/* The bevel: what is left of the shape when its face is taken out of it. */}
      <feMorphology in="SourceAlpha" operator="erode" radius={cut} result="inner" />
      <feGaussianBlur in="inner" stdDeviation={cut * 0.35} result="face" />
      <feComposite in="SourceAlpha" in2="face" operator="out" result="ring" />
      <feFlood floodColor="#ffffff" floodOpacity={0.2} />
      <feComposite in2="ring" operator="in" result="bevel" />
      {/* Light that entered on the sunny side gathers, softly, on the other. */}
      <feOffset in="SourceAlpha" dx={-cut} dy={-cut * 1.7} result="away" />
      <feGaussianBlur in="away" stdDeviation={cut} result="away-soft" />
      <feComposite in="SourceAlpha" in2="away-soft" operator="out" result="pool" />
      <feFlood floodColor="#ffffff" floodOpacity={hollow ? 0.1 : 0.24} />
      <feComposite in2="pool" operator="in" result="pooled" />
      {/* The rim that faces the sun, and the one that does not. */}
      <feOffset in="SourceAlpha" dx={line * 0.6} dy={line} result="down" />
      <feComposite in="SourceAlpha" in2="down" operator="out" result="near" />
      <feFlood floodColor="#ffffff" floodOpacity="0.95" />
      <feComposite in2="near" operator="in" result="lit" />
      <feOffset in="SourceAlpha" dx={-line * 0.6} dy={-line * 0.8} result="up" />
      <feComposite in="SourceAlpha" in2="up" operator="out" result="far" />
      <feFlood floodColor={hollow ? "#c9d6ff" : "#0a1228"} floodOpacity={0.55} />
      <feComposite in2="far" operator="in" result="unlit" />
      {/* The shadow it leaves on the haze, outside the glass only. */}
      <feGaussianBlur in="SourceAlpha" stdDeviation={fall} result="spread" />
      <feOffset in="spread" dy={fall * 0.8} result="fallen" />
      <feComposite in="fallen" in2="SourceAlpha" operator="out" result="outside" />
      <feFlood floodColor="#0a1228" floodOpacity={hollow ? 0.1 : 0.24} />
      <feComposite in2="outside" operator="in" result="shadow" />
      <feMerge>
        <feMergeNode in="shadow" />
        {hollow ? null : <feMergeNode in="SourceGraphic" />}
        <feMergeNode in="pooled" />
        <feMergeNode in="bevel" />
        <feMergeNode in="unlit" />
        <feMergeNode in="lit" />
      </feMerge>
    </filter>
  );
}

/**
 * The cut edge of the letters (app/madda.css, "the glass"). It is worked out
 * from the joined shape of the word, never from the outline of one letter, so
 * Arabic joins stay whole.
 */
const GlassEdges = () => (
  <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
    {[false, true].map((flat) => {
      // The line is so thin that its shadow needs more room than a letter's does.
      const end = flat ? "-line" : "";

      return (
        <g key={end}>
          <Edge id={`glass-word${end}`} cut={3} line={1.5} fall={8} flat={flat} />
          <Edge id={`glass-small${end}`} cut={1.6} line={1} fall={4} flat={flat} />
          <Edge id={`glass-hollow${end}`} cut={2.6} line={1.4} fall={6} hollow flat={flat} />
        </g>
      );
    })}
  </svg>
);

/**
 * Everything that floats: the mark, whose line is the reading progress; the
 * capsule of pages; and the tools. On a phone the capsule and «اسأل» sit under
 * the thumb, and the capsule draws in while reading down.
 */
export function Bar({ copy }: { copy: MaddaCopy["bar"] }) {
  const { locale, href } = useI18n();
  const pathname = usePathname() ?? "/";
  const { path } = splitLocalePath(pathname);
  const page = spotOf(path);
  const [chapter, setChapter] = useState<Spot>("");
  // On the home, the capsule follows the chapter on stage.
  const spot = path === "/" ? chapter : page;
  const paused = useSyncExternalStore(
    onPause,
    () => document.documentElement.hasAttribute("data-paused"),
    () => false
  );
  const nav = useRef<HTMLElement | null>(null);
  const line = useRef<HTMLSpanElement | null>(null);
  const [pill, setPill] = useState<{ left: number; right: number; to: "left" | "right" } | null>(null);
  const other = otherLocale(locale);

  useEffect(() => {
    const onSpot = (event: Event) => setChapter((event as CustomEvent<Spot>).detail);

    window.addEventListener(SPOT_EVENT, onSpot);
    return () => window.removeEventListener(SPOT_EVENT, onSpot);
  }, []);

  const place = useCallback(() => {
    const holder = nav.current?.querySelector<HTMLElement>(".nav");
    const link = holder?.querySelector<HTMLElement>("[data-on]");

    if (!holder || !link || window.matchMedia("(max-width: 760px)").matches) return setPill(null);

    const left = link.offsetLeft;
    const right = holder.clientWidth - left - link.offsetWidth;

    setPill((before) => ({ left, right, to: before && left < before.left ? "left" : "right" }));
  }, []);

  useIsoLayoutEffect(place, [place, spot, locale]);

  useEffect(() => {
    window.addEventListener("resize", place);
    document.fonts?.ready.then(place);
    return () => window.removeEventListener("resize", place);
  }, [place]);

  // How far the page has been read, whether the capsule draws in, and which
  // hour is passing under the bar.
  useEffect(() => {
    const root = document.documentElement;
    let last = window.scrollY;
    let frame = 0;

    const read = () => {
      frame = 0;

      const y = window.scrollY;
      const reach = root.scrollHeight - window.innerHeight;

      line.current?.style.setProperty("--read", reach > 0 ? Math.min(1, Math.max(0, y / reach)).toFixed(4) : "0");

      if (Math.abs(y - last) > 10) {
        root.toggleAttribute("data-tucked", y > last && y > 160);
        last = y;
      }

      if (document.querySelector("[data-running]")) return;

      let now: string | undefined;
      let edge = false;

      document.querySelectorAll<HTMLElement>("#main-content [data-hour], .closing[data-hour]").forEach((element) => {
        const { top, bottom, width } = element.getBoundingClientRect();

        // A strip or a chip in its own hour, inside a page, does not colour the bar.
        if (top > PROBE || bottom <= PROBE || width < root.clientWidth * 0.98) return;

        now = element.dataset.hour;
        edge = element.hasAttribute("data-edge");
      });

      if (!now) return;

      root.toggleAttribute("data-edge", edge && y > 8);

      root.dataset.now = now;
      root.dataset.glass = glassOver(now);
    };
    const ask = () => {
      if (!frame) frame = window.requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [pathname]);

  // Once per visit, if nobody has scrolled: the mark's line moves and rests.
  useEffect(() => {
    const root = document.documentElement;

    if (path !== "/" || !root.hasAttribute("data-motion")) return;

    try {
      if (window.sessionStorage.getItem(BECKONED)) return;
    } catch {
      return;
    }

    const timer = window.setTimeout(() => {
      if (window.scrollY > 40) return;

      window.sessionStorage.setItem(BECKONED, "1");
      root.dataset.beckon = "";
      window.setTimeout(() => delete root.dataset.beckon, 1600);
    }, 2600);

    return () => window.clearTimeout(timer);
  }, [path]);

  function toggle() {
    const next = !paused;

    document.documentElement.toggleAttribute("data-paused", next);

    try {
      if (next) window.localStorage.setItem(PAUSED, "1");
      else window.localStorage.removeItem(PAUSED);
    } catch {
      // Private windows may refuse storage: the switch still works on this page.
    }

    window.dispatchEvent(new Event(MOTION_EVENT));
  }

  const ask = (event: React.MouseEvent<HTMLButtonElement>) => openSearch({ returnFocusTo: event.currentTarget });
  const languageHref = switchLocaleHref(pathname, other);

  return (
    <>
    <GlassEdges />
    <header className="bar" ref={nav}>
      <Link href={href("/")} className="mark" aria-label={copy.home}>
        <span className="mark-letter" lang="ar" aria-hidden="true">
          عـ
        </span>
        <span ref={line} className="mark-line" aria-hidden="true" />
      </Link>

      <Glass as="nav" className="nav" aria-label={copy.nav} data-ready={pill ? "" : undefined}>
        {pill ? <span className="pill" data-to={pill.to} style={{ left: pill.left, right: pill.right }} aria-hidden="true" /> : null}
        {ITEMS.map((item) => (
          <Link
            key={item.key}
            href={href(item.href)}
            aria-current={page === item.key ? (path === item.href ? "page" : "true") : undefined}
            data-on={spot === item.key ? "" : undefined}
          >
            {copy[item.key]}
          </Link>
        ))}
      </Glass>

      <Glass className="tools">
        <button type="button" className="pause icon-only" onClick={toggle} aria-pressed={paused} aria-label={copy.pause}>
          <span className="still-on">
            <Icon name="pause" />
          </span>
          <span className="still-off">
            <Icon name="play" />
          </span>
        </button>
        {/* A full load: the direction, the fonts and the stage all start afresh. */}
        <a
          href={languageHref}
          hrefLang={other}
          lang={other}
          aria-label={copy.languageAria}
          onClick={(event) => {
            const at = document.documentElement.dataset.at;

            if (at && at !== "top") event.currentTarget.href = `${languageHref}#${at}`;
          }}
        >
          {copy.language}
        </a>
        <button type="button" className="ask-wide" onClick={ask} aria-haspopup="dialog" aria-label={copy.askAria}>
          <Icon name="ask" />
          {copy.ask}
        </button>
      </Glass>

      <Glass className="ask-phone">
        <button type="button" onClick={ask} aria-haspopup="dialog" aria-label={copy.askAria}>
          <Icon name="ask" />
        </button>
      </Glass>
    </header>
    </>
  );
}
