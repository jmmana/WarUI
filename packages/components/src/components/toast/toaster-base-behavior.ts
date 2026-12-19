import { toasterRegions } from './toaster-constants.js';
import { ToasterBaseLifecycle } from './toaster-base-lifecycle.js';
import type { WarToastAction, WarToasterStore, WarToastSnapshot } from './toast-store.js';
import type { ActionState } from './toaster-types.js';
import { getToasterHost } from './toaster-host.js';
import { store, resolvedTheme } from './toaster-lifecycle.js';
import { hasFocusWithin, hasFocusable, focus, focusRegion, newestOnTop, pause, resume, onFocusIn, onFocusOut, close, onArrow, focusAlerts } from './toaster-focus.js';
import { setActionState, act, submit, renderActions, renderInput, renderProgress } from './toaster-actions.js';
import { onToastKey, onBodyClick, directions, emitSwipe, travel, onPointerDown, onPointerMove, onPointerUp } from './toaster-gestures.js';
import type { WarToaster } from './war-toaster.js';

/** Delegadores de foco, acciones, entrada, progreso y gestos de `WarToaster`. */
export class ToasterBaseBehavior extends ToasterBaseLifecycle {
  /** The store behind this region. */
  get store(): WarToasterStore { return store(getToasterHost(this)); }

  /** The theme in effect, with `auto` resolved from the system settings. */
  get resolvedTheme(): string { return resolvedTheme(getToasterHost(this)); }

  private onHotkey(event: KeyboardEvent): void {
    const hotkey = getToasterHost(this).hotkey;
    if (!hotkey) return;
    const parts = hotkey.toLowerCase().split('+');
    const key = parts.pop()!;
    const matches =
      (event.key.toLowerCase() === key ||
        event.code.toLowerCase() === `key${key}`) &&
      event.altKey === parts.includes('alt') &&
      event.ctrlKey === parts.includes('ctrl') &&
      event.shiftKey === parts.includes('shift') &&
      event.metaKey === parts.includes('meta');
    if (!matches) return;
    const regions = [...toasterRegions].filter(
      (region) => region.isConnected && region.hotkey,
    );
    if (regions[0] !== getToasterHost(this)) return;
    const current = regions.findIndex((region) => region.hasFocusWithin());
    if (current >= 0) {
      event.preventDefault();
      const withToasts = regions.filter((region) => region.hasFocusable());
      const next =
        withToasts[
          (withToasts.indexOf(regions[current]!) + 1) % withToasts.length
        ];
      if (next && next !== regions[current] && next.focusRegion()) {
        next.origin = regions[current]!.origin;
        return;
      }
      regions[current]!.origin?.focus();
      return;
    }
    const candidates = regions.filter((region) => region.hasFocusable());
    const target = candidates.at(-1);
    if (!target) return;
    event.preventDefault();
    const previous = this.ownerDocument.activeElement as HTMLElement;
    if (target.focusRegion()) target.origin = previous;
  }

  private hasFocusWithin(): boolean { return hasFocusWithin(getToasterHost(this)); }

  private hasFocusable(): boolean { return hasFocusable(getToasterHost(this)); }

  override focus(): void { focus(getToasterHost(this)); }

  private newestOnTop(): boolean { return newestOnTop(getToasterHost(this)); }

  private pause(id: string, source: 'hover' | 'focus'): void { pause(getToasterHost(this), id, source); }

  private resume(id: string, source: 'hover' | 'focus'): void { resume(getToasterHost(this), id, source); }

  private onFocusIn(event: FocusEvent, id: string): void { onFocusIn(getToasterHost(this), event, id); }

  private onFocusOut(event: FocusEvent, id: string): void { onFocusOut(getToasterHost(this), event, id); }

  private close(id: string, reason: string, data?: unknown): void { close(getToasterHost(this), id, reason, data); }

  private setActionState(id: string, state?: ActionState): void { setActionState(getToasterHost(this), id, state); }

  private act(toast: WarToastSnapshot, action: WarToastAction): void { act(getToasterHost(this), toast, action); }

  private submit(toast: WarToastSnapshot, value: string): void { submit(getToasterHost(this), toast, value); }

  private renderActions(toast: WarToastSnapshot) { return renderActions(getToasterHost(this), toast); }

  private renderInput(toast: WarToastSnapshot) { return renderInput(getToasterHost(this), toast); }

  private renderProgress(toast: WarToastSnapshot) { return renderProgress(getToasterHost(this), toast); }

  private onToastKey(event: KeyboardEvent, toast: WarToastSnapshot): void { onToastKey(getToasterHost(this), event, toast); }

  private onBodyClick(event: MouseEvent, toast: WarToastSnapshot): void { onBodyClick(getToasterHost(this), event, toast); }

  private directions(): string[] { return directions(getToasterHost(this)); }

  private emitSwipe(id: string, phase: string, direction: string, distance: number,): boolean { return emitSwipe(getToasterHost(this), id, phase, direction, distance); }

  private travel(event: PointerEvent) { return travel(getToasterHost(this), event); }

  private onPointerDown(event: PointerEvent, toast: WarToastSnapshot): void { onPointerDown(getToasterHost(this), event, toast); }

  private onPointerMove(event: PointerEvent): void { onPointerMove(getToasterHost(this), event); }

  private onPointerUp(event: PointerEvent): void { onPointerUp(getToasterHost(this), event); }

  private onArrow(event: KeyboardEvent): boolean { return onArrow(getToasterHost(this), event); }

  private focusAlerts(): void { focusAlerts(getToasterHost(this)); }
}
