export interface GridScopeNode {
  readonly theme?: string;
  readonly density?: string;
  readonly parent?: GridScopeNode;
}

/** The nearest ancestor value wins; an explicit option beats any ancestor. */
export function gridResolveScope(
  node: GridScopeNode,
  explicit: { theme?: string; density?: string } = {},
): { theme: string; density: string } {
  const find = (key: 'theme' | 'density'): string => {
    const e = explicit[key];
    if (e) return e;
    for (let n: GridScopeNode | undefined = node; n; n = n.parent) {
      const v = n[key];
      if (v) return v;
    }
    return key === 'theme' ? 'light' : 'comfortable';
  };
  return { theme: find('theme'), density: find('density') };
}

/** Popups use the scope of the grid that opened them, even when portalled to the body. */
export function gridPopupScopeAttributes(
  grid: GridScopeNode,
  explicit: { theme?: string; density?: string } = {},
): Record<string, string> {
  const s = gridResolveScope(grid, explicit);
  return { 'data-war-theme': s.theme, 'data-war-density': s.density };
}
