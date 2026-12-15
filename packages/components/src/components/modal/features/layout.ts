/**
 * Modal layout variants (drawer, sheet, toast, banner, consent), placement,
 * portals, origin transitions, viewport/keyboard adaptation and compact observer.
 * Roadmap IDs: MODA-A01-F07, MODA-A01-F08, MODA-A02-F02, MODA-A02-F03, MODA-A02-F04,
 * MODA-A02-F06, MODA-A02-F10, MODA-A02-F11, MODA-A03-F08, MODA-A03-F11, MODA-A07-F10, MODA-A11-F09.
 */
import { css } from 'lit';
import type { WarModal } from '../war-modal.js';
import type { ModalInternals } from './internals.js';

const internal = (host: WarModal) => host as unknown as ModalInternals;

export const styles = css`
  dialog[data-placement='top'] {
    margin-block: var(--_gap) auto;
  }
  dialog[data-placement='bottom'] {
    margin-block: auto var(--_gap);
  }
  dialog[data-placement='start'] {
    margin-inline: var(--_gap) auto;
  }
  dialog[data-placement='end'] {
    margin-inline: auto var(--_gap);
  }
  dialog[data-variant='drawer'] {
    height: 100dvh;
    max-height: 100dvh;
    margin-block: 0;
    border-radius: 0;
  }
  dialog[data-variant='drawer'][data-edge='end'],
  dialog[data-variant='sheet'][data-edge='end'] {
    margin-inline: auto 0;
  }
  dialog[data-variant='drawer'][data-edge='start'],
  dialog[data-variant='sheet'][data-edge='start'] {
    margin-inline: 0 auto;
  }
  dialog[data-variant='sheet'][data-edge='bottom'] {
    --war-modal-width: 100vw;
    max-width: 100vw;
    margin-block: auto 0;
    border-end-start-radius: 0;
    border-end-end-radius: 0;
  }
  dialog[data-variant='sheet'][data-edge='top'] {
    --war-modal-width: 100vw;
    max-width: 100vw;
    margin-block: 0 auto;
    border-start-start-radius: 0;
    border-start-end-radius: 0;
  }
  dialog[data-mode='toast'],
  dialog[data-mode='banner'] {
    margin: auto var(--_gap) calc(var(--_gap) + var(--_stack, 0px)) auto;
    --_size: 22rem;
  }
  dialog[data-mode='banner'] {
    --war-modal-width: 100vw;
    max-width: 100vw;
    margin: 0 0 auto;
    inset-block-start: var(--_stack, 0px);
  }
  dialog[data-layout-kind='consent'] {
    --_size: 40rem;
    margin-block: auto var(--_gap);
  }
  dialog[data-variant='sheet'] .panel,
  dialog:not([data-full]) .panel {
    max-height: var(
      --war-modal-max-height,
      calc(100dvh - 2 * var(--war-space-md))
    );
  }
  dialog[data-safe] .panel {
    padding: env(safe-area-inset-top) env(safe-area-inset-right)
      env(safe-area-inset-bottom) env(safe-area-inset-left);
  }
  dialog[data-flush] .body {
    padding: 0;
  }
  dialog[data-compact] {
    --war-modal-padding: var(--war-space-sm);
  }
  dialog[data-compact] footer {
    flex-direction: column;
    align-items: stretch;
  }
  dialog[open][data-transition='fade'] {
    animation: war-modal-fade var(--_duration) var(--war-modal-easing, ease-out);
  }
  dialog[open][data-transition='zoom'] {
    animation: war-modal-zoom var(--_duration) var(--war-modal-easing, ease-out);
  }
  dialog[open][data-transition='slide'] {
    animation: war-modal-slide var(--_duration)
      var(--war-modal-easing, ease-out);
  }
  @keyframes war-modal-fade {
    from {
      opacity: 0;
    }
  }
  @keyframes war-modal-zoom {
    from {
      opacity: 0;
      transform: scale(0.9);
    }
  }
  @keyframes war-modal-slide {
    from {
      opacity: 0;
      transform: translateY(2rem);
    }
  }
`;

export function enterPortal(host: WarModal): boolean {
  const self = internal(host);
  if (!host.container || self.home) return false;
  const target = host.ownerDocument.querySelector(host.container);
  if (!target || target === host.parentNode) return false;
  self.home = host.ownerDocument.createComment('war-modal');
  host.before(self.home);
  target.append(host);
  return true;
}

export function leavePortal(host: WarModal): void {
  const self = internal(host);
  const home = self.home;
  if (!home) return;
  self.home = undefined;
  if (home.isConnected) home.replaceWith(host);
}

export function applyOrigin(host: WarModal, dialog: HTMLElement): void {
  const from = host.originElement?.getBoundingClientRect();
  if (!from) {
    dialog.style.transformOrigin = '';
    return;
  }
  const to = dialog.getBoundingClientRect();
  dialog.style.transformOrigin = `${from.x + from.width / 2 - to.x}px ${from.y + from.height / 2 - to.y}px`;
}

export function observe(host: WarModal, dialog: HTMLElement): void {
  const self = internal(host);
  if (host.compactBelow <= 0 || typeof ResizeObserver !== 'function') return;
  self.observer = new ResizeObserver(([entry]) => {
    const width = entry?.contentRect.width ?? 0;
    if (width) self.measure(width);
  });
  self.observer.observe(dialog);
}

export function onViewport(host: WarModal, update: boolean | Event): void {
  const self = internal(host);
  const view = host.ownerDocument.defaultView;
  if (!view) return;
  self.narrow =
    host.fullscreenBelow > 0 && view.innerWidth < host.fullscreenBelow;
  const visible = view.visualViewport?.height;
  if (!host.noKeyboardAware && self.unlock && visible) {
    const offset = view.visualViewport?.offsetTop ?? 0;
    const covered = Math.max(0, view.innerHeight - visible - offset);
    if (self.dialog) {
      const keyboard = covered > 80;
      self.dialog.style.marginBottom = keyboard ? `${covered}px` : '';
      self.dialog.style.maxHeight = keyboard
        ? `calc(${visible}px - env(safe-area-inset-top, 0px) - 1rem)`
        : '';
    }
  }
  if (update !== false) self.requestUpdate();
}

export function swipeStart(host: WarModal, event: PointerEvent): void {
  if (host.variant !== 'sheet') return;
  const start = event.clientY;
  const doc = host.ownerDocument;
  const end = (next: PointerEvent) => {
    const travel = (next.clientY - start) * (host.edge === 'top' ? -1 : 1);
    if (travel > 80) internal(host).dismiss('swipe');
  };
  doc.addEventListener('pointerup', end, { once: true });
}

export function stackNotice(
  host: WarModal,
  dialog: HTMLElement,
  openModals: WarModal[],
): void {
  if (host.mode === 'dialog') return;
  const above = openModals.filter(
    (other) => other !== host && other.mode === host.mode,
  );
  const used = above.reduce(
    (sum, other) =>
      sum +
      ((other as unknown as ModalInternals).dialog?.offsetHeight || 80) +
      8,
    0,
  );
  dialog.style.setProperty('--_stack', `${used}px`);
}
