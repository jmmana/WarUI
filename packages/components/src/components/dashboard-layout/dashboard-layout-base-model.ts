import type { WarDashboardBreakpoint, DashboardItem, View } from './dashboard-layout-types.js';
import type { LayoutItem, CollisionConfig } from '@warlockcode/warui-core/dashboard/collision-modes';
import { pick } from './dashboard-layout-values.js';
import { reflowLayout } from '@warlockcode/warui-core/dashboard/layout-reflow';
import { resolveLayout } from '@warlockcode/warui-core/dashboard/layout-resolve';
import { constrainSize } from '@warlockcode/warui-core/dashboard/layout-normalize';
import { computeGeometry } from '@warlockcode/warui-core/dashboard/grid-geometry';
import { getDashboardLayoutHost } from './dashboard-layout-host.js';
import { DashboardLayoutBaseState } from './dashboard-layout-base-state.js';

/** Layout resolution and the computed view of the dashboard layout. */
export abstract class DashboardLayoutBaseModel extends DashboardLayoutBaseState {
  /** The layout of one breakpoint before visibility and stacking. */
  layoutFor(bp: WarDashboardBreakpoint): DashboardItem[] {
    const host = getDashboardLayoutHost(this);
    const base = host.declared();
    const columns = host.columnsFor(bp);
    const cfg = this.config(columns);
    const stored = host.explicit(bp.name);
    let items: DashboardItem[];
    if (stored) items = this.applyPositions(base, stored);
    else if (host.deriveLayouts) items = this.resolveDerivedItems(bp, base, columns);
    else items = base.map((item) => ({ ...item }));
    return resolveLayout(
      items
        .map((item) => host.withConstraints(item, bp.name))
        .map((item) => {
          const fit = constrainSize(item, item.w, item.h, columns);
          return { ...item, w: fit.w, h: fit.h };
        }),
      cfg,
    );
  }

  /** The declared items placed at the stored positions of a layout. */
  private applyPositions(
    base: DashboardItem[],
    positions: readonly LayoutItem[],
  ): DashboardItem[] {
    return base.map((item) => {
      const at = positions.find((p) => p.id === item.id);
      return at ? { ...item, x: at.x, y: at.y, w: at.w, h: at.h } : item;
    });
  }

  /** Items for a breakpoint without a stored layout, reflowed from the nearest stored one. */
  private resolveDerivedItems(
    bp: WarDashboardBreakpoint,
    base: DashboardItem[],
    columns: number,
  ): DashboardItem[] {
    const host = getDashboardLayoutHost(this);
    const order = host.bps.map((b) => b.name);
    const named = host.deriveFrom?.[bp.name];
    const sources = named
      ? [named]
      : [
          ...order.slice(order.indexOf(bp.name) + 1),
          ...order.slice(0, order.indexOf(bp.name)).reverse(),
        ];
    const source = sources.find((name) => host.explicit(name));
    const sourceBp = host.bps.find((b) => b.name === source);
    const from = sourceBp ? host.columnsFor(sourceBp) : host.baseColumns;
    const start = source
      ? this.applyPositions(base, host.explicit(source) as DashboardItem[])
      : base;
    const strategy = pick(host.deriveStrategy, bp.name, order, 'scale');
    return from === columns
      ? start.map((item) => ({ ...item, derived: true }))
      : reflowLayout(start, { from, to: columns, strategy }).map((item) => ({
          ...item,
          derived: true,
        }));
  }

  private config(columns: number): CollisionConfig {
    const host = getDashboardLayoutHost(this);
    return {
      columns,
      collisionMode: host.collisionMode,
      compact: host.compact,
    };
  }


  private visibleAt(item: DashboardItem, name: string): boolean {
    if (item.visibleAt?.length && !item.visibleAt.includes(name)) return false;
    return !item.hiddenAt?.includes(name);
  }


  private buildView(): View {
    const host = getDashboardLayoutHost(this);
    const bp = host.resolveBreakpointName();
    const list = host.bps;
    const order = list.map((b) => b.name);
    const columns = host.columnsFor(bp);
    const rowHeight = pick(host.rowHeight, bp.name, order, 60);
    const gap = pick(host.gap, bp.name, order, 8);
    const stackAt = list.find((b) => b.name === host.stackBelow);
    const stacked = Boolean(stackAt && bp.minWidth < stackAt.minWidth);
    const all = this.layoutFor(bp);
    const shown = all.filter((item) => this.visibleAt(item, bp.name));
    const hidden = all.filter((item) => !this.visibleAt(item, bp.name));
    let items = resolveLayout(shown, this.config(columns));
    if (stacked) {
      const rank = (item: DashboardItem) =>
        host.stackOrder === 'priority' ? (item.stackPriority ?? 0) : 0;
      const sorted =
        host.stackOrder === 'id'
          ? [...shown].sort((a, b) => a.id.localeCompare(b.id))
          : [...shown].sort(
              (a, b) =>
                rank(a) - rank(b) ||
                a.y - b.y ||
                a.x - b.x ||
                a.id.localeCompare(b.id),
            );
      let y = 0;
      items = sorted.map((item) => {
        const h = item.stackHeight ?? (host.stackHeight || item.h);
        const next = { ...item, x: 0, y, w: columns, h };
        y += h;
        return next;
      });
    }
    const width = Math.max(1, this.measuredWidth);
    const geometry = computeGeometry({
      width,
      columns,
      gap,
      rowHeight,
      padding: host.padding,
      rtl: this.direction === 'rtl',
    });
    return { bp, columns, rowHeight, gap, stacked, items, hidden, geometry };
  }
}
