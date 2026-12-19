import type { WarPopoverAction, WarPopoverItem } from './popover-types.js';
import { hide } from '@floating-ui/dom';
import { stackFor } from '../../controllers/overlay/stack.js';
import { getPopoverHost } from './popover-host.js';
import { WarPopoverBaseReporting } from './popover-base-reporting.js';

/** Item actions, keyboard choice and dragging of the popover. */
export abstract class WarPopoverBaseItems extends WarPopoverBaseReporting {
  private runAction(action: WarPopoverAction): void {
    const host = getPopoverHost(this);
    host.fire('action', { id: action.id });
    void Promise.resolve()
      .then(() => action.run?.())
      .then(() => {
        if (!action.keepOpen) void this.hide('action');
      })
      .catch((error: unknown) => {
        this.error = String(error);
        host.fire('error', { error: String(error) });
      });
  }
  private choose(item: WarPopoverItem): void {
    const host = getPopoverHost(this);
    if (item.disabled) return;
    this.value = item.id;
    host.fire('select', { id: item.id });
    void this.hide('select');
  }
  private readonly onItemKey = (event: KeyboardEvent): void => {
    const items = [
      ...this.renderRoot.querySelectorAll<HTMLButtonElement>(
        '[part="item"]:not(:disabled)',
      ),
    ];
    const index = items.indexOf(event.target as HTMLButtonElement);
    let next = index;
    if (event.key === 'ArrowDown') next = (index + 1) % items.length;
    else if (event.key === 'ArrowUp')
      next = (index - 1 + items.length) % items.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = items.length - 1;
    else if (event.key.length === 1) {
      const found = items.findIndex((item) =>
        item.textContent
          .trim()
          .toLowerCase()
          .startsWith(event.key.toLowerCase()),
      );
      if (found >= 0) next = found;
      else return;
    } else return;
    event.preventDefault();
    items[next]?.focus();
  };
  private readonly drag = (event: PointerEvent): void => {
    const host = getPopoverHost(this);
    const header = event.currentTarget as HTMLElement;
    if ((event.target as Element).closest('button')) return;
    if (!this.movable && !this.swipeToClose) return;
    const panel = host.panel!;
    const start = panel.getBoundingClientRect();
    const from = { x: event.clientX, y: event.clientY };
    header.setPointerCapture?.(event.pointerId);
    const move = (next: PointerEvent) => {
      if (this.movable) {
        for (const dispose of host.openCleanup.splice(0)) dispose();
        this.moveTo(
          start.x + next.clientX - from.x,
          start.y + next.clientY - from.y,
        );
      }
    };
    const up = (next: PointerEvent) => {
      header.removeEventListener('pointermove', move);
      header.removeEventListener('pointerup', up);
      if (this.swipeToClose && next.clientY - from.y > 40)
        void this.hide('swipe');
      else if (this.movable) {
        host.listen(
          host.openCleanup,
          this.ownerDocument,
          'keydown',
          host.onKey,
        );
        host.listen(
          host.openCleanup,
          this.ownerDocument,
          'pointerdown',
          host.onOutside,
          true,
        );
        stackFor(this.ownerDocument).push(host.layer);
        host.openCleanup.push(() =>
          stackFor(this.ownerDocument).remove(host.layer),
        );
      }
    };
    header.addEventListener('pointermove', move);
    header.addEventListener('pointerup', up);
  };
  private moveTo(x: number, y: number): void {
    const host = getPopoverHost(this);
    const panel = host.panel!;
    panel.style.left = `${x}px`;
    panel.style.top = `${y}px`;
  }
  private readonly moveByKey = (event: KeyboardEvent): void => {
    const host = getPopoverHost(this);
    if (!this.movable) return;
    const step = {
      ArrowLeft: [-10, 0],
      ArrowRight: [10, 0],
      ArrowUp: [0, -10],
      ArrowDown: [0, 10],
    }[event.key];
    if (!step) return;
    event.preventDefault();
    const box = host.panel!.getBoundingClientRect();
    this.moveTo(box.x + step[0]!, box.y + step[1]!);
  };
}
