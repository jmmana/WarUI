import { setupDrawerConnection, teardownDrawerConnection } from './drawer-lifecycle.js';
import { DrawerBaseLifecycle } from './drawer-base-lifecycle.js';
import type * as Swipe from './features/swipe.js';
import type { WarDrawerState, WarDrawerReason, WarDrawerMetrics } from './drawer-types.js';
import { getDrawerHost } from './drawer-host.js';
import { prefetchContent, metrics, applyModeMap, restoreContent, syncContent, snaps, snapTo, resetSize, vertical, panelElement, pixels, room, growth, snapPixels, writeHash, syncBack, detectDirection, syncDirection, syncOffsets, requestedSize, mountContent, destroyContent, state, resolvedPlacement, measureScrollEnd, reportSize } from './drawer-layout.js';
import { a11yReport, diagnose, syncTestIds, warnConfiguration } from './drawer-diagnostics.js';
import { onBodyScroll, onSwipeDown, onSwipeMove, onSwipeUp, onSwipeCancel, onHotkey, onNavigate, onHash, onBack, onKeyboard, onViewport, onPeek, onKeydown, onCancel, onScrimClick, onFooterSlot } from './drawer-events.js';
import { closed } from './drawer-transitions.js';

/** Conexión al DOM, layout, snap, dirección, contenido, eventos y diagnóstico de `WarDrawer`. */
export class DrawerBaseBehavior extends DrawerBaseLifecycle {
  /** Loads the content now; later calls share the first result. */
  prefetchContent(): Promise<void> { return prefetchContent(getDrawerHost(this)); }

  private onBodyScroll = (event: Event): void => onBodyScroll(getDrawerHost(this), event);

  get metrics(): WarDrawerMetrics { return metrics(getDrawerHost(this)); }

  private applyModeMap(): void { applyModeMap(getDrawerHost(this)); }

  private restoreContent(): void { restoreContent(getDrawerHost(this)); }

  private syncContent(): void { syncContent(getDrawerHost(this)); }

  private get snaps(): string[] { return snaps(getDrawerHost(this)); }

  /** Move to a snap point; out of range values are clamped. */
  snapTo(index: number): void { snapTo(getDrawerHost(this), index); }

  /** Forget the size chosen with the handle. */
  resetSize(): void { resetSize(getDrawerHost(this)); }

  private get vertical(): boolean { return vertical(getDrawerHost(this)); }

  private panelElement(): HTMLElement | null { return panelElement(getDrawerHost(this)); }

  private pixels(): number { return pixels(getDrawerHost(this)); }

  /** Space the drawer can grow into. */
  private room(): number { return room(getDrawerHost(this)); }

  /** +1 when moving the pointer right or down makes the drawer bigger. */
  private get growth(): number { return growth(getDrawerHost(this)); }

  private snapPixels(): number[] { return snapPixels(getDrawerHost(this)); }

  private readonly onSwipeDown = (event: PointerEvent): void => onSwipeDown(getDrawerHost(this), event);

  private readonly onSwipeMove = (event: PointerEvent): void => onSwipeMove(getDrawerHost(this), event);

  private readonly onSwipeUp = (event: PointerEvent): void => onSwipeUp(getDrawerHost(this), event);

  private readonly onSwipeCancel = (): void => onSwipeCancel(getDrawerHost(this));

  private readonly onHotkey = (event: KeyboardEvent): void => onHotkey(getDrawerHost(this), event);

  private readonly onNavigate = (): void => onNavigate(getDrawerHost(this));

  private readonly onHash = (): void => onHash(getDrawerHost(this));

  private writeHash(open: boolean): void { writeHash(getDrawerHost(this), open); }

  /** Adds one history entry while open, so Back closes the drawer instead of leaving the page. */
  private syncBack(open: boolean): void { syncBack(getDrawerHost(this), open); }

  private readonly onBack = (): void => onBack(getDrawerHost(this));

  /** The direction of the first strong character in `text`, or `null` when there is none. */
  detectDirection(text: string): 'ltr' | 'rtl' | null { return detectDirection(getDrawerHost(this), text); }

  private syncDirection(): void { syncDirection(getDrawerHost(this)); }

  /** The accessibility codes reported so far for this instance. */
  get a11yReport(): readonly string[] { return a11yReport(getDrawerHost(this)); }

  private diagnose(): void { diagnose(getDrawerHost(this)); }

  private readonly onKeyboard = (): void => onKeyboard(getDrawerHost(this));

  private syncTestIds(): void { syncTestIds(getDrawerHost(this)); }

  private warnConfiguration(): void { warnConfiguration(getDrawerHost(this)); }

  private readonly onMessages = (): void => this.requestUpdate();

  private syncOffsets(): void { syncOffsets(getDrawerHost(this)); }

  private readonly onViewport = (): void => onViewport(getDrawerHost(this));

  private readonly onPeek = (event: Event): void => onPeek(getDrawerHost(this), event);

  private requestedSize(): string { return requestedSize(getDrawerHost(this)); }

  private mountContent(reason: WarDrawerReason): void { mountContent(getDrawerHost(this), reason); }

  private destroyContent(reason: WarDrawerReason): void { destroyContent(getDrawerHost(this), reason); }

  /** Lifecycle state; mirrored on the `data-state` attribute. */
  get state(): WarDrawerState { return state(getDrawerHost(this)); }

  /** The physical edge the drawer is anchored to. */
  get resolvedPlacement(): 'left' | 'right' | 'top' | 'bottom' { return resolvedPlacement(getDrawerHost(this)); }

  override connectedCallback(): void {
    super.connectedCallback();
    setupDrawerConnection(getDrawerHost(this));
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    teardownDrawerConnection(getDrawerHost(this));
  }

  private measureScrollEnd = (): void => measureScrollEnd(getDrawerHost(this));

  private reportSize(): void { reportSize(getDrawerHost(this)); }

  private readonly onKeydown = (event: KeyboardEvent): void => onKeydown(getDrawerHost(this), event);

  private readonly onCancel = (event: Event): void => onCancel(getDrawerHost(this), event);

  private readonly onScrimClick = (event: MouseEvent): void => onScrimClick(getDrawerHost(this), event);

  private readonly onFooterSlot = (event: Event): void => onFooterSlot(getDrawerHost(this), event);
}
