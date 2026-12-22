import { SheetBaseLifecycle } from './sheet-base-lifecycle.js';
import type { WarBottomSheetDetent, WarBottomSheetSnapPoint } from './sheet-geometry.js';
import type { WarBottomSheetReason, Gesture } from './sheet-types.js';
import { getBottomSheetHost } from './sheet-host.js';
import './sheet-api.js';
import './sheet-transitions.js';
import { surface, body, hostSize, keyboard, points, selectProfile, contentHeight, initialSnap, layout, paint, rest, settle, settled, storedSnap, reserve, proposeSnap } from './sheet-layout.js';
import { startGesture, moveGesture, canDragDismiss, endGesture, release } from './sheet-gestures.js';
import type * as Gestures from './features/gestures.js';
import { isTop, dismiss, onKeydown, onCancel, tabbables, deepActive, trap, focusInitial, restoreTriggerFocus, onHandleKey, onTriggerClick, onSubmit, onFocusIn, restoreScroll, onBodyScroll, restoreAnchor } from './sheet-focus.js';
import { getPanels, getPanelElement, syncPanels, setPanel, isReducedMotion, syncTheme, getLanguage, getText, getPercent, getValueText, applyFail, applyDiagnose, syncDialog } from './sheet-accessibility.js';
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

  private applyLayout(): void { layout(getBottomSheetHost(this)); }

  private renderValue(height: number): void { paint(getBottomSheetHost(this), height); }

  /** Back to the committed detent after a gesture or a rejected request. */
  private applyRest(restore: boolean): void { rest(getBottomSheetHost(this), restore); }

  private applySettle(detent: WarBottomSheetDetent): void { settle(getBottomSheetHost(this), detent); }

  private applySettled(detent: WarBottomSheetDetent): void { settled(getBottomSheetHost(this), detent); }

  private getStoredSnap(): string { return storedSnap(getBottomSheetHost(this)); }

  private applyReserve(height: number): void { reserve(getBottomSheetHost(this), height); }

  private applyProposeSnap(detent: WarBottomSheetDetent): void { proposeSnap(getBottomSheetHost(this), detent); }

  private applyGesture(pointer: number, type: Gesture['type'], x: number, y: number, path: EventTarget[],): boolean { return startGesture(getBottomSheetHost(this), pointer, type, x, y, path); }

  private updateGesture(x: number, y: number, time: number): boolean { return moveGesture(getBottomSheetHost(this), x, y, time); }

  private get canDragDismiss(): boolean { return canDragDismiss(getBottomSheetHost(this)); }

  private handleGesture(time: number, cancelled: boolean): void { endGesture(getBottomSheetHost(this), time, cancelled); }

  private applyRelease(): void { release(getBottomSheetHost(this)); }

  private readonly handlePointerDown = (event: PointerEvent): void => this.feature<typeof Gestures>('gestures')?.handlePointerDown(getBottomSheetHost(this), event);

  private readonly handlePointerMove = (event: PointerEvent): void => this.feature<typeof Gestures>('gestures')?.handlePointerMove(getBottomSheetHost(this), event);

  private readonly handlePointerEnd = (event: PointerEvent): void => this.feature<typeof Gestures>('gestures')?.handlePointerEnd(getBottomSheetHost(this), event);

  private readonly handleTouchStart = (event: TouchEvent): void => this.feature<typeof Gestures>('gestures')?.handleTouchStart(getBottomSheetHost(this), event);

  private readonly handleTouchMove = (event: TouchEvent): void => this.feature<typeof Gestures>('gestures')?.handleTouchMove(getBottomSheetHost(this), event);

  private readonly handleTouchEnd = (event: TouchEvent): void => this.feature<typeof Gestures>('gestures')?.handleTouchEnd(getBottomSheetHost(this), event);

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

  private applyScroll(): void { restoreScroll(getBottomSheetHost(this)); }

  private readonly handleBodyScroll = (): void => onBodyScroll(getBottomSheetHost(this));

  private applyAnchor(): void { restoreAnchor(getBottomSheetHost(this)); }

  private get panels(): HTMLElement[] { return getPanels(getBottomSheetHost(this)); }

  private getPanelElement(id: string): HTMLElement | undefined { return getPanelElement(getBottomSheetHost(this), id); }

  private syncPanels(): void { syncPanels(getBottomSheetHost(this)); }

  private setPanel(panel: string): void { setPanel(getBottomSheetHost(this), panel); }

  private get reducedMotion(): boolean { return isReducedMotion(getBottomSheetHost(this)); }

  private syncTheme(): void { syncTheme(getBottomSheetHost(this)); }

  private get language(): string { return getLanguage(getBottomSheetHost(this)); }

  private getText(key: string): string { return getText(getBottomSheetHost(this), key); }

  private getPercent(detent: WarBottomSheetDetent): number { return getPercent(getBottomSheetHost(this), detent); }

  private getValueText(detent: WarBottomSheetDetent): string { return getValueText(getBottomSheetHost(this), detent); }

  private applyFail(message: string): void { applyFail(getBottomSheetHost(this), message); }

  private applyDiagnose(): void { applyDiagnose(getBottomSheetHost(this)); }

  private syncDialog(): void { syncDialog(getBottomSheetHost(this)); }

  private renderText(value: string) { return renderText(getBottomSheetHost(this), value); }

  private renderFooter() { return renderFooter(getBottomSheetHost(this)); }

  private renderHandle(detent: WarBottomSheetDetent | undefined) { return renderHandle(getBottomSheetHost(this), detent); }

  override render() { return render(getBottomSheetHost(this)); }
}
