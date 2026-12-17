import type { DashboardItem, Drag, ChangeReason } from './dashboard-layout-types.js';
import { moveLayoutItem, resizeLayoutItem } from '@warlockcode/warui-core/dashboard/collision-modes';
import { constrainSize } from '@warlockcode/warui-core/dashboard/layout-normalize';
import { getDashboardLayoutHost } from './dashboard-layout-host.js';
import { DashboardLayoutBaseChanges } from './dashboard-layout-base-changes.js';
import type * as Pointer from './features/pointer.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

/** Pointer drag and resize of the dashboard layout panels. */
export abstract class DashboardLayoutBasePointer extends DashboardLayoutBaseChanges {
  private begin(
    item: DashboardItem,
    mode: Drag['mode'],
    keyboard: boolean,
    x = 0,
    y = 0,
  ): boolean {
    const host = getDashboardLayoutHost(this);
    if (mode === 'move' ? !host.canDrag(item) : !host.canResize(item)) {
      if (host.editable && (item.locked || item.static || host.locked))
        this.speak(this.text('dashLocked', { title: item.title ?? item.id }));
      return false;
    }
    host.drag = {
      id: item.id,
      mode,
      keyboard,
      origin: { ...item },
      startX: x,
      startY: y,
      preview: host.view.items.map((p) => ({ ...p })),
      invalid: false,
      target: { x: item.x, y: item.y, w: item.w, h: item.h },
    };
    this.send(mode === 'move' ? 'drag-start' : 'resize-start', {
      id: item.id,
      keyboard,
    });
    this.requestUpdate();
    return true;
  }


  private preview(x: number, y: number, w: number, h: number): void {
    const host = getDashboardLayoutHost(this);
    const drag = host.drag;
    if (!drag) return;
    const view = host.view;
    const cfg = host.config(view.columns);
    const origin = host.withConstraints(drag.origin, view.bp.name);
    let result;
    if (drag.mode === 'move') {
      const cx = Math.min(Math.max(x, 0), view.columns - drag.origin.w);
      result = moveLayoutItem(view.items, cfg, drag.id, cx, Math.max(0, y));
    } else {
      const fit = constrainSize(origin, w, h, view.columns);
      result = resizeLayoutItem(
        view.items,
        cfg,
        drag.id,
        Math.min(fit.w, view.columns - drag.origin.x),
        fit.h,
      );
    }
    drag.invalid = Boolean(result.rejected);
    if (!result.rejected) {
      drag.preview = result.items;
      const at = drag.preview.find((p) => p.id === drag.id) as DashboardItem;
      drag.target = { x: at.x, y: at.y, w: at.w, h: at.h };
    }
    this.requestUpdate();
    this.send(
      'layout-change',
      host.change(
        drag.keyboard ? 'keyboard' : drag.mode === 'move' ? 'drag' : 'resize',
        'preview',
        drag.id,
      ),
    );
  }


  private finish(commit: boolean): void {
    const host = getDashboardLayoutHost(this);
    const drag = host.drag;
    if (!drag) return;
    const item = drag.origin;
    const name = item.title ?? item.id;
    const reason: ChangeReason = drag.keyboard
      ? 'keyboard'
      : drag.mode === 'move'
        ? 'drag'
        : 'resize';
    const kind = drag.mode === 'move' ? 'drag-end' : 'resize-end';
    const final = drag.preview;
    host.drag = null;
    this.clearOffsets();
    if (commit && !drag.invalid) {
      host.commit(final, reason, item.id);
      const at = drag.target;
      this.speak(
        drag.mode === 'move'
          ? this.text('dashDropped', { title: name, x: at.x + 1, y: at.y + 1 })
          : this.text('dashResized', { title: name, w: at.w, h: at.h }),
      );
      this.send(kind, { id: item.id, cancelled: false });
    } else {
      this.requestUpdate();
      this.send('layout-change', host.change(reason, 'cancel', item.id));
      this.speak(
        this.text('dashCancelled', {
          title: name,
          x: item.x + 1,
          y: item.y + 1,
        }),
      );
      this.send(kind, { id: item.id, cancelled: true });
    }
  }


  private clearOffsets(): void {
    for (const tile of this.tiles()) {
      tile.style.removeProperty('--_dx');
      tile.style.removeProperty('--_dy');
    }
  }


  private tiles(): HTMLElement[] {
    return Array.from(this.renderRoot.querySelectorAll<HTMLElement>('.tile'));
  }


  private tileFor(id: string): HTMLElement | undefined {
    return this.tiles().find((tile) => tile.dataset.id === id);
  }


  private onPointerDown(
    event: PointerEvent,
    item: DashboardItem,
    mode: Drag['mode'],
  ): void {
    this.feature<typeof Pointer>('pointer')?.pointerDown(
      this as unknown as WarDashboardLayout,
      event,
      item,
      mode,
    );
  }
}
