/** Settings a toggle button inherits from its ancestors. */

/** Closest ancestor (crossing shadow roots) matching `selector`. @exception default-path */
export function getClosestAcross(
  start: Element,
  selector: string,
): Element | null {
  let node: Node | null = start;
  while (node) {
    if (node instanceof Element && node.matches(selector)) return node;
    node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
  }
  return null;
}

/** Density inherited from the nearest `[density]` ancestor. @exception default-path */
export function getInheritedDensity(el: Element): string | undefined {
  const found = el.parentNode
    ? getClosestAcross(el.parentElement ?? el, '[density]')
    : null;
  const value = found?.getAttribute('density');
  return value === 'compact' || value === 'spacious' ? value : undefined;
}
