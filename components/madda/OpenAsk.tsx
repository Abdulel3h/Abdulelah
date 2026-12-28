"use client";

import type { ReactNode } from "react";
import { Glass } from "@/components/glass/Glass";
import { Icon } from "@/components/madda/icons";
import { openSearch } from "@/lib/ui-events";

/** Opens «اسأل» from inside a page. */
export function OpenAsk({ children }: { children: ReactNode }) {
  return (
    <Glass as="span">
      <button type="button" className="btn btn-glass" aria-haspopup="dialog" onClick={(event) => openSearch({ returnFocusTo: event.currentTarget })}>
        <Icon name="ask" />
        {children}
      </button>
    </Glass>
  );
}
