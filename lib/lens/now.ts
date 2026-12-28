import { phaseAt } from "@/lib/city/day";
import { plateFromDay, PLATES, type PlateHour } from "@/lib/lens/palette";

/**
 * The light asked for in the address: `?light=maghrib`, or `?light=0.7` for a
 * phase of lib/city/day. It is for looking at every hour without waiting for
 * the sun. Null when there is none.
 */
export function lightAsked(search: string = window.location.search): number | null {
  const asked = new URLSearchParams(search).get("light");

  if (!asked) return null;

  const hour = PLATES.indexOf(asked as PlateHour);
  const phase = Number(asked);

  return hour >= 0 ? hour : phase >= 0 && phase <= 1 ? plateFromDay(phase) : null;
}

/** The light over Riyadh now, as a point on the ring of plates, unless another was asked for. */
export const lightNow = (): number => lightAsked() ?? plateFromDay(phaseAt(new Date()));
