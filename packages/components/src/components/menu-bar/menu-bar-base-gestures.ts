import { getMenuBarHost } from './menu-bar-host.js';
import { MenuBarBaseReports } from './menu-bar-base-reports.js';

/** Input mode and swipe gestures of the menu bar. */
export abstract class MenuBarBaseGestures extends MenuBarBaseReports {
  /** The input type in use: the override, or what the last interaction came from. */
  getInputMode(): 'touch' | 'pointer' {
    const host = getMenuBarHost(this);
    return host.inputMode === 'auto' ? host.lastPointer : host.inputMode;
  }


  private noteInput(event: PointerEvent): void {
    const host = getMenuBarHost(this);
    if (event.pointerType === 'touch' || event.pointerType === 'pen') {
      if (event.pointerType === 'touch' && host.lastPointer !== 'touch') {
        host.lastPointer = 'touch';
        host.fire('input-change', { mode: 'touch' });
      }
    } else if (host.lastPointer !== 'pointer') {
      host.lastPointer = 'pointer';
      host.fire('input-change', { mode: 'pointer' });
    }
  }


  private swipeStart(event: PointerEvent): void {
    const host = getMenuBarHost(this);
    this.noteInput(event);
    if (!host.gestures || event.pointerType !== 'touch') return;
    const box = this.getBoundingClientRect();
    const rtl = this.direction === 'rtl';
    const fromStart = rtl
      ? box.right - event.clientX
      : event.clientX - box.left;
    host.swipe = {
      x: event.clientX,
      y: event.clientY,
      edge: fromStart <= 24,
      id: event.pointerId,
    };
  }


  private swipeEnd(event: PointerEvent): void {
    const host = getMenuBarHost(this);
    const start = host.swipe;
    host.swipe = undefined;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    // Mostly horizontal only, so vertical scrolling is never taken over.
    if (Math.abs(dx) < host.swipeThreshold || Math.abs(dx) < Math.abs(dy) * 2)
      return;
    const rtl = this.direction === 'rtl';
    const towardStart = rtl ? dx > 0 : dx < 0;
    const menu = host.menuOf(host.opened);
    if (start.edge && !towardStart) {
      if (menu?.goBack()) host.fire('gesture', { gesture: 'back' });
      return;
    }
    if (menu && towardStart) {
      void menu.hide('swipe');
      host.fire('gesture', { gesture: 'close' });
    }
  }
}
