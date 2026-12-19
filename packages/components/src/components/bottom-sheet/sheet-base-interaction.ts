import { SheetBaseLifecycle } from './sheet-base-lifecycle.js';
import type { WarBottomSheetDetent, WarBottomSheetSnapPoint } from './sheet-geometry.js';
import type { WarBottomSheetReason, Gesture } from './sheet-types.js';
import { getBottomSheetHost } from './sheet-host.js';
import './sheet-api.js';
import './sheet-transitions.js';
import { surface, body, hostSize, keyboard, points, selectProfile, contentHeight, initialSnap, layout, paint, rest, settle, settled, storedSnap, reserve, proposeSnap } from './sheet-layout.js';
import { startGesture, moveGesture, canDragDismiss, endGesture, onPointerDown, onPointerMove, onPointerEnd, onTouchStart, onTouchMove, onTouchEnd, release } from './sheet-gestures.js';
import { isTop, dismiss, onKeydown, onCancel, tabbables, deepActive, trap, focusInitial, restoreTriggerFocus, onHandleKey, onTriggerClick, onSubmit, onFocusIn, restoreScroll, onBodyScroll, restoreAnchor } from './sheet-focus.js';
import { panels, getPanelElement, syncPanels, setPanel, reducedMotion, syncTheme, getLanguage, text, getPercent, getValueText, applyFail, diagnose, syncDialog } from './sheet-accessibility.js';
import { renderText, renderFooter, renderHandle, render } from './sheet-render.js';

/** Delegadores de layout, gestos táctiles/puntero, foco, accesibilidad y renderizado de `WarBottomSheet`. */
export class SheetBaseInteraction extends SheetBaseLifecycle {
  private get surface(): HTMLElement | null { return surface(getBottomSheetHost(this)); }

  private get body(): HTMLElement | null { return body(getBottomSheetHost(this)); }

  private get hostSize(): { width: number; height: number } { return hostSize(getBottomSheetHost(this)); }

  private get keyboard(): number { return keyboard(getBottomSheetHost(this)); }

  private get points(): WarBottomSheetSnapPoint[] { return points(getBottomSheetHost(this)); }

  private resolveProfile(): void { selectProfile(getBottomSheetHost(this)); }

  private getContentHeight(): number { return contentHeight(getBottomSheetHost(this)); }

  private getInitialSnap(): string { return initialSnap(getBottomSheetHost(this)); }

  private layout(): void { layout(getBottomSheetHost(this)); }

  private paint(height: number): void { paint(getBottomSheetHost(this), height); }

  /** Back to the committed detent after a gesture or a rejected request. */
  private rest(restore: boolean): void { rest(getBottomSheetHost(this), restore); }

  private settle(detent: WarBottomSheetDetent): void { settle(getBottomSheetHost(this), detent); }

  private applySettled(detent: WarBottomSheetDetent): void { settled(getBottomSheetHost(this), detent); }

  private storedSnap(): string { return storedSnap(getBottomSheetHost(this)); }

  private reserve(height: number): void { reserve(getBottomSheetHost(this), height); }

  private applyProposeSnap(detent: WarBottomSheetDetent): void { proposeSnap(getBottomSheetHost(this), detent); }

  private startGesture(pointer: number, type: Gesture['type'], x: number, y: number, path: EventTarget[],): boolean { return startGesture(getBottomSheetHost(this), pointer, type, x, y, path); }

  private moveGesture(x: number, y: number, time: number): boolean { return moveGesture(getBottomSheetHost(this), x, y, time); }

  private get canDragDismiss(): boolean { return canDragDismiss(getBottomSheetHost(this)); }

  private endGesture(time: number, cancelled: boolean): void { endGesture(getBottomSheetHost(this), time, cancelled); }

  private release(): void { release(getBottomSheetHost(this)); }

  private readonly handlePointerDown = (event: PointerEvent): void => onPointerDown(getBottomSheetHost(this), event);

  private readonly handlePointerMove = (event: PointerEvent): void => onPointerMove(getBottomSheetHost(this), event);

  private readonly handlePointerEnd = (event: PointerEvent): void => onPointerEnd(getBottomSheetHost(this), event);

  private readonly handleTouchStart = (event: TouchEvent): void => onTouchStart(getBottomSheetHost(this), event);

  private readonly handleTouchMove = (event: TouchEvent): void => onTouchMove(getBottomSheetHost(this), event);

  private readonly handleTouchEnd = (event: TouchEvent): void => onTouchEnd(getBottomSheetHost(this), event);

  private get isTop(): boolean { return isTop(getBottomSheetHost(this)); }

  private closeValue(reason: WarBottomSheetReason, allowed: boolean,): Promise<unknown> { return dismiss(getBottomSheetHost(this), reason, allowed); }

  private readonly handleKeydown = (event: KeyboardEvent): void => onKeydown(getBottomSheetHost(this), event);

  private readonly handleCancel = (event: Event): void => onCancel(getBottomSheetHost(this), event);

  private getTabbables(): HTMLElement[] { return tabbables(getBottomSheetHost(this)); }

  private getDeepActive(): Element | null { return deepActive(getBottomSheetHost(this)); }

  private applyTrap(event: KeyboardEvent): void { trap(getBottomSheetHost(this), event); }

  private focusInitial(): void { focusInitial(getBottomSheetHost(this)); }

  private applyTriggerFocus(): void { restoreTriggerFocus(getBottomSheetHost(this)); }

  private readonly handleHandleKey = (event: KeyboardEvent): void => onHandleKey(getBottomSheetHost(this), event);

  private readonly handleTriggerClick = (event: Event): void => onTriggerClick(getBottomSheetHost(this), event);

  private readonly handleSubmit = (event: Event): void => onSubmit(getBottomSheetHost(this), event);

  private readonly handleFocusIn = (event: FocusEvent): void => onFocusIn(getBottomSheetHost(this), event);

  private restoreScroll(): void { restoreScroll(getBottomSheetHost(this)); }

  private readonly handleBodyScroll = (): void => onBodyScroll(getBottomSheetHost(this));

  private restoreAnchor(): void { restoreAnchor(getBottomSheetHost(this)); }

  private get panels(): HTMLElement[] { return panels(getBottomSheetHost(this)); }

  private panelElement(id: string): HTMLElement | undefined { return getPanelElement(getBottomSheetHost(this), id); }

  private syncPanels(): void { syncPanels(getBottomSheetHost(this)); }

  private setPanel(panel: string): void { setPanel(getBottomSheetHost(this), panel); }

  private get reducedMotion(): boolean { return reducedMotion(getBottomSheetHost(this)); }

  private syncTheme(): void { syncTheme(getBottomSheetHost(this)); }

  private get language(): string { return getLanguage(getBottomSheetHost(this)); }

  private text(key: string): string { return text(getBottomSheetHost(this), key); }

  private percent(detent: WarBottomSheetDetent): number { return getPercent(getBottomSheetHost(this), detent); }

  private valueText(detent: WarBottomSheetDetent): string { return getValueText(getBottomSheetHost(this), detent); }

  private fail(message: string): void { applyFail(getBottomSheetHost(this), message); }

  private diagnose(): void { diagnose(getBottomSheetHost(this)); }

  private syncDialog(): void { syncDialog(getBottomSheetHost(this)); }

  private renderText(value: string) { return renderText(getBottomSheetHost(this), value); }

  private renderFooter() { return renderFooter(getBottomSheetHost(this)); }

  private renderHandle(detent: WarBottomSheetDetent | undefined) { return renderHandle(getBottomSheetHost(this), detent); }

  override render() { return render(getBottomSheetHost(this)); }
}
