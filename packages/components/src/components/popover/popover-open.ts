/** Puts a mounted panel on screen: top layer, dismissal, position, focus and announcement. */
import { syncWithAnchor as autoUpdate } from '../../controllers/overlay/floating-loader.js';
import { stackFor } from '../../controllers/overlay/stack.js';
import { lockScroll } from '../../controllers/overlay/scroll-lock.js';
import type { PopoverHost } from './popover-host.js';
import type { WarPopover } from './war-popover.js';

/** Activates the open panel of `host`. */
export function openPanelOnScreen(host: PopoverHost): void {
  const panel = host.panel;
  if (!panel || !host.present || !host.open) return;
  const store = host.openCleanup;
  const doc = host.ownerDocument;
  const view = doc.defaultView!;
  openTopLayer(host, panel);
  host.anchorElement?.setAttribute('aria-expanded', 'true');
  host.describeAnchor();
  closeGroupPeers(host);
  stackFor(doc).push(host.layer);
  store.push(() => stackFor(doc).remove(host.layer));
  setDismissListeners(host, view, panel);
  setOpenPosition(host, view, panel);
  if (host.lockScroll || host.modal) store.push(lockScroll(doc));
  setOpenPhase(host, view);
  if (host.autoFocus || host.modal || host.pattern !== 'none')
    queueMicrotask(() => host.focusPanel());
  host.startAutoClose();
  if (host.loadContent && (!host.loaded || !host.cache)) void host.refresh();
  host.say(
    host.variant === 'validation'
      ? (host.validationMessages ?? []).join('. ')
      : host.text('popoverOpened', { name: host.accessibleName() }),
  );
}

function openTopLayer(host: PopoverHost, panel: HTMLElement): void {
  if (host.inline) return;
  try {
    if (!panel.matches(':popover-open')) panel.showPopover?.();
  } catch {
    /* the top layer is optional */
  }
}

function closeGroupPeers(host: PopoverHost): void {
  if (!host.group) return;
  for (const other of host.ownerDocument.querySelectorAll<WarPopover>(
    host.localName,
  ))
    if (
      (other as unknown) !== host &&
      other.group === host.group &&
      other.open &&
      !other.contains(host)
    )
      void other.hide('group');
}

function setDismissListeners(
  host: PopoverHost,
  view: Window,
  panel: HTMLElement,
): void {
  const store = host.openCleanup;
  const doc = host.ownerDocument;
  host.listen<KeyboardEvent>(store, doc, 'keydown', host.handleKeydown);
  host.listen<PointerEvent>(store, doc, 'pointerdown', host.handleOutsidePointer, true);
  host.listen<FocusEvent>(store, doc, 'focusin', host.handlePanelFocus, true);
  if (host.closeOnScroll)
    host.listen(
      store,
      view,
      'scroll',
      (event) => {
        if (!event.composedPath().includes(panel)) void host.hide('scroll');
      },
      true,
    );
}

function setOpenPosition(
  host: PopoverHost,
  view: Window,
  panel: HTMLElement,
): void {
  const reference = host.reference();
  if (!reference) return;
  if (host.followScroll && !host.inline)
    host.openCleanup.push(
      autoUpdate(reference, panel, () => updateOnNextFrame(host), {
        animationFrame: false,
      }),
    );
  else void host.reposition();
  host.listen(host.openCleanup, view, 'resize', () => updateOnNextFrame(host));
}

/** Coalesces resize and scroll updates into one position calculation per frame. */
function updateOnNextFrame(host: PopoverHost): void {
  if (host.frame) return;
  const view = host.ownerDocument.defaultView;
  if (!view?.requestAnimationFrame) {
    void host.reposition();
    return;
  }
  host.frame = view.requestAnimationFrame(() => {
    host.frame = 0;
    host.frames++;
    void host.reposition();
  });
}

function setOpenPhase(host: PopoverHost, view: Window): void {
  if (host.phase === 'opening')
    view.requestAnimationFrame(() => {
      if (host.phase === 'opening') host.phase = 'open';
    });
  host.phaseTimer = setTimeout(() => {
    if (!host.open) return;
    host.phase = 'open';
    host.fire('after-open', { open: true, reason: host.reason });
  }, host.effectiveDuration());
}
