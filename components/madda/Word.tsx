import type { CSSProperties, ReactNode } from "react";
import type { Locale } from "@/lib/i18n/config";
import { wordShape, type WordKey } from "@/lib/madda/words";
import { cn } from "@/lib/utils";

/** Share of the stage the word's own letters take, and where its baseline sits as a share of the panel. */
export type WordSize = { k: [wide: number, tall: number]; base: [wide: number, tall: number] };

/**
 * The word that stretches: two halves with one line between them.
 *
 * What the server sends is the stretched word, laid out by CSS alone. The
 * custom property `--s` (0 at rest, 1 stretched) is the only thing motion ever
 * touches. The halves are drawn, not read: give the section a real heading.
 *
 * `children` live on the stage, the space the line opens; `over` spans the
 * whole word, for scenes that need the full width of a phone.
 */
export function Word({
  word,
  locale,
  size,
  hollow = false,
  className,
  children,
  over
}: {
  word: WordKey;
  locale: Locale;
  size?: WordSize;
  /** Drawn as an outline: designed, not built. */
  hollow?: boolean;
  className?: string;
  children?: ReactNode;
  over?: ReactNode;
}) {
  const shape = wordShape(word, locale);
  const style = {
    "--em-a": shape.first,
    "--em-b": shape.second,
    "--ms": shape.meetStart,
    "--me": shape.meetEnd,
    "--overlap": shape.overlap,
    "--line": shape.line,
    ...(size
      ? { "--k-wide": size.k[0], "--k-tall": size.k[1], "--base-wide": size.base[0], "--base-tall": size.base[1] }
      : null)
  } as CSSProperties;

  return (
    <div className={cn("word", hollow && "word-hollow", className)} style={style} data-word={word}>
      <span className="half half-a" aria-hidden="true" lang={locale} data-t={shape.start}>
        {shape.start}
      </span>
      <div className="stage">
        <span className="line" aria-hidden="true" data-line="" />
        {children}
      </div>
      {shape.end ? (
        <span className="half half-b" aria-hidden="true" lang={locale} data-t={shape.end}>
          {shape.end}
        </span>
      ) : null}
      {over}
    </div>
  );
}
