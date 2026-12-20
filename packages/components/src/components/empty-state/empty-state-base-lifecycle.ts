import { getEmptyStateHost } from './empty-state-host.js';
import { EmptyStateBaseContent } from './empty-state-base-content.js';

/** Connection lifecycle of the empty state. */
export class EmptyStateBaseLifecycle extends EmptyStateBaseContent {
  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    getEmptyStateHost(this).readConnection();
    if (getEmptyStateHost(this).dataState === 'loading') getEmptyStateHost(this).updateSkeleton();
    if (this.hasUpdated) {
      getEmptyStateHost(this).startActionTimers();
      getEmptyStateHost(this).bindTarget();
      getEmptyStateHost(this).connectVisibility();
      getEmptyStateHost(this).connectResize();
    }
    this.addEventListener('focusin', getEmptyStateHost(this).onFocusIn);
    this.addEventListener('focusout', getEmptyStateHost(this).onFocusOut);
    this.addEventListener('click', getEmptyStateHost(this).onSlotClick);
    this.addEventListener('focusin', getEmptyStateHost(this).captureFocus);
    this.addEventListener('focusout', getEmptyStateHost(this).releaseFocus);
    this.addEventListener('keydown', getEmptyStateHost(this).handleKey);
    getEmptyStateHost(this).syncObserver = new MutationObserver(() => {
      getEmptyStateHost(this).syncAccessibility();
      getEmptyStateHost(this).restoreFocus(getEmptyStateHost(this).focusedControl);
    });
    getEmptyStateHost(this).syncObserver!.observe(this, {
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
    getEmptyStateHost(this).referenceObserver = new MutationObserver(getEmptyStateHost(this).syncAccessibility);
    if (this.hasUpdated) getEmptyStateHost(this).syncAccessibility();
    view?.addEventListener('online', getEmptyStateHost(this).readConnection);
    view?.addEventListener('offline', getEmptyStateHost(this).readConnection);
    this.disposables.add(() => {
      getEmptyStateHost(this).stopVisibility?.();
      getEmptyStateHost(this).stopResize?.();
      getEmptyStateHost(this).stopVisibility = undefined;
      getEmptyStateHost(this).stopResize = undefined;
      getEmptyStateHost(this).clearFeedAnimations();
      getEmptyStateHost(this).tutorialGeneration++;
      if (getEmptyStateHost(this).tutorialStatus === 'loading') getEmptyStateHost(this).tutorialStatus = 'closed';
      getEmptyStateHost(this).recovery?.abort();
      this.removeEventListener('focusin', getEmptyStateHost(this).onFocusIn);
      this.removeEventListener('focusout', getEmptyStateHost(this).onFocusOut);
      const focusTarget = getEmptyStateHost(this).restoreFocusTo;
      if (getEmptyStateHost(this).hadFocus && focusTarget) {
        queueMicrotask(() => {
          if (
            !this.isConnected &&
            focusTarget.isConnected &&
            !this.ownerDocument.activeElement?.matches(':not(body, html)')
          ) {
            focusTarget.focus();
          }
        });
      }
      getEmptyStateHost(this).hadFocus = false;
      getEmptyStateHost(this).bindingTarget?.removeEventListener(
        'war-empty-state-data',
        getEmptyStateHost(this).onBinding,
      );
      getEmptyStateHost(this).bindingTarget = null;
      getEmptyStateHost(this).loadingTimer?.();
      getEmptyStateHost(this).retryTimer?.();
      getEmptyStateHost(this).undoTimer?.();
      this.removeEventListener('click', getEmptyStateHost(this).onSlotClick);
      this.removeEventListener('focusin', getEmptyStateHost(this).captureFocus);
      this.removeEventListener('focusout', getEmptyStateHost(this).releaseFocus);
      this.removeEventListener('keydown', getEmptyStateHost(this).handleKey);
      getEmptyStateHost(this).syncObserver?.disconnect();
      getEmptyStateHost(this).referenceObserver?.disconnect();
      clearTimeout(getEmptyStateHost(this).announcementTimer);
      view?.removeEventListener('online', getEmptyStateHost(this).readConnection);
      view?.removeEventListener('offline', getEmptyStateHost(this).readConnection);
    });
  }
}
