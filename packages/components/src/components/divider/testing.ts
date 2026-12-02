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
