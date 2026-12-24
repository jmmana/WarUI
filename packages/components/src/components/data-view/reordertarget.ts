/** Which view the transfer key sends to. */
import type { ReorderHost } from './reorder.js';

declare module './reorder.js' {
  interface WarDataViewReorderOptions {
    /** Shift + the transfer key picks the target when the group has three or more views. */
    chooseTransferTarget?: boolean;
  }
}

const picked = new WeakMap<object, ReorderHost>();

/**
 * The view picked before, or the next one. With `chooseTransferTarget`,
 * Shift + the key picks the following view, says its name and answers null.
 */
export function getTransferTarget(
  host: ReorderHost,
  group: ReorderHost[],
  event: KeyboardEvent,
  nameOf: (view: ReorderHost) => string,
): ReorderHost | null | undefined {
  const others = group.filter((view) => view !== host);
  const current = picked.get(host);
  const next = current && others.includes(current) ? current : group[(group.indexOf(host) + 1) % group.length];
  if (!host.reorderOptions?.chooseTransferTarget || !event.shiftKey || others.length < 2) return next;
  const following = others[(others.indexOf(next!) + 1) % others.length]!;
  picked.set(host, following);
  host.announcement = `Move to ${nameOf(following)}`;
  host.requestUpdate();
  event.preventDefault();
  event.stopPropagation();
  return null;
}
