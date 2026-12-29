import type { DashboardItem } from './dashboard-layout-types.js';
import { stripDerived } from './dashboard-layout-values.js';
import type { LayoutItem } from '@warlockcode/warui-core/dashboard/collision-modes';
import { getDashboardLayoutHost } from './dashboard-layout-host.js';
import { DashboardLayoutBaseModel } from './dashboard-layout-base-model.js';

/** Layout, breakpoint and responsive state accessors of the dashboard layout. */
export abstract class DashboardLayoutBaseQueries extends DashboardLayoutBaseModel {
  // ------------------------------------------------------- public api

  /** The panels as laid out at the active breakpoint. */
  getLayout(): DashboardItem[] {
    const host = getDashboardLayoutHost(this);
    const bare = host.strictTokens && !host.serializeTokens;
    return (host.drag?.preview ?? host.view?.items ?? []).map((item) => {
      const copy = { ...item };
      if (bare) delete copy.tokens;
      return copy;
    });
  }

  getBreakpoint(): {
    name: string;
    columns: number;
    minWidth: number;
    width: number;
  } {
    const host = getDashboardLayoutHost(this);
    const view = host.view ?? host.buildView();
    return {
      name: view.bp.name,
      columns: view.columns,
      minWidth: view.bp.minWidth,
      width: this.measuredWidth,
    };
  }

  get activeBreakpoint(): string {
    const host = getDashboardLayoutHost(this);
    return (host.view ?? host.buildView()).bp.name;
  }

  get activeColumns(): number {
    const host = getDashboardLayoutHost(this);
    return (host.view ?? host.buildView()).columns;
  }

  get stacked(): boolean {
    const host = getDashboardLayoutHost(this);
    return (host.view ?? host.buildView()).stacked;
  }

  get hiddenPanels(): DashboardItem[] {
    const host = getDashboardLayoutHost(this);
    return (host.view ?? host.buildView()).hidden;
  }

  getPanel(id: string): DashboardItem | null {
    const host = getDashboardLayoutHost(this);
    return host.view?.items.find((item) => item.id === id) ?? null;
  }

  hasPanel(id: string): boolean {
    const host = getDashboardLayoutHost(this);
    return host.declared().some((item) => item.id === id);
  }

  /** The layout derived or stored for any breakpoint. */
  getDerivedLayout(name: string): DashboardItem[] {
    const host = getDashboardLayoutHost(this);
    const bp = host.bps.find((b) => b.name === name);
    return bp ? this.layoutFor(bp) : [];
  }

  /** Stores the layout of a breakpoint so later changes do not derive it. */
  materializeLayout(name: string): void {
    const host = getDashboardLayoutHost(this);
    const bp = host.bps.find((b) => b.name === name);
    if (!bp) return;
    // A new object, like commit(): an edit session holds the one before.
    host.edits = { ...host.edits, [name]: this.layoutFor(bp).map(stripDerived) };
    this.requestUpdate();
  }

  getResponsiveState(includeDerived = false): {
    version: number;
    layouts: Record<
      string,
      { id: string; x: number; y: number; w: number; h: number }[]
    >;
  } {
    const host = getDashboardLayoutHost(this);
    const out: Record<
      string,
      { id: string; x: number; y: number; w: number; h: number }[]
    > = {};
    const plain = (list: readonly LayoutItem[]) =>
      list.map(({ id, x, y, w, h }) => ({ id, x, y, w, h }));
    for (const bp of host.bps) {
      const stored = host.explicit(bp.name);
      if (stored) out[bp.name] = plain(stored);
      else if (includeDerived) out[bp.name] = plain(this.layoutFor(bp));
    }
    return { version: 1, layouts: out };
  }

  setResponsiveState(state: {
    version?: number;
    layouts?: Record<string, DashboardItem[]>;
  }): boolean {
    const host = getDashboardLayoutHost(this);
    if (!state || state.version !== 1 || typeof state.layouts !== 'object')
      return false;
    host.edits = { ...state.layouts };
    this.requestUpdate();
    return true;
  }
}
