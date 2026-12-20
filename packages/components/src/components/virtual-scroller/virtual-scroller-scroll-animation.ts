import type { ScrollTarget } from './virtual-scroller-constants.js';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { virtualScrollerDuration, virtualScrollerEase, virtualScrollerPaddedTarget } from './virtual-scroller-scroll.js';
import type { WarVirtualScrollerResult, WarVirtualScrollerScrollOptions, WarVirtualScrollerStatus } from './virtual-scroller-scroll.js';
import { handleEdges, setScroll } from './virtual-scroller-scroll-tracking.js';
import { getViewportEl } from './virtual-scroller-viewport-metrics.js';
import { formatToRaw } from './virtual-scroller-scroll-restoration.js';
import { formatToPhysicalOffset, handleLogicalOffset } from './virtual-scroller-physical-offsets.js';
import { handleFrame } from './virtual-scroller-measure-phases.js';
import { handleRebuild } from './virtual-scroller-following.js';
import { handleInsetFor } from './virtual-scroller-sticky-headers.js';

/** Executes reduced for WarVirtualScroller. */
export function handleReduced(host: VirtualScrollerHost): boolean {
  const set = host.reducedMotion;
  const motion = host.motion as string;
  if (motion === 'reduced' || motion === 'reduce' || motion === 'none')
    return true;
  if (motion === 'full') return false;
  if (set === 'always') return true;
  if (set === 'never' || !host.respectReducedMotion) return false;
  if (set === true) return true;
  if (set === false) return false;
  return (
    typeof matchMedia === 'function' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Executes isProgrammaticScrolling for WarVirtualScroller. */
export function isProgrammaticScrolling(host: VirtualScrollerHost): boolean {
  return host.active !== null;
}

/** Executes cancelScroll for WarVirtualScroller. */
export function handleCancelScroll(host: VirtualScrollerHost): void {
  host.active?.finish('cancelled');
}

/** Executes interrupt for WarVirtualScroller. */
export function handleInterrupt(host: VirtualScrollerHost): void {
  if (host.active?.interrupt) host.active.finish('cancelled');
}

/** Executes applyScroll for WarVirtualScroller. */
export function applyScroll(host: VirtualScrollerHost, offset: number, cross?: number): void {
  if (cross === undefined) setScroll(host, offset);
  else {
    const el = getViewportEl(host);
    host.scrollOffset = offset;
    host.scrollCross = cross;
    if (el) {
      el.scrollTop = offset;
      el.scrollLeft = formatToRaw(host, cross);
    }
    host.requestUpdate();
  }
  handleEdges(host);
}

/** Executes physical for WarVirtualScroller. */
export function handlePhysical(host: VirtualScrollerHost, target: ScrollTarget): number {
  if (target.cross !== undefined) return target.offset;
  const max = Math.max(0, host.getTotalSize() - host.viewportSize);
  const value = target.physical
    ? target.offset
    : formatToPhysicalOffset(host, target.offset);
  return Math.max(0, Math.min(max, value));
}

/** Executes request for WarVirtualScroller. */
export function handleRequest(host: VirtualScrollerHost, resolve: () => ScrollTarget | null, options: WarVirtualScrollerScrollOptions,): Promise<WarVirtualScrollerResult> {
  if (host.requestPolicy === 'queue') {
    const next = host.chain.then(() => host.run(resolve, options));
    host.chain = next.catch(() => undefined);
    return next;
  }
  host.active?.finish('superseded');
  const next = host.run(resolve, options);
  host.chain = next;
  return next;
}

interface ScrollRun {
  host: VirtualScrollerHost;
  options: WarVirtualScrollerScrollOptions;
  resolve: () => ScrollTarget | null;
  id: number;
  behavior: 'instant' | 'smooth';
  index: number;
  corrections: number;
  ended: boolean;
  abort: () => void;
  done: (result: WarVirtualScrollerResult) => void;
}

/** Ends a scroll run once and reports its result. */
function endScrollRun(run: ScrollRun, status: WarVirtualScrollerStatus): void {
  if (run.ended) return;
  const { host } = run;
  run.ended = true;
  run.options.signal?.removeEventListener('abort', run.abort);
  if (host.active?.id === run.id) host.active = null;
  const result = {
    status,
    index: run.index,
    offset: host.scrollOffset,
    effectiveBehavior: run.behavior,
    corrections: run.corrections,
  };
  host.send('scrollrequestend', result);
  run.done(result);
}

/** Completes a scroll and corrects it while layout keeps moving the target. */
async function arriveAtTarget(run: ScrollRun, first: ScrollTarget): Promise<void> {
  const { host } = run;
  host.send('scrollcomplete', { index: run.index, cancelled: false });
  const passes = first.fixed ? 0 : Math.max(0, host.maxCorrectionPasses);
  for (let pass = 1; pass <= passes; pass++) {
    await host.updateComplete;
    await new Promise((wait) => setTimeout(wait, 0));
    if (run.ended) return;
    const again = run.resolve();
    if (!again) return endScrollRun(run, 'not-found');
    run.index = again.index;
    const delta = host.physical(again) - host.scrollOffset;
    if (Math.abs(delta) <= 1) break;
    host.applyScroll(host.physical(again), again.cross);
    run.corrections++;
    host.send('scrollcorrection', { pass, delta });
  }
  endScrollRun(run, 'completed');
}

/** Animates the scroll frame by frame towards a moving target. */
function animateScrollRun(run: ScrollRun, first: ScrollTarget, dest: number): void {
  const { host, options } = run;
  let begin = host.scrollOffset;
  const beginCross = host.scrollCross;
  const limit = Math.max(1, host.smoothScrollMaxDistance);
  if (first.cross === undefined && Math.abs(dest - begin) > limit) {
    begin = dest - Math.sign(dest - begin) * limit;
    setScroll(host, begin);
  }
  const length =
    options.duration ??
    (host.scrollDuration > 0
      ? host.scrollDuration
      : virtualScrollerDuration(dest - begin));
  const ease = virtualScrollerEase(options.easing ?? host.scrollEasing);
  const started = host.now();
  const step = () => {
    if (run.ended) return;
    const target = run.resolve();
    if (!target) return endScrollRun(run, 'not-found');
    run.index = target.index;
    const to = host.physical(target);
    const progress =
      length <= 0 ? 1 : Math.min(1, (host.now() - started) / length);
    if (progress >= 1) {
      host.applyScroll(to, target.cross);
      void arriveAtTarget(run, first);
      return;
    }
    const eased = ease(progress);
    host.applyScroll(
      begin + (to - begin) * eased,
      target.cross === undefined
        ? undefined
        : beginCross + (target.cross - beginCross) * eased,
    );
    handleFrame(host, step);
  };
  handleFrame(host, step);
}

/** Starts a resolved scroll run, instantly or animated. */
function startScrollRun(run: ScrollRun, first: ScrollTarget): void {
  const { host, options } = run;
  run.index = first.index;
  const dest = host.physical(first);
  const crossGap = (first.cross ?? host.scrollCross) - host.scrollCross;
  if (Math.abs(dest - host.scrollOffset) < 1 && Math.abs(crossGap) < 1) {
    host.send('scrollcomplete', { index: run.index, cancelled: false });
    return endScrollRun(run, 'noop');
  }
  host.active = {
    id: run.id,
    finish: (status) => endScrollRun(run, status),
    interrupt: options.interruptOnUserInput ?? host.interruptOnUserInput,
  };
  options.signal?.addEventListener('abort', run.abort);
  host.send('scrollrequeststart', { index: run.index, behavior: run.behavior });
  if (run.behavior === 'instant') {
    host.applyScroll(dest, first.cross);
    void arriveAtTarget(run, first);
    return;
  }
  animateScrollRun(run, first, dest);
}

/** Executes run for WarVirtualScroller. */
export function handleRun(host: VirtualScrollerHost, resolve: () => ScrollTarget | null, options: WarVirtualScrollerScrollOptions,): Promise<WarVirtualScrollerResult> {
  return new Promise((done) => {
    const wanted = options.behavior ?? host.defaultBehavior;
    const run: ScrollRun = {
      host,
      options,
      resolve,
      id: ++host.requestId,
      behavior: wanted === 'smooth' && handleReduced(host) ? 'instant' : wanted,
      index: 0,
      corrections: 0,
      ended: false,
      abort: () => endScrollRun(run, 'cancelled'),
      done,
    };
    if (options.signal?.aborted) return endScrollRun(run, 'cancelled');
    const first = resolve();
    if (!first) return endScrollRun(run, 'not-found');
    startScrollRun(run, first);
  });
}

/** Executes indexTarget for WarVirtualScroller. */
export function handleIndexTarget(host: VirtualScrollerHost, raw: number, options: WarVirtualScrollerScrollOptions,): ScrollTarget {
  handleRebuild(host);
  const last = host.totalItems - 1;
  const wanted = Number.isNaN(raw) ? 0 : Math.floor(raw);
  const index = Math.max(0, Math.min(last, wanted));
  const start = host.offsetOf(index) + host.scrollMarginStart;
  return {
    index,
    offset:
      virtualScrollerPaddedTarget(
        start,
        host.sizeOf(index),
        host.viewportSize,
        handleLogicalOffset(host),
        options.align ?? host.defaultAlign,
        host.scrollPaddingStart +
          host.stickyHeaderHeight +
          (host.rows ? handleInsetFor(host, index) : 0),
        host.scrollPaddingEnd + host.stickyFooterHeight,
      ) + (options.offset ?? 0),
  };
}

/** Executes settled for WarVirtualScroller. */
export function handleSettled(host: VirtualScrollerHost, status: WarVirtualScrollerStatus, index = 0,): Promise<WarVirtualScrollerResult> {
  return Promise.resolve({
    status,
    index,
    offset: host.scrollOffset,
    effectiveBehavior: host.defaultBehavior,
    corrections: 0,
  });
}
