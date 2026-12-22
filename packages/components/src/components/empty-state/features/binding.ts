/** Data events of the element named by `for`. */
import { text } from '../empty-state-constants.js';
import type { EmptyStateHost } from '../empty-state-host.js';

/** Listens to the current `for` target instead of the previous one. */
export function syncBindingTarget(host: EmptyStateHost): void {
  host.bindingTarget?.removeEventListener(
    'war-empty-state-data',
    host.onBinding,
  );
  host.boundData = undefined;
  const root = host.getRootNode();
  const id = text(host.for).trim();
  host.bindingTarget =
    id && id !== 'table'
      ? root === host.ownerDocument
        ? host.ownerDocument.getElementById(id)
        : root instanceof ShadowRoot
          ? root.getElementById(id)
          : null
      : null;
  host.bindingTarget?.addEventListener(
    'war-empty-state-data',
    host.onBinding,
  );
}
