import type { DashboardItem, Drag } from './dashboard-layout-types.js';
import { getDashboardLayoutHost } from './dashboard-layout-host.js';
import { DashboardLayoutBasePointer } from './dashboard-layout-base-pointer.js';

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


  private onKeyDown(event: KeyboardEvent, item: DashboardItem): void {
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
    if (drag?.keyboard) this.handleGrabbedKey(event, item, drag);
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

  /** Keys of a panel picked up with the keyboard: arrows move or resize it, Enter drops it, Escape cancels. */
  private handleGrabbedKey(
    event: KeyboardEvent,
    item: DashboardItem,
    drag: Drag,
  ): void {
    const host = getDashboardLayoutHost(this);
    const d = this.getArrowStep(event, true);
    if (d) this.applyGrabbedMove(event, item, drag, d);
    else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      host.finish(true);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      host.finish(false);
    }
  }

  /** Moves a grabbed panel by the step, or resizes it while Shift is held, and announces the result. */
  private applyGrabbedMove(
    event: KeyboardEvent,
    item: DashboardItem,
    drag: Drag,
    d: [number, number],
  ): void {
    const host = getDashboardLayoutHost(this);
    const name = item.title ?? item.id;
    event.preventDefault();
    if (event.shiftKey) {
      if (!host.canResize(drag.origin)) {
        this.speak(this.text('dashLocked', { title: name }));
        return;
      }
      const t = drag.target;
      drag.mode = 'resize';
      host.preview(drag.origin.x, drag.origin.y, t.w + d[0], t.h + d[1]);
      if (!drag.invalid)
        this.speak(
          this.text('dashResized', {
            title: name,
            w: drag.target.w,
            h: drag.target.h,
          }),
        );
    } else {
      drag.mode = 'move';
      const t = drag.target;
      host.preview(t.x + d[0], t.y + d[1], drag.origin.w, drag.origin.h);
      if (drag.invalid) this.speak(this.text('dashRejected', { title: name }));
      else
        this.speak(
          this.text('dashMoved', {
            title: name,
            x: drag.target.x + 1,
            y: drag.target.y + 1,
          }),
        );
    }
  }

  /** Keys of a focused panel: arrows and Home/End move focus, Enter grabs, Escape closes the hidden menu. */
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
      if (host.begin(item, 'move', true)) {
        this.speak(
          this.text('dashGrab', {
            title: item.title ?? item.id,
            x: item.x + 1,
            y: item.y + 1,
          }),
        );
      }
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
