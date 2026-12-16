/** Nearest ancestor with an explicit `dir` of `ltr` or `rtl` (crossing shadow roots). */
export function inheritedDirection(element: Element): 'ltr' | 'rtl' | undefined {
  let node: Element | null =
    element.parentElement ??
    (element.getRootNode() as ShadowRoot).host ??
    null;
  while (node) {
    const dir = node.getAttribute('dir')?.trim().toLowerCase();
    if (dir === 'ltr' || dir === 'rtl') return dir;
    if (dir === 'auto') return undefined;
    node =
      node.parentElement ?? (node.getRootNode() as ShadowRoot).host ?? null;
  }
  return undefined;
}
