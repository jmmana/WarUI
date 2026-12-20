import { VirtualizerState, schedule } from './virtual-scroller-virtualizer-state.js';
import { indexAt } from './virtual-scroller-virtualizer-range-window.js';
import { notify } from './virtual-scroller-virtualizer-range-events.js';
import type { WarVirtualizerReason, WarVirtualizerScrollElement } from './virtual-scroller-virtualizer-types.js';

export function readOffset<T>(state: VirtualizerState<T>, el: WarVirtualizerScrollElement): number {
    if (state.options.useWindowScroll)
      return (el.scrollY ?? el.scrollTop ?? 0) - state.margin + state.margin;
    const raw = state.options.horizontal ? (el.scrollLeft ?? 0) : (el.scrollTop ?? 0);
    return state.options.horizontal && state.options.rtl ? Math.abs(raw) : raw;
  }

export function readSize<T>(state: VirtualizerState<T>, el: WarVirtualizerScrollElement): number {
    if (state.options.useWindowScroll) return el.innerHeight ?? el.clientHeight ?? 0;
    return (state.options.horizontal ? el.clientWidth : el.clientHeight) ?? 0;
  }

export function onOffset<T>(state: VirtualizerState<T>, next: number, reason: WarVirtualizerReason = 'user'): void {
    if (state.destroyed) return;
    const previous = state.offset;
    state.offset = next;
    if (reason === 'user' && !state.scrolling) {
      state.scrolling = true;
      state.options.onScrollStart?.();
    }
    const now = Date.now();
    if (
      (state.options.eventThrottle ?? 0) === 0 ||
      now - state.lastThrottle >= (state.options.eventThrottle ?? 0)
    ) {
      state.lastThrottle = now;
      if (next !== previous) {
        state.options.onScrollOffsetChange?.(next, reason);
        const index = indexAt(state, next - state.margin);
        if (indexAt(state, previous - state.margin) !== index)
          state.options.onScrollIndexChange?.(index, reason);
      }
    }
    if (reason === 'user') {
      clearTimeout(state.endTimer);
      state.endTimer = setTimeout(() => {
        state.scrolling = false;
        state.options.onScrollEnd?.();
      }, state.options.scrollEndDelay ?? 120);
      if (
        state.controlled &&
        state.options.scrollOffset !== undefined &&
        state.options.scrollOffset !== next
      )
        schedule(state, () => {
          if (state.destroyed || !state.element) return;
          const wanted = state.options.scrollOffset ?? state.applied;
          if (wanted !== state.offset) {
            write(state, wanted);
            state.offset = wanted;
            notify(state);
          }
        });
    }
    notify(state);
  }

export function write<T>(state: VirtualizerState<T>, value: number): void {
    if (!state.element) return;
    if (state.options.useWindowScroll) state.element.scrollTo?.(0, value);
    else if (state.options.horizontal) state.element.scrollLeft = value;
    else state.element.scrollTop = value;
  }

export function settleScroll<T>(state: VirtualizerState<T>): Promise<void> {
  return new Promise((done) => schedule(state, () => done()));
}
