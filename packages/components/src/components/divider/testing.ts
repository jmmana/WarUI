import type { WarDivider } from './war-divider.js';

/** Plain snapshot of a divider for tests; reads only, sends nothing. */
export interface WarDividerSnapshot {
  role: string | null;
  decorative: boolean;
  orientation: string;
  label: string;
  state: string[];
  expanded: boolean;
  hidden: boolean;
}

/** Name, position and size of every rendered item, as assistive technology sees them. */
export function inspectItems(divider: WarDivider): {
  name: string | null;
  position: number;
  size: number;
}[] {
  return [...(divider.shadowRoot?.querySelectorAll('[part="item"]') ?? [])].map(
    (item) => ({
      name: item.getAttribute('aria-label'),
      position: Number(item.getAttribute('aria-posinset')),
      size: Number(item.getAttribute('aria-setsize')),
    }),
  );
}

/** Returns the observable state of a divider for assertions and debug views. */
export function inspectDivider(divider: WarDivider): WarDividerSnapshot {
  const text =
    divider.shadowRoot?.querySelector('[part="text"], [part="label"]')
      ?.textContent ?? '';
  return {
    role: divider.getAttribute('role'),
    decorative: divider.decorative,
    orientation: divider.resolvedOrientation,
    label: text.trim(),
    state: (divider.getAttribute('data-state') ?? '')
      .split(' ')
      .filter(Boolean),
    expanded: divider.expanded,
    hidden: divider.hasAttribute('data-empty-neighbour'),
  };
}
