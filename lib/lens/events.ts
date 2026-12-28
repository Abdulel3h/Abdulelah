import type { Lens } from "@/lib/lens";

/** The lens is ready, or gone (`null`): sent on the plate that holds its canvas. */
export const LENS_EVENT = "madda:lens";

export type LensEvent = CustomEvent<Lens | null>;
