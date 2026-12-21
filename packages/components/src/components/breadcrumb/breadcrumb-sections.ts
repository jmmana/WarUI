import { safeHref } from '../icon-button/icon-sanitizer.js';
import type { BreadcrumbHost } from './breadcrumb-host.js';
import type { WarBreadcrumbItem } from './breadcrumb-types.js';

/** Executes onPrefetch for WarBreadcrumb. */
export function handlePrefetch(host: BreadcrumbHost, item: WarBreadcrumbItem, index: number): void {
  const href = safeHref(item.href);
  if (!host.prefetch || !href || host.prefetched.has(href)) return;
  if (host.prefetchLimit > 0 && host.prefetched.size >= host.prefetchLimit)
    return;
  host.prefetched.add(href);
  globalThis.setTimeout(
    () => host.emit('breadcrumb-prefetch', { item, index, href }),
    host.prefetchDelay,
  );
}

/** Executes sectionElement for WarBreadcrumb. */
export function getSectionElement(host: BreadcrumbHost, item: WarBreadcrumbItem): HTMLElement | null {
  const id = item.href?.startsWith('#') ? item.href.slice(1) : '';
  if (!id) return null;
  const root = host.getRootNode() as Document | ShadowRoot;
  return root.getElementById?.(id) ?? document.getElementById(id);
}

/** Executes scrollToSection for WarBreadcrumb. */
export function applySectionScroll(host: BreadcrumbHost, item: WarBreadcrumbItem): void {
  const element = getSectionElement(host, item);
  if (!element) return;
  const container = host.scrollContainer;
  if (container) {
    const top =
      element.getBoundingClientRect().top -
      container.getBoundingClientRect().top +
      container.scrollTop -
      host.scrollOffset;
    container.scrollTo?.({ top, behavior: host.scrollBehavior });
  } else {
    const top =
      element.getBoundingClientRect().top +
      window.scrollY -
      host.scrollOffset;
    window.scrollTo?.({ top, behavior: host.scrollBehavior });
  }
}

/** Executes bindSections for WarBreadcrumb. */
export function syncSections(host: BreadcrumbHost): void {
  const key = `${host.sectionTrail}|${host.scrollContainer ? 'c' : 'w'}`;
  if (key === host.sectionKey) return;
  host.sectionKey = key;
  host.sectionCleanup?.();
  host.sectionCleanup = undefined;
  if (!host.sectionTrail) return;
  const source: HTMLElement | Window = host.scrollContainer ?? window;
  const update = () => {
    let active = -1;
    const base = host.scrollContainer?.getBoundingClientRect().top ?? 0;
    host.trail.forEach((item, index) => {
      const element = getSectionElement(host, item);
      if (
        element &&
        element.getBoundingClientRect().top - base <= host.scrollOffset + 1
      )
        active = index;
    });
    if (active >= 0 && active !== host.currentIndex) {
      host.currentIndex = active;
      host.emit('breadcrumb-section-change', { index: active });
    }
  };
  source.addEventListener('scroll', update, { passive: true });
  host.sectionCleanup = () => source.removeEventListener('scroll', update);
  host.disposables.add(() => host.sectionCleanup?.());
}
