import { featureModule } from '../../base/features.js';
import { finish, preview, type SchedulerGesture } from './drag-gesture.js';
import { locate, scrollAtEdge } from './drag-locate.js';
import { pathTarget } from './scheduler-input.js';
import { getState } from './scheduler-state.js';
import { columnsOf } from './scheduler-view.js';
import type { WarScheduler } from './war-scheduler.js';

/** Press time, in ms, that starts a drag by touch, so that swipes still scroll. */
const LONG_PRESS = 350;

/** Moves, resizes and chooses time with a pointer. */
export class SchedulerDragController {
  private stop?: (keep: boolean) => void;

  constructor(private readonly host: WarScheduler) {}

  hostConnected(): void {
    this.host.renderRoot.addEventListener('pointerdown', this.press);
  }

  hostDisconnected(): void {
    this.host.renderRoot.removeEventListener('pointerdown', this.press);
    this.stop?.(false);
  }

  private readonly press = (event: Event): void => {
    const pointer = event as PointerEvent;
    if (pointer.button !== 0 || this.host.readonly || this.stop) return;
    const gesture = readGesture(this.host, pointer);
    if (gesture) this.stop = this.track(gesture, pointer);
  };

  /** Follows the pointer until it is released; returns how to end early. */
  private track(
    gesture: SchedulerGesture,
    start: PointerEvent,
  ): (keep: boolean) => void {
    const touch = start.pointerType === 'touch';
    const target = start.composedPath()[0] as HTMLElement;
    const listeners = new AbortController();
    let active = false;
    const timer = touch
      ? setTimeout(() => (active = true), LONG_PRESS)
      : undefined;
    const end = (keep: boolean) => {
      clearTimeout(timer);
      listeners.abort();
      this.stop = undefined;
      if (!active || (!gesture.item && !getState(this.host).selection)) return;
      this.swallowClick();
      finish(gesture, keep);
    };
    const move = (e: PointerEvent) => {
      const far = Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY);
      if (!active && far < (touch ? 10 : 4)) return;
      if (!active && touch) return end(false);
      active = true;
      this.follow(gesture, e);
    };
    const options = { signal: listeners.signal };
    const hold = (e: Event) => active && e.preventDefault();
    target.addEventListener('touchmove', hold, { ...options, passive: false });
    window.addEventListener('pointermove', move, options);
    window.addEventListener('pointerup', () => end(true), options);
    window.addEventListener('pointercancel', () => end(false), options);
    window.addEventListener(
      'keydown',
      (e) => e.key === 'Escape' && end(false),
      options,
    );
    return end;
  }

  private follow(gesture: SchedulerGesture, event: PointerEvent): void {
    const root = this.host.renderRoot;
    const ctx = getState(this.host).context!;
    event.preventDefault();
    scrollAtEdge(root, event.clientY);
    const days = gesture.columns.map((c) => c.day);
    const to = locate(root, ctx, days, event.clientX, event.clientY);
    if (to) preview(gesture, to);
  }

  /** The click that follows a drag must not open anything. */
  private swallowClick(): void {
    const root = this.host.renderRoot;
    const swallow = (event: Event) => event.stopPropagation();
    root.addEventListener('click', swallow, { capture: true });
    setTimeout(() =>
      root.removeEventListener('click', swallow, { capture: true }),
    );
  }
}

/** What a press begins: moving or resizing an event, or choosing free time. */
function readGesture(
  host: WarScheduler,
  event: PointerEvent,
): SchedulerGesture | undefined {
  const ctx = getState(host).context!;
  if (ctx.view === 'agenda') return undefined;
  const key = pathTarget(event, '[data-key]')?.dataset['key'];
  const item = ctx.items.find((i) => i.key === key);
  if (key !== undefined && (!item || item.event.editable === false))
    return undefined;
  if (!item && !pathTarget(event, '[data-col][data-row], [data-day]'))
    return undefined;
  if (pathTarget(event, '[data-more]')) return undefined;
  const columns = columnsOf(host, ctx, <T>(name: string) =>
    featureModule<T>(host, name),
  );
  const days = columns.map((c) => c.day);
  const from = locate(host.renderRoot, ctx, days, event.clientX, event.clientY);
  const isResize = !!pathTarget(event, '[data-resize]');
  return from && { host, columns, from, item, isResize };
}
