import { CONFIG_ATTRS, docWatchers } from '../../components/button/button-config.js';

/** Syncs the provider observer. */
export function syncProviderObserver(element: Element): void {
  const watcher = docWatchers.get(element.ownerDocument);
  if (!watcher?.observer || watcher.observed.has(element)) return;
  watcher.observed.add(element);
  watcher.observer.observe(element, {
    attributes: true,
    attributeFilter: [...CONFIG_ATTRS],
  });
}
