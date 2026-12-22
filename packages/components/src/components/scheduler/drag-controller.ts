import { featureModule } from '../../base/features.js';
import {
  applyGesture,
  updatePreview,
  type SchedulerGesture,
} from './drag-gesture.js';
import { getSpotAt, handleEdgeScroll } from './drag-locate.js';
import { getPathTarget } from './scheduler-input.js';
import { getState } from './scheduler-state.js';
import { getColumns } from './scheduler-view.js';
import type { WarScheduler } from './war-scheduler.js';

/** Press time, in ms, that starts a drag by touch, so that swipes still scroll. */
const LONG_PRESS = 350;

/** Moves, resizes and chooses time with a pointer. */
export class SchedulerDragController {
  private stop?: (keep: boolean) => void;

  constructor(private readonly host: WarScheduler) {}

  hostConnected(): void {
    this.host.renderRoot.addEventListener('pointerdown', this.handlePress);
  }

  hostDisconnected(): void {
    this.host.renderRoot.removeEventListener('pointerdown', this.handlePress);
    this.stop?.(false);
  }

  private readonly handlePress = (event: Event): void => {
    const pointer = event as PointerEvent;
    if (pointer.button !== 0 || this.host.readonly || this.stop) return;
    const gesture = getGesture(this.host, pointer);
    if (gesture) this.stop = this.handleDrag(gesture, pointer);
  };

  /** Follows the pointer until it is released; returns how to end early. */
  private handleDrag(
    gesture: SchedulerGesture,
    start: PointerEvent,
  ): (keep: boolean) => void {
    const touch = start.pointerType === 'touch';
    const target = start.composedPath()[0] as HTMLElement;
    const listeners = new AbortController();
    let isActive = false;
    const timer = touch
      ? setTimeout(() => (isActive = true), LONG_PRESS)
      : undefined;
    const end = (keep: boolean) => {
      clearTimeout(timer);
      listeners.abort();
      this.stop = undefined;
      if (!isActive || (!gesture.item && !getState(this.host).selection))
        return;
      this.handleSwallowClick();
      applyGesture(gesture, keep);
    };
    const move = (e: PointerEvent) => {
      const far = Math.hypot(
        e.clientX - start.clientX,
        e.clientY - start.clientY,
      );
      if (!isActive && far < (touch ? 10 : 4)) return;
      if (!isActive && touch) return end(false);
      isActive = true;
      this.handleFollow(gesture, e);
    };
    const options = { signal: listeners.signal };
    const hold = (e: Event) => isActive && e.preventDefault();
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

  private handleFollow(gesture: SchedulerGesture, event: PointerEvent): void {
    const root = this.host.renderRoot;
    const ctx = getState(this.host).context!;
    event.preventDefault();
    handleEdgeScroll(root, event.clientY);
    const days = gesture.columns.map((c) => c.day);
    const to = getSpotAt(root, ctx, days, event.clientX, event.clientY);
    if (to) updatePreview(gesture, to);
  }

  /** The click that follows a drag must not open anything. */
  private handleSwallowClick(): void {
    const root = this.host.renderRoot;
    const swallow = (event: Event) => event.stopPropagation();
    root.addEventListener('click', swallow, { capture: true });
    setTimeout(() =>
      root.removeEventListener('click', swallow, { capture: true }),
    );
  }
}

/** What a press begins: moving or resizing an event, or choosing free time. */
function getGesture(
  host: WarScheduler,
  event: PointerEvent,
): SchedulerGesture | undefined {
  const ctx = getState(host).context!;
  if (ctx.view === 'agenda') return undefined;
  const key = getPathTarget(event, '[data-key]')?.dataset['key'];
  const item = ctx.items.find((i) => i.key === key);
  if (key !== undefined && (!item || item.event.editable === false))
    return undefined;
  if (!item && !getPathTarget(event, '[data-col][data-row], [data-day]'))
    return undefined;
  if (getPathTarget(event, '[data-more]')) return undefined;
  const columns = getColumns(host, ctx, <T>(name: string) =>
    featureModule<T>(host, name),
  );
  const days = columns.map((c) => c.day);
  const from = getSpotAt(
    host.renderRoot,
    ctx,
    days,
    event.clientX,
    event.clientY,
  );
  const isResize = !!getPathTarget(event, '[data-resize]');
  return from && { host, columns, from, item, isResize };
}
