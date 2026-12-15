/** Shows the declarative toast in the shared toaster queue: TOAS-A01, TOAS-A02 (create, update, dismiss, close event). */
import type { PropertyValues } from 'lit';
import type { WarToast } from '../war-toast.js';
import { createToaster, type WarToastHandle } from '../toast-store.js';

const handles = new WeakMap<WarToast, WarToastHandle>();

/** Dismisses the toast of an element that left the page. */
export function release(host: WarToast): void {
  const handle = handles.get(host);
  handles.delete(host);
  handle?.dismiss({ reason: 'unmount' });
}

/** Mirrors the element's properties into its toast. */
export function sync(host: WarToast, changed: PropertyValues): void {
  if (!host.open) {
    handles.get(host)?.dismiss({ reason: 'api' });
    return;
  }
  const patch = {
    message: host.message,
    description: host.description,
    type: host.type,
    duration: host.duration,
  };
  const current = handles.get(host);
  if (current?.isActive()) {
    if (changed.size) current.update(patch);
    return;
  }
  const handle = createToaster({ id: host.toasterId }).show(host.message, {
    ...patch,
    id: host.toastId,
  });
  handles.set(host, handle);
  void handle.closed.then(({ reason }) => {
    if (handles.get(host) !== handle) return;
    handles.delete(host);
    host.open = false;
    (host as unknown as { emit(name: string, detail: unknown): void }).emit(
      'open-change',
      { open: false, reason },
    );
  });
}
