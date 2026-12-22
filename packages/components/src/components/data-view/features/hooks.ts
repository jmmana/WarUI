/** Item and view lifecycle hooks. */
import type { DataViewHost } from '../data-view-host.js';
import type {
  WarDataViewItemHook,
  WarDataViewHookContext,
} from '../types.js';

/** Runs the item hooks for the rows added, changed or removed. */
export function handleRunHooks(host: DataViewHost, all: boolean): void {
  if (
    !host.itemRendered &&
    !host.itemUpdated &&
    !host.itemRemoved &&
    !host.viewRendered &&
    !host.hooked.size
  )
    return;
  const items = new Map(
    host.visible().map(([k, item]) => [String(k), [k, item] as const]),
  );
  const next = new Map<string, WarDataViewHookContext>();
  if (!all)
    for (const element of host.renderRoot.querySelectorAll<HTMLElement>(
      '[data-war-row][data-key]',
    )) {
      const name = element.dataset.key!;
      const entry = items.get(name);
      if (entry) next.set(name, { element, item: entry[1], key: entry[0] });
    }
  const batch: WarDataViewHookContext[] = [];
  for (const [key, previous] of host.hooked) {
    const current = next.get(key);
    if (!current || current.element !== previous.element)
      handleHook(host.itemRemoved, previous);
  }
  for (const [key, current] of next) {
    const previous = host.hooked.get(key);
    if (!previous || previous.element !== current.element) {
      handleHook(host.itemRendered, current);
      batch.push(current);
    } else if (previous.item !== current.item) {
      handleHook(host.itemUpdated, current);
      batch.push(current);
    }
  }
  host.hooked = next;
  if (batch.length) {
    try {
      host.viewRendered?.(batch);
    } catch (error) {
      console.error('WarDataView viewRendered threw', error);
    }
  }
}

/** Calls one hook, logging what it throws. */
function handleHook(
  hook: WarDataViewItemHook | undefined,
  context: WarDataViewHookContext,
): void {
  try {
    hook?.(context);
  } catch (error) {
    console.error('WarDataView hook threw', error);
  }
}
