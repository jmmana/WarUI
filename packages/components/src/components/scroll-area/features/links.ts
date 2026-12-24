/** Following `#id` links inside a scroll area with `hash-scroll`. */
import type { ScrollAreaHost } from '../scroll-area-host.js';

/** Executes followHash for WarScrollArea. */
export function handleHashLink(host: ScrollAreaHost, hash: string): boolean {
  if (!host.hashScroll || hash.length < 2) return false;
  const id = decodeURIComponent(hash.slice(1));
  const node = [...host.querySelectorAll('[id]')].find((n) => n.id === id);
  return node
    ? host.scrollToElement(node, { offset: host.anchorOffset })
    : false;
}
