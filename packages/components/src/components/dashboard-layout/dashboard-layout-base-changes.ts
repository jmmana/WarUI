import type { ChangeReason, DashboardChange, DashboardItem } from './dashboard-layout-types.js';
import { stripDerived } from './dashboard-layout-values.js';
import { moveLayoutItem, resizeLayoutItem } from '@warlockcode/warui-core/dashboard/collision-modes';
import { constrainSize } from '@warlockcode/warui-core/dashboard/layout-normalize';
import { getDashboardLayoutHost } from './dashboard-layout-host.js';
import { DashboardLayoutBaseEditing } from './dashboard-layout-base-editing.js';

/** Change events, commits and edit permissions of the dashboard layout.
 *
 * @fires war-layout-change - The layout previews, commits or cancels a change.
 * @fires war-drag-start - A panel was picked up.
 * @fires war-drag-end - A panel was dropped or the move cancelled.
 * @fires war-resize-start - A panel resize started.
 * @fires war-resize-end - A panel resize ended.
 * @fires war-breakpoint-change - The active breakpoint changed.
 * @fires war-stack-change - The dashboard started or stopped stacking.
 * @fires war-edit-mode-change - Edit mode changed.
 * @fires war-panel-visibility-change - Panels shown at this breakpoint changed.
 * @fires war-hidden-panel-open - A hidden panel was opened from the menu.
 * @fires war-hidden-panel-close - A hidden panel was closed.
 * @fires war-transition-start - A breakpoint transition started.
 * @fires war-transition-end - A breakpoint transition ended.
 * @fires war-theme-change - The theme changed through setTheme.
 * @fires war-panel-size-class-change - A panel moved to another size class.
 * @fires war-focus-restored - Focus returned to a panel after a layout change.
 * @fires war-force-breakpoint-change - A forced breakpoint was set or cleared.
 */
export abstract class DashboardLayoutBaseChanges extends DashboardLayoutBaseEditing {
  // ------------------------------------------------------ changes

  private change(
    reason: ChangeReason,
    phase: DashboardChange['phase'],
    id?: string,
  ): DashboardChange {
    const host = getDashboardLayoutHost(this);
    return {
      layout: this.getLayout(),
      reason,
      phase,
      breakpoint: host.view?.bp.name ?? '',
      ...(id ? { id } : {}),
    };
  }


  private commit(
    layout: readonly DashboardItem[],
    reason: ChangeReason,
    id?: string,
  ): void {
    const host = getDashboardLayoutHost(this);
    const name = host.view?.bp.name ?? host.buildView().bp.name;
    host.edits = {
      ...host.edits,
      [name]: layout.map((item) => stripDerived(item)),
    };
    host.view = host.buildView();
    this.requestUpdate();
    this.send('layout-change', this.change(reason, 'commit', id));
  }


  private apply(
    id: string,
    kind: 'move' | 'resize',
    a: number,
    b: number,
    reason: ChangeReason,
  ): boolean {
    const host = getDashboardLayoutHost(this);
    const view = host.view ?? host.buildView();
    const item = view.items.find((p) => p.id === id);
    if (!item || view.stacked || item.static || item.locked) return false;
    const cfg = host.config(view.columns);
    let result;
    if (kind === 'move') {
      const x = Math.min(Math.max(a, 0), view.columns - item.w);
      result = moveLayoutItem(view.items, cfg, id, x, Math.max(0, b));
    } else {
      const fit = constrainSize(
        host.withConstraints(item, view.bp.name),
        a,
        b,
        view.columns,
      );
      result = resizeLayoutItem(
        view.items,
        cfg,
        id,
        Math.min(fit.w, view.columns - item.x),
        fit.h,
      );
    }
    if (result.rejected) {
      this.speak(this.text('dashRejected', { title: item.title ?? id }));
      this.send('change-rejected', result.rejected);
      return false;
    }
    this.commit(result.items, reason, id);
    return true;
  }


  // ----------------------------------------------------- dragging

  private canEdit(item: DashboardItem): boolean {
    const host = getDashboardLayoutHost(this);
    return (
      host.editable &&
      !host.locked &&
      !item.static &&
      !item.locked &&
      !host.view.stacked
    );
  }


  private canDrag(item: DashboardItem): boolean {
    return this.canEdit(item) && item.draggable !== false;
  }


  private canResize(item: DashboardItem): boolean {
    return this.canEdit(item) && item.resizable !== false;
  }
}
