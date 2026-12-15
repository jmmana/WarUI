/** Auto-flip: keeps a placed badge inside the viewport (BADG-A02-F08). */
import { flipAxes, type WarBadge } from '../war-badge.js';

interface FlipHost {
  placed: boolean;
  autoFlip: boolean;
  placement: string | undefined;
  direction: string;
  unbindFlip: (() => void) | undefined;
  disposables: Set<() => void>;
}

const internals = (host: WarBadge) => host as unknown as FlipHost;

function bindFlip(host: WarBadge): void {
  const h = internals(host);
  const view = host.ownerDocument.defaultView;
  if (!(h.placed && h.autoFlip && view)) {
    h.unbindFlip?.();
    return;
  }
  if (h.unbindFlip) return;
  let frame = 0;
  const schedule = (): void => {
    if (frame) return;
    frame = view.requestAnimationFrame(() => {
      frame = 0;
      measureFlip(host);
    });
  };
  view.addEventListener('scroll', schedule, { capture: true, passive: true });
  view.addEventListener('resize', schedule, { passive: true });
  const dispose = (): void => {
    view.removeEventListener('scroll', schedule, { capture: true });
    view.removeEventListener('resize', schedule);
    if (frame) view.cancelAnimationFrame(frame);
    h.unbindFlip = undefined;
    h.disposables.delete(dispose);
  };
  h.unbindFlip = dispose;
  h.disposables.add(dispose);
}

export function measureFlip(host: WarBadge): void {
  const h = internals(host);
  let x = false;
  let y = false;
  const view = host.ownerDocument.defaultView;
  const anchor = (host.offsetParent as HTMLElement | null) ?? host.parentElement;
  if (h.placed && h.autoFlip && h.placement && view && anchor) {
    const root = host.ownerDocument.documentElement;
    ({ x, y } = flipAxes(
      anchor.getBoundingClientRect(),
      host.getBoundingClientRect(),
      {
        width: root.clientWidth || view.innerWidth,
        height: root.clientHeight || view.innerHeight,
      },
      h.placement as never,
      h.direction === 'rtl',
    ));
  }
  host.toggleAttribute('data-flip-x', x);
  host.toggleAttribute('data-flip-y', y);
}

export function syncFlip(host: WarBadge): void {
  bindFlip(host);
  measureFlip(host);
}
