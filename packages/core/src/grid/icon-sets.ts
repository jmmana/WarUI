export const gridIconNames = [
  'sortAsc',
  'sortDesc',
  'filter',
  'menu',
  'expand',
  'collapse',
  'dragHandle',
  'checkboxChecked',
  'checkboxIndeterminate',
] as const;
export type GridIconName = (typeof gridIconNames)[number];

export interface GridIconSet {
  readonly name: string;
  readonly icons: Partial<Record<GridIconName, string>>;
  readonly trusted?: boolean;
}

export const gridDefaultIcons: Record<GridIconName, string> = {
  sortAsc: '<path d="M4 10l4-4 4 4"/>',
  sortDesc: '<path d="M4 6l4 4 4-4"/>',
  filter: '<path d="M2 3h12l-5 6v4l-2 1V9z"/>',
  menu: '<path d="M2 4h12M2 8h12M2 12h12"/>',
  expand: '<path d="M6 4l4 4-4 4"/>',
  collapse: '<path d="M4 6l4 4 4-4"/>',
  dragHandle: '<path d="M5 3h2M9 3h2M5 8h2M9 8h2M5 13h2M9 13h2"/>',
  checkboxChecked: '<path d="M3 8l3 3 7-7"/>',
  checkboxIndeterminate: '<path d="M3 8h10"/>',
};

const gridIconSets = new Map<string, GridIconSet>();

/** Sanitizes untrusted SVG strings by dropping scripts, event handlers and external references. */
export function gridSanitizeSvg(svg: string): string {
  return svg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\s(?:xlink:)?href="[^"]*"/gi, '');
}

export function gridRegisterIconSet(set: GridIconSet): void {
  gridIconSets.set(set.name, set);
}

/** Resolves an icon; unknown names fall back to the default and report a dev warning. */
export function gridResolveIcon(
  name: string,
  setName?: string,
): { markup: string; warning?: string; attrs: Record<string, string> } {
  const attrs = { fill: 'none', stroke: 'currentColor', 'aria-hidden': 'true' };
  const set = setName ? gridIconSets.get(setName) : undefined;
  const custom = set?.icons[name as GridIconName];
  if (custom)
    return { markup: set?.trusted ? custom : gridSanitizeSvg(custom), attrs };
  if (name in gridDefaultIcons)
    return { markup: gridDefaultIcons[name as GridIconName], attrs };
  return {
    markup: gridDefaultIcons.menu,
    warning: `Unknown icon "${name}"; using default`,
    attrs,
  };
}
