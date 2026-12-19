import type { View, DashboardItem, Drag, WarDashboardBreakpoint } from './dashboard-layout-types.js';
import { createBreakpointTracker, defaultBreakpoints } from '@warlockcode/warui-core/dashboard/breakpoints';
import { WarDashboardWidget } from './war-dashboard-widget.js';
import { pick } from './dashboard-layout-values.js';
import { getDashboardLayoutHost } from './dashboard-layout-host.js';
import { WarKitElement } from '../../base/war-kit-element.js';

/** Private state, breakpoints and column lookups of the dashboard layout. */
export abstract class DashboardLayoutBaseState extends WarKitElement {
  private view!: View;

  private edits: Record<string, DashboardItem[]> = {};

  private tracker = createBreakpointTracker(defaultBreakpoints);

  private trackerKey = '';

  private lastBreakpoint = '';

  private lastStacked = false;

  private lastVisible = '';

  private drag: Drag | null = null;

  private focusId = '';

  private restoreFocus = '';

  private sizeClasses = new Map<string, string>();

  private lastEdit = false;

  private mutations: MutationObserver | undefined;

  private widgetTick = 0;


  // ------------------------------------------------------------ model

  private get bps(): WarDashboardBreakpoint[] {
    const host = getDashboardLayoutHost(this);
    return [
      ...(host.breakpoints?.length ? host.breakpoints : defaultBreakpoints),
    ].sort((a, b) => a.minWidth - b.minWidth);
  }


  /** Width used to choose the breakpoint. */
  get measuredWidth(): number {
    const host = getDashboardLayoutHost(this);
    if (host.containerWidth > 0) return host.containerWidth;
    if (host.sizingMode === 'viewport')
      return this.ownerDocument.defaultView?.innerWidth ?? 0;
    return this.hostWidth || this.clientWidth;
  }


  private declared(): DashboardItem[] {
    const host = getDashboardLayoutHost(this);
    const own = host.items.filter((item) => item && typeof item === 'object');
    const seen = new Set(own.map((item) => String(item.id)));
    const widgets = Array.from(this.children)
      .filter((child): child is WarDashboardWidget =>
        child.localName.endsWith('dashboard-widget'),
      )
      .map((child) => ({ el: child, item: child.item }))
      .filter(({ el, item }) => {
        if (!item.id) {
          item.id = `panel-${Array.from(this.children).indexOf(el) + 1}`;
        }
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });
    for (const { el, item } of widgets) el.slot = `slot-${item.id}`;
    return [...own, ...widgets.map(({ item }) => item)];
  }


  private resolveBreakpointName(): WarDashboardBreakpoint {
    const host = getDashboardLayoutHost(this);
    const list = this.bps;
    const forced = list.find((b) => b.name === host.forceBreakpoint);
    if (forced) return forced;
    const key = JSON.stringify([list, host.hysteresis]);
    if (key !== this.trackerKey) {
      this.trackerKey = key;
      this.tracker = createBreakpointTracker(list, {
        hysteresis: host.hysteresis,
      });
    }
    const width = this.measuredWidth;
    if (width === 0) {
      const hint = list.find((b) => b.name === host.initialBreakpoint);
      if (hint) return hint;
    }
    return this.tracker.update(width);
  }


  private columnsFor(bp: WarDashboardBreakpoint): number {
    const host = getDashboardLayoutHost(this);
    const order = this.bps.map((b) => b.name);
    const raw =
      host.columns === null
        ? bp.columns
        : pick(host.columns, bp.name, order, bp.columns);
    return Number.isInteger(raw) && raw >= 1 && raw <= 48 ? raw : bp.columns;
  }


  private explicit(name: string): DashboardItem[] | undefined {
    const host = getDashboardLayoutHost(this);
    return this.edits[name] ?? host.layouts?.[name];
  }


  private withConstraints(item: DashboardItem, bp: string): DashboardItem {
    const own = item.constraints?.[bp];
    return own ? { ...item, ...own } : item;
  }
}
