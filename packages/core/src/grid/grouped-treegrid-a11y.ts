export interface GridGroupA11yNode {
  readonly key: string;
  readonly level: number;
  readonly expanded: boolean;
  readonly setSize: number;
  readonly posInSet: number;
}

export interface GridGroupA11yOptions {
  readonly politeness?: 'polite' | 'assertive' | 'off';
  readonly messages?: Readonly<Record<string, string>>;
}

export const gridGroupA11yMessages: Readonly<Record<string, string>> = {
  expanded: 'Group {key} expanded',
  collapsed: 'Group {key} collapsed',
};

/** ARIA attributes for a group row in a treegrid. */
export function gridGroupRowAria(
  node: GridGroupA11yNode,
): Record<string, string> {
  return {
    role: 'row',
    'aria-level': String(node.level),
    'aria-expanded': String(node.expanded),
    'aria-setsize': String(node.setSize),
    'aria-posinset': String(node.posInSet),
  };
}

/** Localizable announcement text built from resource keys. */
export function gridGroupAnnouncement(
  key: string,
  expanded: boolean,
  opts: GridGroupA11yOptions = {},
): string {
  const catalog = { ...gridGroupA11yMessages, ...opts.messages };
  return (catalog[expanded ? 'expanded' : 'collapsed'] ?? '').replace(
    '{key}',
    key,
  );
}

/** Documented keyboard equivalents for pointer actions. */
export const gridGroupKeyboardMap: Readonly<Record<string, string>> = {
  'click-toggle': 'Enter or Space on a group row',
  'dblclick-expand': 'ArrowRight expands, ArrowLeft collapses',
  'drag-regroup': 'Ctrl+Shift+ArrowUp/ArrowDown',
};
