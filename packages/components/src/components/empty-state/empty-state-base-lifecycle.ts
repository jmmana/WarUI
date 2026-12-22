import { getEmptyStateHost, type EmptyStateHost } from './empty-state-host.js';
import { EmptyStateBaseContent } from './empty-state-base-content.js';

type Element_ = EmptyStateBaseLifecycle;

/** Reads the connection and restarts timers, target binding, visibility and resize observers. @exception default-path */
function openConnection(element: Element_, host: EmptyStateHost): void {
  host.readConnection();
  if (host.dataState === 'loading') host.updateSkeleton();
  if (element.hasUpdated) {
    host.startActionTimers();
    host.bindTarget();
    host.connectVisibility();
    host.connectResize();
  }
}

/** Adds the focus, click and keyboard listeners of the empty state. @exception default-path */
function applyListeners(element: Element_, host: EmptyStateHost): void {
  element.addEventListener('focusin', host.onFocusIn);
  element.addEventListener('focusout', host.onFocusOut);
  element.addEventListener('click', host.onSlotClick);
  element.addEventListener('focusin', host.captureFocus);
  element.addEventListener('focusout', host.releaseFocus);
  element.addEventListener('keydown', host.handleKey);
}

/** Observes content and attribute changes to keep the accessibility snapshot current. @exception default-path */
function syncContent(element: Element_, host: EmptyStateHost): void {
  host.syncObserver = new MutationObserver(() => {
    host.syncAccessibility();
    host.restoreFocus(host.focusedControl);
  });
  host.syncObserver.observe(element, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: [
      'aria-label',
      'aria-labelledby',
      'aria-describedby',
      'aria-hidden',
      'aria-disabled',
      'alt',
      'disabled',
      'hidden',
      'slot',
    ],
  });
  host.referenceObserver = new MutationObserver(host.syncAccessibility);
  if (element.hasUpdated) host.syncAccessibility();
}

/** Moves focus back to the element focused before the empty state left the page. @exception default-path */
function applyFocusAfterRemoval(
  element: Element_,
  host: EmptyStateHost,
): void {
  const focusTarget = host.restoreFocusTo;
  if (host.hadFocus && focusTarget) {
    queueMicrotask(() => {
      if (
        !element.isConnected &&
        focusTarget.isConnected &&
        !element.ownerDocument.activeElement?.matches(':not(body, html)')
      ) {
        focusTarget.focus();
      }
    });
  }
  host.hadFocus = false;
}

/** Stops observers, timers and listeners when the empty state disconnects. @exception default-path */
function closeConnection(
  element: Element_,
  host: EmptyStateHost,
  view: Window | null,
): void {
  host.stopVisibility?.();
  host.stopResize?.();
  host.stopVisibility = undefined;
  host.stopResize = undefined;
  host.clearFeedAnimations();
  host.tutorialGeneration++;
  if (host.tutorialStatus === 'loading') host.tutorialStatus = 'closed';
  host.recovery?.abort();
  element.removeEventListener('focusin', host.onFocusIn);
  element.removeEventListener('focusout', host.onFocusOut);
  applyFocusAfterRemoval(element, host);
  host.bindingTarget?.removeEventListener(
    'war-empty-state-data',
    host.onBinding,
  );
  host.bindingTarget = null;
  host.loadingTimer?.();
  host.retryTimer?.();
  host.undoTimer?.();
  element.removeEventListener('click', host.onSlotClick);
  element.removeEventListener('focusin', host.captureFocus);
  element.removeEventListener('focusout', host.releaseFocus);
  element.removeEventListener('keydown', host.handleKey);
  host.syncObserver?.disconnect();
  host.referenceObserver?.disconnect();
  clearTimeout(host.announcementTimer);
  view?.removeEventListener('online', host.readConnection);
  view?.removeEventListener('offline', host.readConnection);
}

/** Connection lifecycle of the empty state. */
export class EmptyStateBaseLifecycle extends EmptyStateBaseContent {
  /** Custom element connect callback. @exception default-path */
  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    const host = getEmptyStateHost(this);
    openConnection(this, host);
    applyListeners(this, host);
    syncContent(this, host);
    view?.addEventListener('online', host.readConnection);
    view?.addEventListener('offline', host.readConnection);
    this.disposables.add(() => closeConnection(this, host, view));
  }
}
