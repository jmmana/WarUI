import { CONFIG_ATTRS, PROVIDER_TAGS, docWatchers, listeners } from '../../components/button/button-config.js';
import { WarUIConfig } from '../../base/war-ui-config.js';

/** Syncs the button config watcher. */
export function syncButtonConfigWatcher(
  doc: Document | undefined,
  listener: () => void,
): () => void {
  if (!doc) {
    listeners.add(listener);
    const unsubGlobal = WarUIConfig.subscribe(listener);
    return () => {
      listeners.delete(listener);
      unsubGlobal();
    };
  }
  let watcher = docWatchers.get(doc);
  if (!watcher) {
    const docListeners = new Set<() => void>();
    const fire = (): void => {
      for (const item of [...docListeners]) item();
    };
    listeners.add(fire);
    const unsubscribeGlobal = WarUIConfig.subscribe(fire);
    let observer: MutationObserver | undefined;
    if (typeof MutationObserver === 'function' && doc.documentElement) {
      observer = new MutationObserver((records) => {
        for (const record of records) {
          if (
            record.type === 'attributes' &&
            record.target instanceof Element &&
            (PROVIDER_TAGS.has(record.target.localName) ||
              record.attributeName === 'data-war-density')
          ) {
            fire();
            return;
          }
        }
      });
      observer.observe(doc.documentElement, {
        attributes: true,
        attributeFilter: [...CONFIG_ATTRS],
        subtree: true,
      });
    }
    watcher = {
      listeners: docListeners,
      observer,
      observed: new WeakSet<Element>(),
      unsubscribeDirect: () => {
        listeners.delete(fire);
      },
      unsubscribeGlobal,
    };
    docWatchers.set(doc, watcher);
  }
  watcher.listeners.add(listener);
  return () => {
    const current = docWatchers.get(doc);
    if (!current) return;
    current.listeners.delete(listener);
    if (current.listeners.size === 0) {
      current.observer?.disconnect();
      current.unsubscribeDirect();
      current.unsubscribeGlobal();
      docWatchers.delete(doc);
    }
  };
}
