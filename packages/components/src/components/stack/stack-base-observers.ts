import type * as Container from './features/container.js';
import type * as Dividers from './features/dividers.js';
import { getStackHost } from './stack-host.js';
import { WarStackBaseState } from './stack-base-state.js';

/** Container and layout observation of the stack. */
export abstract class WarStackBaseObservers extends WarStackBaseState {
  /**
   * Observes the parent element when `responsive-basis="container"`, with
   * the code of the container feature.
   */
  private syncContainer(): void {
    const host = getStackHost(this);
    if (host.stopObserving) {
      host.stopObserving();
      this.disposables.delete(host.stopObserving);
      host.stopObserving = undefined;
    }
    host.containerWidth = null;
    host.observedBasis = this.responsiveBasis;
    if (this.responsiveBasis !== 'container' || !this.isConnected) return;
    this.feature<typeof Container>('container')?.syncContainerObserver(host);
  }
  /** Re-measures when the stack or an item changes size. */
  private syncLayoutObserver(): void {
    const host = getStackHost(this);
    if (typeof ResizeObserver === 'undefined') return;
    try {
      host.layoutObserver?.disconnect();
      if (!host.hasDivider()) return;
      host.layoutObserver ??= new ResizeObserver(() =>
        this.feature<typeof Dividers>('dividers')?.measureDividers(host),
      );
      const base = this.renderRoot.querySelector('.base');
      if (base) host.layoutObserver.observe(base);
      for (const item of host.visibleItems()) host.layoutObserver.observe(item);
    } catch {
      /* ResizeObserver unavailable or failing: dividers measure on updates only. */
    }
  }
}
