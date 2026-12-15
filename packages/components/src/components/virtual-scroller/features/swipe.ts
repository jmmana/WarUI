/** Swipe: swipe-to-reveal row actions (`swipeActions`). */
import { html, nothing, type TemplateResult } from 'lit';
import type { WarVirtualScroller } from '../war-virtual-scroller.js';

interface SwipeAction {
  id: string;
  label?: string;
}
interface SwipeHost {
  swipe: {
    index: number;
    x: number;
    y: number;
    dx: number;
    locked: boolean | null;
  } | null;
  swipeOpen: unknown;
  swipeActions: { leading?: SwipeAction[]; trailing?: SwipeAction[] } | null;
  swipeAngle: number;
  swipeThreshold: number;
  suppressClick: boolean;
  keyOf(index: number): unknown;
  requestUpdate(): void;
  send(name: string, detail: unknown): boolean;
  runSwipeAction(id: string): void;
}
const h = (host: WarVirtualScroller): SwipeHost =>
  host as unknown as SwipeHost;

export function moveSwipe(host: WarVirtualScroller, event: PointerEvent): void {
  const t = h(host);
  const s = t.swipe!;
  const dx = event.clientX - s.x;
  const dy = event.clientY - s.y;
  s.dx = dx;
  if (s.locked === null && Math.hypot(dx, dy) > 8) {
    const angle = (Math.atan2(Math.abs(dx), Math.abs(dy)) * 180) / Math.PI;
    s.locked = angle >= t.swipeAngle;
    if (!s.locked) t.swipe = null;
  }
  if (t.swipe?.locked) t.requestUpdate();
}

export function endSwipe(host: WarVirtualScroller): void {
  const t = h(host);
  const s = t.swipe!;
  t.swipe = null;
  if (!s.locked) return;
  t.suppressClick = true;
  setTimeout(() => (t.suppressClick = false), 0);
  const side = s.dx > 0 ? t.swipeActions?.leading : t.swipeActions?.trailing;
  if (!side?.length) return;
  const key = t.keyOf(s.index);
  if (Math.abs(s.dx) >= t.swipeThreshold * 2) {
    t.swipeOpen = undefined;
    t.send('swipeaction', { action: side[0]!.id, key });
  } else if (Math.abs(s.dx) >= t.swipeThreshold) t.swipeOpen = key;
  t.requestUpdate();
}

export function renderSwipe(
  host: WarVirtualScroller,
  i: number,
): TemplateResult | typeof nothing {
  const t = h(host);
  const actions = t.swipeActions;
  if (!actions) return nothing;
  const key = t.keyOf(i);
  if (t.swipeOpen !== key && !(t.swipe?.locked && t.swipe.index === i))
    return nothing;
  const side = (list: SwipeAction[] | undefined, edge: string) =>
    list?.length
      ? html`<span class="swipeactions" part="swipe-actions" data-edge=${edge}
          >${list.map(
            (a) =>
              html`<button
                type="button"
                data-action=${a.id}
                @click=${() => t.runSwipeAction(a.id)}
              >
                ${a.label ?? a.id}
              </button>`,
          )}</span
        >`
      : nothing;
  return html`${side(actions.leading, 'start')}${side(actions.trailing, 'end')}`;
}
