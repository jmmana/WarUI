import { SheetBaseLifecycle } from './sheet-base-lifecycle.js';
import type { WarBottomSheetDetent, WarBottomSheetSnapPoint } from './sheet-geometry.js';
import type { WarBottomSheetReason, Gesture } from './sheet-types.js';
import { getBottomSheetHost } from './sheet-host.js';
import { height } from './sheet-api.js';
import { request } from './sheet-transitions.js';
import { surface, body, hostSize, keyboard, points, selectProfile, contentHeight, initialSnap, layout, paint, rest, settle, settled, storedSnap, reserve, proposeSnap } from './sheet-layout.js';
import { startGesture, moveGesture, canDragDismiss, endGesture, onPointerDown, onPointerMove, onPointerEnd, onTouchStart, onTouchMove, onTouchEnd, release } from './sheet-gestures.js';
import { isTop, dismiss, onKeydown, onCancel, tabbables, deepActive, trap, focusInitial, restoreTriggerFocus, onHandleKey, onTriggerClick, onSubmit, onFocusIn, restoreScroll, onBodyScroll, restoreAnchor } from './sheet-focus.js';
import { panels, panelElement, syncPanels, setPanel, reducedMotion, syncTheme, language, text, percent, valueText, fail, diagnose, syncDialog } from './sheet-accessibility.js';
import { renderText, renderFooter, renderHandle, render } from './sheet-render.js';

/** Delegadores de layout, gestos táctiles/puntero, foco, accesibilidad y renderizado de `WarBottomSheet`. */
export class SheetBaseInteraction extends SheetBaseLifecycle {
  private get surface(): HTMLElement | null { return surface(getBottomSheetHost(this)); }

  private get body(): HTMLElement | null { return body(getBottomSheetHost(this)); }

  private get hostSize(): { width: number; height: number } { return hostSize(getBottomSheetHost(this)); }

  private get keyboard(): number { return keyboard(getBottomSheetHost(this)); }

  private get points(): WarBottomSheetSnapPoint[] { return points(getBottomSheetHost(this)); }

  private selectProfile(): void { selectProfile(getBottomSheetHost(this)); }

  private contentHeight(): number { return contentHeight(getBottomSheetHost(this)); }

  private initialSnap(): string { return initialSnap(getBottomSheetHost(this)); }

  private layout(): void { layout(getBottomSheetHost(this)); }

  private paint(height: number): void { paint(getBottomSheetHost(this), height); }

  /** Back to the committed detent after a gesture or a rejected request. */
  private rest(restore: boolean): void { rest(getBottomSheetHost(this), restore); }

  private settle(detent: WarBottomSheetDetent): void { settle(getBottomSheetHost(this), detent); }

  private settled(detent: WarBottomSheetDetent): void { settled(getBottomSheetHost(this), detent); }

  private storedSnap(): string { return storedSnap(getBottomSheetHost(this)); }

  private reserve(height: number): void { reserve(getBottomSheetHost(this), height); }

  private proposeSnap(detent: WarBottomSheetDetent): void { proposeSnap(getBottomSheetHost(this), detent); }

  private startGesture(pointer: number, type: Gesture['type'], x: number, y: number, path: EventTarget[],): boolean { return startGesture(getBottomSheetHost(this), pointer, type, x, y, path); }

  private moveGesture(x: number, y: number, time: number): boolean { return moveGesture(getBottomSheetHost(this), x, y, time); }

  private get canDragDismiss(): boolean { return canDragDismiss(getBottomSheetHost(this)); }

  private endGesture(time: number, cancelled: boolean): void { endGesture(getBottomSheetHost(this), time, cancelled); }

  private release(): void { release(getBottomSheetHost(this)); }

  private readonly onPointerDown = (event: PointerEvent): void => onPointerDown(getBottomSheetHost(this), event);

  private readonly onPointerMove = (event: PointerEvent): void => onPointerMove(getBottomSheetHost(this), event);

  private readonly onPointerEnd = (event: PointerEvent): void => onPointerEnd(getBottomSheetHost(this), event);

  private readonly onTouchStart = (event: TouchEvent): void => onTouchStart(getBottomSheetHost(this), event);

  private readonly onTouchMove = (event: TouchEvent): void => onTouchMove(getBottomSheetHost(this), event);

  private readonly onTouchEnd = (event: TouchEvent): void => onTouchEnd(getBottomSheetHost(this), event);

  private get isTop(): boolean { return isTop(getBottomSheetHost(this)); }

  private dismiss(reason: WarBottomSheetReason, allowed: boolean,): Promise<unknown> { return dismiss(getBottomSheetHost(this), reason, allowed); }

  private readonly onKeydown = (event: KeyboardEvent): void => onKeydown(getBottomSheetHost(this), event);

  private readonly onCancel = (event: Event): void => onCancel(getBottomSheetHost(this), event);

  private tabbables(): HTMLElement[] { return tabbables(getBottomSheetHost(this)); }

  private deepActive(): Element | null { return deepActive(getBottomSheetHost(this)); }

  private trap(event: KeyboardEvent): void { trap(getBottomSheetHost(this), event); }

  private focusInitial(): void { focusInitial(getBottomSheetHost(this)); }

  private restoreTriggerFocus(): void { restoreTriggerFocus(getBottomSheetHost(this)); }

  private readonly onHandleKey = (event: KeyboardEvent): void => onHandleKey(getBottomSheetHost(this), event);

  private readonly onTriggerClick = (event: Event): void => onTriggerClick(getBottomSheetHost(this), event);

  private readonly onSubmit = (event: Event): void => onSubmit(getBottomSheetHost(this), event);

  private readonly onFocusIn = (event: FocusEvent): void => onFocusIn(getBottomSheetHost(this), event);

  private restoreScroll(): void { restoreScroll(getBottomSheetHost(this)); }

  private readonly onBodyScroll = (): void => onBodyScroll(getBottomSheetHost(this));

  private restoreAnchor(): void { restoreAnchor(getBottomSheetHost(this)); }

  private get panels(): HTMLElement[] { return panels(getBottomSheetHost(this)); }

  private panelElement(id: string): HTMLElement | undefined { return panelElement(getBottomSheetHost(this), id); }

  private syncPanels(): void { syncPanels(getBottomSheetHost(this)); }

  private setPanel(panel: string): void { setPanel(getBottomSheetHost(this), panel); }

  private get reducedMotion(): boolean { return reducedMotion(getBottomSheetHost(this)); }

  private syncTheme(): void { syncTheme(getBottomSheetHost(this)); }

  private get language(): string { return language(getBottomSheetHost(this)); }

  private text(key: string): string { return text(getBottomSheetHost(this), key); }

  private percent(detent: WarBottomSheetDetent): number { return percent(getBottomSheetHost(this), detent); }

  private valueText(detent: WarBottomSheetDetent): string { return valueText(getBottomSheetHost(this), detent); }

  private fail(message: string): void { fail(getBottomSheetHost(this), message); }

  private diagnose(): void { diagnose(getBottomSheetHost(this)); }

  private syncDialog(): void { syncDialog(getBottomSheetHost(this)); }

  private renderText(value: string) { return renderText(getBottomSheetHost(this), value); }

  private renderFooter() { return renderFooter(getBottomSheetHost(this)); }

  private renderHandle(detent: WarBottomSheetDetent | undefined) { return renderHandle(getBottomSheetHost(this), detent); }

  override render() { return render(getBottomSheetHost(this)); }
}
