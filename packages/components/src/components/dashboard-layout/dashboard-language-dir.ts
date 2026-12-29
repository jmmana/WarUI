/** The direction of the dashboard: set it, follow the container, and tell when it changes. */
import type { WarDashboardLayout } from './war-dashboard-layout.js';

export interface DashboardDirection {
  getResolved: () => 'ltr' | 'rtl';
  apply(dir: 'ltr' | 'rtl' | 'auto'): void;
  /** Sends `war-dir-change` when the direction is not the last one seen. */
  sync(): void;
  /** Watches the ancestors the element has now. */
  open(): void;
  close(): void;
}

/** The ancestors of an element, out through shadow roots. */
function getAncestors(element: Element): Element[] {
  const list: Element[] = [];
  let node: Element | null = element;
  while (node) {
    node =
      node.parentElement ?? (node.getRootNode() as ShadowRoot).host ?? null;
    if (node) list.push(node);
  }
  return list;
}

/** Creates the direction rules of one dashboard. */
export function createDirection(host: WarDashboardLayout): DashboardDirection {
  const before = host.getAttribute('dir');
  const Observer = host.ownerDocument.defaultView?.MutationObserver;
  const observer = Observer && new Observer(() => host.requestUpdate());
  const getResolved = () =>
    host.ownerDocument.defaultView?.getComputedStyle(host).direction === 'rtl'
      ? 'rtl'
      : 'ltr';
  let last: 'ltr' | 'rtl' | undefined;
  let isSet = false;
  return {
    getResolved,
    apply(dir) {
      isSet = true;
      if (dir === 'auto') host.removeAttribute('dir');
      else host.setAttribute('dir', dir);
      host.requestUpdate();
    },
    sync() {
      const next = getResolved();
      if (last !== undefined && next !== last)
        host.dispatchEvent(
          new CustomEvent('war-dir-change', {
            detail: { previous: last, dir: next },
            bubbles: true,
            composed: true,
          }),
        );
      last = next;
    },
    open() {
      for (const node of getAncestors(host))
        observer?.observe(node, {
          attributes: true,
          attributeFilter: ['dir', 'lang', 'style', 'class'],
        });
    },
    close() {
      observer?.disconnect();
      if (!isSet) return;
      if (before === null) host.removeAttribute('dir');
      else host.setAttribute('dir', before);
    },
  };
}

/** The locale, or the closest tag the platform takes; undefined for neither. */
export function parseLocaleTag(locale: string): string | undefined {
  const [tag] = [locale, locale.split(/[-_]/)[0]!].flatMap((entry) => {
    try {
      return Intl.getCanonicalLocales(entry);
    } catch {
      return [];
    }
  });
  return tag;
}
