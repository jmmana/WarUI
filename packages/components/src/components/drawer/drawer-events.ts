import type * as Layout from './features/layout.js';
import type * as Resize from './features/resize.js';
import type * as Routing from './features/routing.js';
import type * as Swipe from './features/swipe.js';
import type { WarDrawerBackdropDetail } from './drawer-types.js';
import type { DrawerHost } from './drawer-host.js';
import type { WarDrawer } from './war-drawer.js';

/** Handles onBodyScroll callback for WarDrawer. */
export function onBodyScroll(host: DrawerHost, event: Event): void {
  const body = event.currentTarget as HTMLElement;
  const end = body.scrollHeight - body.clientHeight - body.scrollTop <= 1;
  if (end === host.scrolledToEnd) return;
  host.scrolledToEnd = end;
  if (end) host.emit('scroll-end', { scrollTop: body.scrollTop });
}

/** Handles onSwipeDown callback for WarDrawer. */
export function onSwipeDown(host: DrawerHost, event: PointerEvent): void {
  host.feature<typeof Swipe>('swipe')?.down(host as unknown as WarDrawer, event);
}

/** Handles onSwipeMove callback for WarDrawer. */
export function onSwipeMove(host: DrawerHost, event: PointerEvent): void {
  host.feature<typeof Swipe>('swipe')?.move(host as unknown as WarDrawer, event);
}

/** Handles onSwipeUp callback for WarDrawer. */
export function onSwipeUp(host: DrawerHost, event: PointerEvent): void {
  host.feature<typeof Swipe>('swipe')?.up(host as unknown as WarDrawer, event);
}

/** Handles onSwipeCancel callback for WarDrawer. */
export function onSwipeCancel(host: DrawerHost): void {
  host.feature<typeof Swipe>('swipe')?.cancel(host as unknown as WarDrawer);
}

/** Handles onHotkey callback for WarDrawer. */
export function onHotkey(host: DrawerHost, event: KeyboardEvent): void {
  host.feature<typeof Routing>('routing')?.onHotkey(host as unknown as WarDrawer, event);
}

/** Handles onNavigate callback for WarDrawer. */
export function onNavigate(host: DrawerHost): void {
  host.feature<typeof Routing>('routing')?.onNavigate(host as unknown as WarDrawer);
}

/** Handles onHash callback for WarDrawer. */
export function onHash(host: DrawerHost): void {
  host.feature<typeof Routing>('routing')?.onHash(host as unknown as WarDrawer);
}

/** Handles onBack callback for WarDrawer. */
export function onBack(host: DrawerHost): void {
  host.feature<typeof Routing>('routing')?.onBack(host as unknown as WarDrawer);
}

/** Handles onKeyboard callback for WarDrawer. */
export function onKeyboard(host: DrawerHost): void {
  host.feature<typeof Layout>('layout')?.onKeyboard(host as unknown as WarDrawer);
}

/** Handles onViewport callback for WarDrawer. */
export function onViewport(host: DrawerHost): void {
  host.applyModeMap();
  const resize = host.feature<typeof Resize>('resize');
  if (host.persistKey && resize && host.keyLoaded !== resize.storageKey(host as unknown as WarDrawer))
    resize.loadSize(host as unknown as WarDrawer);
  if (host.sizeMap) host.requestUpdate();
}

/** Handles onPeek callback for WarDrawer. */
export function onPeek(host: DrawerHost, event: Event): void {
  host.feature<typeof Resize>('resize')?.onPeek(host as unknown as WarDrawer, event);
}

/** Handles onKeydown callback for WarDrawer. */
export function onKeydown(host: DrawerHost, event: KeyboardEvent): void {
  if (event.key !== 'Escape' || host.mode === 'permanent') return;
  if (event.defaultPrevented) return;
  event.preventDefault();
  event.stopPropagation();
  if (!host.noEscapeClose) void host.request(false, 'escape', 'user');
}

/** Handles onCancel callback for WarDrawer. */
export function onCancel(host: DrawerHost, event: Event): void {
  event.preventDefault();
  if (!host.noEscapeClose) void host.request(false, 'escape', 'user');
}

/** Handles onScrimClick callback for WarDrawer. */
export function onScrimClick(host: DrawerHost, event: MouseEvent): void {
  if (!host.pressedScrim) return;
  host.pressedScrim = false;
  host.emit<WarDrawerBackdropDetail>('backdrop-click', {
    originalEvent: event,
  });
  if (!host.noBackdropClose) void host.request(false, 'backdrop', 'user');
}

/** Handles onFooterSlot callback for WarDrawer. */
export function onFooterSlot(host: DrawerHost, event: Event): void {
  const filled = (event.target as HTMLSlotElement).assignedNodes().length > 0;
  if (filled === host.footerFilled) return;
  host.footerFilled = filled;
  host.requestUpdate();
}
