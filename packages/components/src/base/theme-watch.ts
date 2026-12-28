import { getElementChain } from './element-chain.js';

const ATTRIBUTES = ['data-theme', 'data-war-theme'];
const watchers = new Set<() => void>();
let observer: MutationObserver | undefined;

/** A component writes its own theme attribute on each render: only a new value counts. */
function handleThemeMutations(records: MutationRecord[]): void {
  const hasNewValue = records.some(
    (record) =>
      (record.target as Element).getAttribute(record.attributeName!) !==
      record.oldValue,
  );
  if (hasNewValue) for (const callback of [...watchers]) callback();
}

/**
 * Calls `callback` when `data-theme` or `data-war-theme` changes on the host or
 * any ancestor, also across shadow roots. All hosts share one observer; the
 * returned function stops this host.
 */
export function setThemeWatch(host: Element, callback: () => void): () => void {
  if (typeof MutationObserver !== 'function') return () => undefined;
  observer ??= new MutationObserver(handleThemeMutations);
  watchers.add(callback);
  for (const element of getElementChain(host))
    observer.observe(element, {
      attributeFilter: ATTRIBUTES,
      attributeOldValue: true,
    });
  return () => {
    watchers.delete(callback);
    if (watchers.size) return;
    observer?.disconnect();
    observer = undefined;
  };
}
