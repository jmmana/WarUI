const watchers = new Map<Element, () => void>();
let observer: MutationObserver | undefined;

/** The element and its ancestors, crossing shadow roots. */
function chain(start: Element): Element[] {
  const elements: Element[] = [];
  let node: Node | null = start;
  while (node) {
    if (node.nodeType === 1) elements.push(node as Element);
    node = node.parentNode ?? (node as Partial<ShadowRoot>).host ?? null;
  }
  return elements;
}

/**
 * Value of the nearest `name` attribute that `accept` allows, looking at the
 * element itself (unless `includeSelf` is false) and then its ancestors.
 */
export function closestAttribute(
  start: Element,
  name: string,
  accept: (value: string) => boolean = () => true,
  includeSelf = true,
): string | undefined {
  for (const element of chain(start).slice(includeSelf ? 0 : 1)) {
    const value = element.getAttribute(name)?.trim();
    if (value && accept(value)) return value;
  }
  return undefined;
}

function rebuild(): void {
  observer?.disconnect();
  if (watchers.size === 0) {
    observer = undefined;
    return;
  }
  if (typeof MutationObserver !== 'function') return;
  observer ??= new MutationObserver(() => {
    for (const callback of [...watchers.values()]) callback();
  });
  const targets = new Set<Element>();
  for (const host of watchers.keys())
    for (const element of chain(host)) targets.add(element);
  for (const element of targets)
    observer.observe(element, {
      attributes: true,
      attributeFilter: ['lang', 'dir'],
    });
}

/**
 * Calls `callback` when `lang` or `dir` changes on the host or any ancestor.
 * All hosts share one observer; the returned function stops this host.
 */
export function watchLocale(host: Element, callback: () => void): () => void {
  watchers.set(host, callback);
  rebuild();
  return () => {
    if (watchers.delete(host)) rebuild();
  };
}

/** Number of hosts that are being watched (for tests). */
export function localeWatcherCount(): number {
  return watchers.size;
}
