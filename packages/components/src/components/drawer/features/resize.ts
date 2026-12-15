/**
 * Drawer resizing, snap points, size persistence, breakpoint sizeMap,
 * collapsed rail and hover peek.
 * Roadmap IDs: DRAW-A03-F01, DRAW-A03-F02, DRAW-A03-F03, DRAW-A03-F04, DRAW-A03-F05.
 */
import { css, html, nothing } from 'lit';
import type {
  WarDrawer,
  WarDrawerResizeDetail,
  WarDrawerSnapDetail,
} from '../war-drawer.js';
import type { DrawerInternals } from './internals.js';

const internal = (host: WarDrawer) => host as unknown as DrawerInternals;

export const styles = css`
  .handle {
    position: absolute;
    touch-action: none;
    background: color-mix(
      in srgb,
      var(--war-color-on-surface) 20%,
      transparent
    );
  }
  .handle:hover,
  .handle:focus-visible {
    background: var(--war-color-focus, var(--war-color-on-surface));
  }
  .left .handle,
  .right .handle {
    top: 0;
    bottom: 0;
    width: 8px;
    cursor: ew-resize;
  }
  .top .handle,
  .bottom .handle {
    left: 0;
    right: 0;
    height: 8px;
    cursor: ns-resize;
  }
  .left .handle {
    right: 0;
  }
  .right .handle {
    left: 0;
  }
  .top .handle {
    bottom: 0;
  }
  .bottom .handle {
    top: 0;
  }
  .handle:focus-visible {
    outline: 2px solid var(--war-color-focus, currentColor);
    outline-offset: -2px;
  }
  .handle::after {
    content: '';
    position: absolute;
    inset: 0;
  }
  .left .handle::after,
  .right .handle::after {
    inset-inline: -8px;
  }
  .top .handle::after,
  .bottom .handle::after {
    inset-block: -8px;
  }
  :host([collapsed]) .body,
  :host([collapsed]) header {
    padding-inline: var(--war-space-2, 0.5rem);
    overflow: hidden;
    white-space: nowrap;
  }
`;

export function breakpoint(host: WarDrawer): number | undefined {
  return Object.keys(host.sizeMap ?? {})
    .map(Number)
    .filter((width) => width <= window.innerWidth)
    .sort((a, b) => b - a)[0];
}

export function storageKey(host: WarDrawer): string {
  const at = breakpoint(host);
  return `war-drawer:${host.persistKey}${at === undefined ? '' : `:${at}`}`;
}

export function store(host: WarDrawer, value: string | null): void {
  if (!host.persistKey) return;
  try {
    const key = storageKey(host);
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Storage can be blocked; resizing still works for this visit.
  }
}

export function loadSize(host: WarDrawer): void {
  const self = internal(host);
  self.keyLoaded = storageKey(host);
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(self.keyLoaded);
  } catch {
    // Blocked storage: start at the default size.
  }
  self.resized = saved && /^\d+px$/.test(saved) ? saved : '';
  self.requestUpdate();
}

export function snapTo(host: WarDrawer, index: number): void {
  const self = internal(host);
  const snaps = self.snaps;
  if (!snaps.length) return;
  const next = Math.max(0, Math.min(snaps.length - 1, index));
  self.resized = '';
  const moved = next !== host.snapIndex;
  host.snapIndex = next;
  self.requestUpdate();
  if (moved)
    self.emit<WarDrawerSnapDetail>('snap-change', {
      index: next,
      size: snaps[next]!,
    });
}

function resizeTo(host: WarDrawer, px: number): void {
  const self = internal(host);
  self.resized = `${Math.round(Math.max(48, Math.min(self.room(), px)))}px`;
  self.requestUpdate();
  void host.updateComplete.then(() => {
    self.emit<WarDrawerResizeDetail>('resize', { size: self.resized });
    self.requestUpdate();
  });
}

function nearestSnap(host: WarDrawer, px: number): number {
  const sizes = internal(host).snapPixels();
  return sizes.reduce(
    (best, size, i) =>
      Math.abs(size - px) < Math.abs(sizes[best]! - px) ? i : best,
    0,
  );
}

function onHandleDown(host: WarDrawer, event: PointerEvent): void {
  const self = internal(host);
  event.preventDefault();
  const handle = event.currentTarget as HTMLElement;
  handle.setPointerCapture?.(event.pointerId);
  handle.focus();
  self.drag = {
    pointer: self.vertical ? event.clientY : event.clientX,
    start: self.pixels(),
    size: self.pixels(),
  };
}

function onHandleMove(host: WarDrawer, event: PointerEvent): void {
  const self = internal(host);
  if (!self.drag) return;
  const at = self.vertical ? event.clientY : event.clientX;
  self.drag.size = self.drag.start + (at - self.drag.pointer) * self.growth;
  resizeTo(host, self.drag.size);
}

function onHandleUp(host: WarDrawer): void {
  const self = internal(host);
  const drag = self.drag;
  self.drag = null;
  if (!drag || drag.size === drag.start) return;
  if (drag.size < host.collapseThreshold) {
    self.resized = '';
    host.collapsed = true;
    self.emit<WarDrawerResizeDetail>('resize', { size: host.railSize });
    return;
  }
  if (self.snaps.length) snapTo(host, nearestSnap(host, drag.size));
  else store(host, self.resized);
}

function onHandleKey(host: WarDrawer, event: KeyboardEvent): void {
  const self = internal(host);
  const [less, more] = self.vertical
    ? ['ArrowUp', 'ArrowDown']
    : ['ArrowLeft', 'ArrowRight'];
  const sign =
    event.key === more ? self.growth : event.key === less ? -self.growth : 0;
  const edge = event.key === 'Home' ? -1 : event.key === 'End' ? 1 : 0;
  if (!sign && !edge && event.key !== 'Enter') return;
  event.preventDefault();
  if (self.snaps.length) {
    if (edge) snapTo(host, edge < 0 ? 0 : self.snaps.length - 1);
    else if (sign) snapTo(host, host.snapIndex + sign);
    else snapTo(host, (host.snapIndex + 1) % self.snaps.length);
    return;
  }
  if (event.key === 'Enter') return host.resetSize();
  if (edge) resizeTo(host, edge < 0 ? 48 : self.room());
  else resizeTo(host, self.pixels() + sign * (event.shiftKey ? 64 : 16));
  store(host, self.resized);
}

export function onPeek(host: WarDrawer, event: Event): void {
  const self = internal(host);
  const peeking =
    host.expandOnHover &&
    (event.type === 'pointerenter' || event.type === 'focusin');
  if (peeking === self.peeking) return;
  self.peeking = peeking;
  self.requestUpdate();
}

export function render(host: WarDrawer) {
  if (!host.resizable || host.fullscreen || host.collapsed) return nothing;
  const self = internal(host);
  const snaps = self.snaps;
  const now = snaps.length ? host.snapIndex : self.pixels();
  return html`<div
    part="handle"
    class="handle"
    role="separator"
    tabindex="0"
    aria-orientation=${self.vertical ? 'horizontal' : 'vertical'}
    aria-label=${host.resizeLabel || self.i18n.message('drawerResize')}
    aria-valuemin=${snaps.length ? 0 : 48}
    aria-valuemax=${snaps.length ? snaps.length - 1 : self.room()}
    aria-valuenow=${now}
    aria-valuetext=${
      snaps.length
        ? snaps[host.snapIndex]!
        : `${new Intl.NumberFormat(self.i18n.locale).format(now)} px`
    }
    @pointerdown=${(event: PointerEvent) => onHandleDown(host, event)}
    @pointermove=${(event: PointerEvent) => onHandleMove(host, event)}
    @pointerup=${() => onHandleUp(host)}
    @pointercancel=${() => onHandleUp(host)}
    @keydown=${(event: KeyboardEvent) => onHandleKey(host, event)}
    @dblclick=${() => host.resetSize()}
  ></div>`;
}
