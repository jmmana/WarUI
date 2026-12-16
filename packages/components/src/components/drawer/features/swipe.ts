/**
 * Drawer swipe-to-close, edge-swipe open, drag grabber and velocity settle.
 * Roadmap IDs: DRAW-A05-F01, DRAW-A05-F02, DRAW-A05-F03, DRAW-A05-F04.
 */
import { css, html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { DrawerSwipe, type WarDrawerSwipeDetail } from '../drawer-swipe.js';
import type { WarDrawer } from '../war-drawer.js';
import type { DrawerInternals } from './internals.js';

const internal = (host: WarDrawer) => host as unknown as DrawerInternals;
const swipes = new WeakMap<WarDrawer, DrawerSwipe>();

export const styles = css`
  .grabber {
    align-self: center;
    flex: none;
    inline-size: 3rem;
    block-size: 0.375rem;
    margin-block-start: var(--war-space-2, 0.5rem);
    border-radius: 1rem;
    background: color-mix(
      in srgb,
      var(--war-color-on-surface) 35%,
      transparent
    );
    cursor: grab;
    touch-action: none;
  }
  .left header,
  .right header {
    touch-action: pan-y;
  }
  .top header,
  .bottom header {
    touch-action: none;
  }
  .left .body,
  .right .body {
    touch-action: pan-y;
  }
  .edge {
    position: fixed;
    z-index: var(--war-drawer-layer, 1000);
    touch-action: none;
  }
  :host([contained]) .edge {
    position: absolute;
  }
  .edge.left,
  .edge.right {
    inset-block: 0;
    inline-size: var(--size);
  }
  .edge.top,
  .edge.bottom {
    inset-inline: 0;
    block-size: var(--size);
  }
  .edge.left {
    left: var(--war-drawer-edge-offset, 0);
  }
  .edge.right {
    right: var(--war-drawer-edge-offset, 0);
  }
  .edge.top {
    top: var(--war-drawer-edge-offset, 0);
  }
  .edge.bottom {
    bottom: var(--war-drawer-edge-offset, 0);
  }
`;

function settleBy(host: WarDrawer, remaining: number, velocity: number): void {
  const self = internal(host);
  const speed = Math.max(Math.abs(velocity), 0.2);
  const ms = Math.round(Math.min(400, Math.max(80, remaining / speed)));
  host.style.setProperty('--war-drawer-duration', `${ms}ms`);
  host.style.setProperty('--war-drawer-exit-duration', `${ms}ms`);
  clearTimeout(self.settleTimer);
  self.settleTimer = window.setTimeout(() => {
    host.style.removeProperty('--war-drawer-duration');
    host.style.removeProperty('--war-drawer-exit-duration');
  }, ms + 60);
  self.emit('settle', { duration: ms, velocity });
}

function controller(host: WarDrawer): DrawerSwipe {
  let swipe = swipes.get(host);
  if (swipe) return swipe;
  const self = internal(host);
  swipe = new DrawerSwipe({
    element: host,
    get edge() {
      return host.resolvedPlacement;
    },
    get region() {
      return host.dragRegion;
    },
    get threshold() {
      return host.swipeThreshold;
    },
    get flick() {
      return host.velocityThreshold;
    },
    get snapSizes() {
      return self.snapPixels();
    },
    get snapIndex() {
      return host.snapIndex;
    },
    panel: () => self.panelElement(),
    scrim: () => host.renderRoot.querySelector<HTMLElement>('.scrim'),
    report: (type, detail) =>
      self.emit<WarDrawerSwipeDetail>(`swipe-${type}`, detail, {
        cancelable: type === 'start',
      }),
    close: (detail) => void self.request(false, 'swipe', 'user', { ...detail }),
    snap: (index) => host.snapTo(index),
    settle: (remaining, velocity) => {
      if (host.velocitySettle) settleBy(host, remaining, velocity);
    },
  });
  swipes.set(host, swipe);
  return swipe;
}

export function down(host: WarDrawer, event: PointerEvent): void {
  if (host.swipeToClose && host.mode !== 'permanent' && !host.fullscreen)
    controller(host).down(event);
}

export function move(host: WarDrawer, event: PointerEvent): void {
  swipes.get(host)?.move(event);
}

export function up(host: WarDrawer, event: PointerEvent): void {
  swipes.get(host)?.up(event);
}

export function cancel(host: WarDrawer): void {
  swipes.get(host)?.cancel();
}

function onEdgeDown(host: WarDrawer, event: PointerEvent): void {
  (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  internal(host).edgeStart = { x: event.clientX, y: event.clientY };
}

function onEdgeMove(host: WarDrawer, event: PointerEvent): void {
  const self = internal(host);
  const start = self.edgeStart;
  if (!start) return;
  const side = host.resolvedPlacement;
  const dx = event.clientX - start.x;
  const dy = event.clientY - start.y;
  const inward = { left: dx, right: -dx, top: dy, bottom: -dy }[side];
  const across = Math.abs(self.vertical ? dx : dy);
  if (inward < 32 || across > inward) return;
  self.edgeStart = null;
  void self.request(true, 'swipe', 'user', {
    pointerType: event.pointerType,
    distance: inward,
  });
}

function onEdgeUp(host: WarDrawer): void {
  internal(host).edgeStart = null;
}

export function render(
  host: WarDrawer,
  where: 'grabber' | 'edge',
  modal?: boolean,
) {
  if (where === 'grabber') {
    return host.swipeToClose && host.dragRegion === 'handle'
      ? html`<div part="grabber" class="grabber" aria-hidden="true"></div>`
      : nothing;
  }
  const self = internal(host);
  if (!host.edgeSwipe || !modal || self.phase !== 'closed') return nothing;
  return html`<div
    part="edge"
    class="edge ${host.resolvedPlacement}"
    style=${styleMap({ '--size': `${host.edgeSize}px` })}
    aria-hidden="true"
    @pointerdown=${(event: PointerEvent) => onEdgeDown(host, event)}
    @pointermove=${(event: PointerEvent) => onEdgeMove(host, event)}
    @pointerup=${() => onEdgeUp(host)}
    @pointercancel=${() => onEdgeUp(host)}
  ></div>`;
}
