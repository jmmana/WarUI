import type { DashboardItem } from './dashboard-layout-types.js';
import { getDashboardLayoutHost } from './dashboard-layout-host.js';
import { DashboardLayoutBasePointer } from './dashboard-layout-base-pointer.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import type * as Pointer from './features/pointer.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** Keyboard focus and shortcuts of the dashboard layout panels. */
export abstract class DashboardLayoutBaseKeyboard extends DashboardLayoutBasePointer {
  // ---------------------------------------------------- keyboard

  private order(): DashboardItem[] {
    const host = getDashboardLayoutHost(this);
    return [...host.view.items].sort(
      (a, b) => a.y - b.y || a.x - b.x || a.id.localeCompare(b.id),
    );
  }


  private focusTile(id: string): void {
    const host = getDashboardLayoutHost(this);
    host.focusId = id;
    this.requestUpdate();
    void this.updateComplete.then(() => host.tileFor(id)?.focus());
  }


  /** @exception sync-preventDefault Ctrl+Alt+E must be cancelled before the keydown returns. */
  private handleKeyDown(event: KeyboardEvent, item: DashboardItem): void {
    const host = getDashboardLayoutHost(this);
    if (event.target !== event.currentTarget) return;
    host.modality = 'keyboard';
    if (
      event.ctrlKey &&
      event.altKey &&
      event.key.toLowerCase() === 'e' &&
      host.editShortcut
    ) {
      event.preventDefault();
      this.setMode(host.editable ? 'view' : 'edit');
      return;
    }
    const drag = host.drag;
    if (drag?.keyboard)
      this.feature<typeof Pointer>('pointer')?.handleGrabbedKey(
        this as unknown as WarDashboardLayout,
        event,
        item,
        this.getArrowStep(event, true),
      );
    else this.handleFocusKey(event, item);
  }

  /** The direction of an arrow key, scaled by the step and accelerator while a panel is grabbed. */
  private getArrowStep(
    event: KeyboardEvent,
    isGrabbed: boolean,
  ): [number, number] | undefined {
    const host = getDashboardLayoutHost(this);
    const raw = ARROWS[event.key];
    if (!raw) return undefined;
    const x = this.direction === 'rtl' ? -raw[0] : raw[0];
    if (!isGrabbed) return [x, raw[1]];
    const accel =
      event.ctrlKey || event.metaKey ? host.acceleratorMultiplier : 1;
    const step = event.shiftKey ? host.resizeStep : host.moveStep;
    return [x * step * accel, raw[1] * step * accel];
  }

  /**
   * Keys of a focused panel: arrows and Home/End move focus, Enter grabs, Escape closes the hidden menu.
   * @exception sync-preventDefault Arrows, Home, End and Enter must be cancelled before the keydown returns.
   */
  private handleFocusKey(event: KeyboardEvent, item: DashboardItem): void {
    const host = getDashboardLayoutHost(this);
    const d = this.getArrowStep(event, false);
    if (d) {
      event.preventDefault();
      const next = this.getNeighbour(item, d);
      if (next) this.focusTile(next.id);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const list = this.order();
      const target = event.key === 'Home' ? list[0] : list.at(-1);
      if (target) this.focusTile(target.id);
    } else if ((event.key === ' ' || event.key === 'Enter') && host.editable) {
      event.preventDefault();
      handleFeatureCall<typeof Pointer>(this, 'pointer', (pointer) =>
        pointer.handlePanelGrab(this as unknown as WarDashboardLayout, item),
      );
    } else if (event.key === 'Escape' && host.opened) {
      this.closeHiddenPanel();
    }
  }

  /** The panel that comes next in the arrow direction: the nearest in a row above or below, or the sibling in reading order. */
  private getNeighbour(
    item: DashboardItem,
    d: [number, number],
  ): DashboardItem | undefined {
    const list = this.order();
    const at = list.findIndex((p) => p.id === item.id);
    const forward = d[0] > 0 || d[1] > 0;
    if (d[1] === 0) return list[at + (forward ? 1 : -1)];
    const cx = item.x + item.w / 2;
    const candidates = list.filter(
      (p) =>
        (forward ? p.y >= item.y + item.h : p.y + p.h <= item.y) &&
        p.id !== item.id,
    );
    return candidates.sort(
      (a, b) =>
        Math.abs(a.y - item.y) - Math.abs(b.y - item.y) ||
        Math.abs(a.x + a.w / 2 - cx) - Math.abs(b.x + b.w / 2 - cx),
    )[0];
  }
}
