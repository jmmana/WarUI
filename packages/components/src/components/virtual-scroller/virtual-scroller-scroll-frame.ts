import { VirtualScrollerAnchor } from './virtual-scroller-anchor.js';
import type { WarVirtualScrollerResult, WarVirtualScrollerScrollOptions } from './virtual-scroller-scroll.js';
import type { VirtualScrollerScrollTarget as ScrollTarget } from './virtual-scroller-api-types.js';

/** Scroll scheduling and requests. */
export abstract class VirtualScrollerScrollFrame extends VirtualScrollerAnchor {
  protected now(): number {
    return this.clock ? this.clock() : performance.now();
  }

  protected frame(step: () => void): void {
    if (typeof requestAnimationFrame === 'function')
      requestAnimationFrame(step);
    else setTimeout(step, 16);
  }

  protected reduced(): boolean {
    const set = this.reducedMotion;
    const motion = this.motion as string;
    if (motion === 'reduced' || motion === 'reduce' || motion === 'none')
      return true;
    if (motion === 'full') return false;
    if (set === 'always') return true;
    if (set === 'never' || !this.respectReducedMotion) return false;
    if (set === true) return true;
    if (set === false) return false;
    return (
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  /** True between the start and the end of a programmatic scroll. */
  isProgrammaticScrolling(): boolean {
    return this.active !== null;
  }

  /** Stops a running programmatic scroll where it is. */
  cancelScroll(): void {
    this.active?.finish('cancelled');
  }

  protected interrupt(): void {
    if (this.active?.interrupt) this.active.finish('cancelled');
  }

  protected applyScroll(offset: number, cross?: number): void {
    if (cross === undefined) this.setScroll(offset);
    else {
      const el = this.viewportEl;
      this.scrollOffset = offset;
      this.scrollCross = cross;
      if (el) {
        el.scrollTop = offset;
        el.scrollLeft = this.toRaw(cross);
      }
      this.requestUpdate();
    }
    this.edges();
  }

  protected physical(target: ScrollTarget): number {
    if (target.cross !== undefined) return target.offset;
    const max = Math.max(0, this.getTotalSize() - this.viewportSize);
    const value = target.physical
      ? target.offset
      : this.toPhysicalOffset(target.offset);
    return Math.max(0, Math.min(max, value));
  }

  protected request(
    resolve: () => ScrollTarget | null,
    options: WarVirtualScrollerScrollOptions,
  ): Promise<WarVirtualScrollerResult> {
    if (this.requestPolicy === 'queue') {
      const next = this.chain.then(() => this.run(resolve, options));
      this.chain = next.catch(() => undefined);
      return next;
    }
    this.active?.finish('superseded');
    const next = this.run(resolve, options);
    this.chain = next;
    return next;
  }

  protected abstract edges(): void;
  protected abstract run(resolve: () => ScrollTarget | null, options: WarVirtualScrollerScrollOptions): Promise<WarVirtualScrollerResult>;
}
