import type { WarAccordion } from './war-accordion.js';

export interface WarAccordionAriaEntry {
  value: string;
  expanded: boolean;
  disabled: boolean;
  hasControls: boolean;
  panelHidden: boolean;
  level: string | null;
}

/** ARIA state snapshot used to compare accordions rendered through different adapters. */
export function snapshotAccordionAria(
  accordion: WarAccordion,
): WarAccordionAriaEntry[] {
  return accordion.getItems().map((item) => {
    const trigger = item.shadowRoot?.querySelector('[part=trigger]');
    const panel = item.shadowRoot?.querySelector('.panel');
    return {
      value: item.value,
      expanded: trigger?.getAttribute('aria-expanded') === 'true',
      disabled: item.disabled,
      hasControls: !!trigger?.getAttribute('aria-controls'),
      panelHidden: panel?.hasAttribute('hidden') ?? true,
      level:
        item.shadowRoot
          ?.querySelector('.heading')
          ?.getAttribute('aria-level') ?? null,
    };
  });
}

/** Returns the differences between two snapshots; an empty list means parity. */
export function diffAccordionAria(
  a: readonly WarAccordionAriaEntry[],
  b: readonly WarAccordionAriaEntry[],
): string[] {
  const out: string[] = [];
  if (a.length !== b.length) out.push(`item count ${a.length} vs ${b.length}`);
  a.forEach((entry, index) => {
    const other = b[index];
    if (!other) return;
    for (const key of Object.keys(entry) as Array<keyof WarAccordionAriaEntry>)
      if (entry[key] !== other[key])
        out.push(
          `${entry.value}.${key}: ${String(entry[key])} vs ${String(other[key])}`,
        );
  });
  return out;
}
