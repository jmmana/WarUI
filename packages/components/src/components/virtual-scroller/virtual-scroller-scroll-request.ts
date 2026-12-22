import { virtualScrollerEase, virtualScrollerDuration, virtualScrollerPaddedTarget } from './virtual-scroller-scroll.js';
import { VirtualScrollerScrollFrame } from './virtual-scroller-scroll-frame.js';
import type { WarVirtualScrollerResult, WarVirtualScrollerScrollOptions, WarVirtualScrollerStatus } from './virtual-scroller-scroll.js';
import type { VirtualScrollerScrollTarget as ScrollTarget } from './virtual-scroller-api-types.js';

/** The mutable counters of one scroll request. */
interface VirtualScrollerRun {
  index: number;
  corrections: number;
  ended: boolean;
}

type VirtualScrollerEnd = (status: WarVirtualScrollerStatus) => void;

/** Runs one scroll request until it settles. */
export abstract class VirtualScrollerScrollRequest extends VirtualScrollerScrollFrame {
  protected run(
    resolve: () => ScrollTarget | null,
    options: WarVirtualScrollerScrollOptions,
  ): Promise<WarVirtualScrollerResult> {
    return new Promise((done) => {
      const id = ++this.requestId;
      const wanted = options.behavior ?? this.defaultBehavior;
      const behavior =
        wanted === 'smooth' && this.reduced() ? 'instant' : wanted;
      const state = { index: 0, corrections: 0, ended: false };
      const { end, abort } = this.createRequestEnd(
        state,
        id,
        behavior,
        options,
        done,
      );
      if (options.signal?.aborted) return end('cancelled');
      const first = resolve();
      if (!first) return end('not-found');
      state.index = first.index;
      const dest = this.physical(first);
      const crossGap = (first.cross ?? this.scrollCross) - this.scrollCross;
      if (Math.abs(dest - this.scrollOffset) < 1 && Math.abs(crossGap) < 1) {
        this.send('scrollcomplete', { index: first.index, cancelled: false });
        return end('noop');
      }
      this.active = {
        id,
        finish: end,
        interrupt: options.interruptOnUserInput ?? this.interruptOnUserInput,
      };
      options.signal?.addEventListener('abort', abort);
      this.send('scrollrequeststart', { index: state.index, behavior });
      const arrive = () => this.applyArrival(state, first, resolve, end);
      if (behavior === 'instant') {
        this.applyScroll(dest, first.cross);
        void arrive();
        return;
      }
      this.applySmooth({ state, first, dest, resolve, end, arrive }, options);
    });
  }

  /** The settle callback of one scroll request. */
  protected createRequestEnd(
    state: VirtualScrollerRun,
    id: number,
    behavior: WarVirtualScrollerResult['effectiveBehavior'],
    options: WarVirtualScrollerScrollOptions,
    done: (result: WarVirtualScrollerResult) => void,
  ): { end: VirtualScrollerEnd; abort: () => void } {
      const abort = () => end('cancelled');
      const end = (status: WarVirtualScrollerStatus) => {
        if (state.ended) return;
        state.ended = true;
        options.signal?.removeEventListener('abort', abort);
        if (this.active?.id === id) this.active = null;
        const result = {
          status,
          index: state.index,
          offset: this.scrollOffset,
          effectiveBehavior: behavior,
          corrections: state.corrections,
        };
        this.send('scrollrequestend', result);
        done(result);
      };
    return { end, abort };
  }

  /** Reports arrival, then corrects the offset while sizes settle. */
  protected async applyArrival(
    state: VirtualScrollerRun,
    first: ScrollTarget,
    resolve: () => ScrollTarget | null,
    end: VirtualScrollerEnd,
  ): Promise<void> {
        this.send('scrollcomplete', { index: state.index, cancelled: false });
        const passes = first.fixed ? 0 : Math.max(0, this.maxCorrectionPasses);
        for (let pass = 1; pass <= passes; pass++) {
          await this.updateComplete;
          await new Promise((wait) => setTimeout(wait, 0));
          if (state.ended) return;
          const again = resolve();
          if (!again) return end('not-found');
          state.index = again.index;
          const delta = this.physical(again) - this.scrollOffset;
          if (Math.abs(delta) <= 1) break;
          this.applyScroll(this.physical(again), again.cross);
          state.corrections++;
          this.send('scrollcorrection', { pass, delta });
        }
        end('completed');
  }

  /** Animates the scroll frame by frame. */
  protected applySmooth(
    run: {
      state: VirtualScrollerRun;
      first: ScrollTarget;
      dest: number;
      resolve: () => ScrollTarget | null;
      end: VirtualScrollerEnd;
      arrive: () => Promise<void>;
    },
    options: WarVirtualScrollerScrollOptions,
  ): void {
    const { state, first, dest, resolve, end, arrive } = run;
      let begin = this.scrollOffset;
      const beginCross = this.scrollCross;
      const limit = Math.max(1, this.smoothScrollMaxDistance);
      if (first.cross === undefined && Math.abs(dest - begin) > limit) {
        begin = dest - Math.sign(dest - begin) * limit;
        this.setScroll(begin);
      }
      const length =
        options.duration ??
        (this.scrollDuration > 0
          ? this.scrollDuration
          : virtualScrollerDuration(dest - begin));
      const ease = virtualScrollerEase(options.easing ?? this.scrollEasing);
      const started = this.now();
      const step = () => {
        if (state.ended) return;
        const target = resolve();
        if (!target) return end('not-found');
        state.index = target.index;
        const to = this.physical(target);
        const progress =
          length <= 0 ? 1 : Math.min(1, (this.now() - started) / length);
        if (progress >= 1) {
          this.applyScroll(to, target.cross);
          void arrive();
          return;
        }
        const eased = ease(progress);
        this.applyScroll(
          begin + (to - begin) * eased,
          target.cross === undefined
            ? undefined
            : beginCross + (target.cross - beginCross) * eased,
        );
        this.frame(step);
      };
      this.frame(step);
  }

  protected indexTarget(
    raw: number,
    options: WarVirtualScrollerScrollOptions,
  ): ScrollTarget {
    this.rebuild();
    const last = this.totalItems - 1;
    const wanted = Number.isNaN(raw) ? 0 : Math.floor(raw);
    const index = Math.max(0, Math.min(last, wanted));
    const start = this.offsetOf(index) + this.scrollMarginStart;
    return {
      index,
      offset:
        virtualScrollerPaddedTarget(
          start,
          this.sizeOf(index),
          this.viewportSize,
          this.logicalOffset(),
          options.align ?? this.defaultAlign,
          this.scrollPaddingStart +
            this.stickyHeaderHeight +
            (this.rows ? this.insetFor(index) : 0),
          this.scrollPaddingEnd + this.stickyFooterHeight,
        ) + (options.offset ?? 0),
    };
  }

  protected settled(
    status: WarVirtualScrollerStatus,
    index = 0,
  ): Promise<WarVirtualScrollerResult> {
    return Promise.resolve({
      status,
      index,
      offset: this.scrollOffset,
      effectiveBehavior: this.defaultBehavior,
      corrections: 0,
    });
  }

  protected abstract insetFor(index: number): number;
}
