/** Shadow-root-safe DOM helpers (CHAT-A13-F01, CHAT-A11-F06). Never read `document.activeElement`. */

/** Innermost focused element, following open shadow roots from `root`. */
export function deepActiveElement(
  root: Document | ShadowRoot,
): Element | null {
  let active = root.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}

/** True when `host` is on the event path, whatever shadow roots lie between. */
export function eventIsInside(event: Event, host: Node): boolean {
  return event.composedPath().includes(host);
}

/** The root a node belongs to (document or a shadow root), for focus and popover lookups. */
export function rootOf(node: Node): Document | ShadowRoot {
  const root = node.getRootNode();
  return root as Document | ShadowRoot;
}

/** Finds every match of `selector` in `root`, descending into open shadow roots. */
export function deepQueryAll<T extends Element = Element>(
  root: ParentNode,
  selector: string,
): T[] {
  const found: T[] = [];
  const walk = (node: ParentNode) => {
    found.push(...node.querySelectorAll<T>(selector));
    for (const el of node.querySelectorAll('*'))
      if (el.shadowRoot) walk(el.shadowRoot);
  };
  walk(root);
  if ('shadowRoot' in root && (root as Element).shadowRoot)
    walk((root as Element).shadowRoot!);
  return [...new Set(found)];
}
