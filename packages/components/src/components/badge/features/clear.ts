/** clear-on: clears the count when the badge is clicked, focused or seen. */
import type { WarBadge } from '../war-badge.js';

interface ClearHost {
  clearOn: string;
  unbindClear: (() => void) | undefined;
  disposables: Set<() => void>;
  clear: () => void;
}

export function bindClear(host: WarBadge): void {
  const h = host as unknown as ClearHost;
  h.unbindClear?.();
  h.unbindClear = undefined;
  const mode = h.clearOn;
  if (mode === 'none') return;
  const target: HTMLElement = host.parentElement ?? host;
  let dispose: () => void;
  if (mode === 'visible') {
    const Observer = host.ownerDocument.defaultView?.IntersectionObserver;
    if (!Observer) return;
    const observer = new Observer((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) host.clear();
    });
    observer.observe(host);
    dispose = () => observer.disconnect();
  } else {
    const type = mode === 'click' ? 'click' : 'focusin';
    const listener = (event: Event): void => {
      if (!event.defaultPrevented) host.clear();
    };
    target.addEventListener(type, listener);
    dispose = () => target.removeEventListener(type, listener);
  }
  const cleanup = (): void => {
    dispose();
    h.unbindClear = undefined;
    h.disposables.delete(cleanup);
  };
  h.unbindClear = cleanup;
  h.disposables.add(cleanup);
}
