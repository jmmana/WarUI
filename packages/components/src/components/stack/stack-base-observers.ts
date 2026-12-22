import { watchContainerWidth } from './stack-container-observer.js';
import { getStackHost } from './stack-host.js';
import { WarStackBaseState } from './stack-base-state.js';

/** Container and layout observation of the stack. */
export abstract class WarStackBaseObservers extends WarStackBaseState {
  /**
   * Observes the parent element when `responsive-basis="container"`. Every
   * access to `ResizeObserver` is guarded: where it is missing or throws, the
   * stack keeps using the window width. Only a change of at least one pixel
   * updates the state, and an immediate flip back to the width before last
   * (a layout feedback loop) is ignored after three flips within 50 ms, so
   * layout updates cannot loop.
   * @exception default-path
   */
  private observeContainer(): void {
    const host = getStackHost(this);
    if (host.stopObserving) {
      host.stopObserving();
      this.disposables.delete(host.stopObserving);
      host.stopObserving = undefined;
    }
    host.containerWidth = null;
    host.observedBasis = this.responsiveBasis;
    if (this.responsiveBasis !== 'container' || !this.isConnected) return;
    const target = this.parentElement;
    if (!target) return;
    const measured = target.clientWidth;
    if (measured > 0) host.containerWidth = measured;
    const stop = watchContainerWidth(target, host.containerWidth, (width) => {
      host.containerWidth = width;
    });
    if (!stop) return;
    host.stopObserving = stop;
    this.disposables.add(stop);
  }
  /** Re-measures when the stack or an item changes size. @exception default-path */
  private observeLayout(): void {
    const host = getStackHost(this);
    if (typeof ResizeObserver === 'undefined') return;
    try {
      host.layoutObserver ??= new ResizeObserver(() => host.measureDividers());
      host.layoutObserver.disconnect();
      if (!host.hasDivider()) return;
      const base = this.renderRoot.querySelector('.base');
      if (base) host.layoutObserver.observe(base);
      for (const item of host.visibleItems()) host.layoutObserver.observe(item);
    } catch {
      /* ResizeObserver unavailable or failing: dividers measure on updates only. */
    }
  }
}
