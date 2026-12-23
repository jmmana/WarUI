import { treeDensity, type TreeDensity, TreeRowHeights } from './tree-columns.js';
import { type TreeRow, nodeState } from './tree-model.js';
import { devWarn } from '../../base/dev-warn.js';
import { TreeColumnsUiBase } from './tree-columns-ui-base.js';

/** Row heights, density and footer values. */
export abstract class TreeColumnsUiHeights extends TreeColumnsUiBase {
  // --------------------------------------------------------------- heights

  get baseRowHeight(): number {
    const d = treeDensity(this.grid.intl.density());
    return this.grid.rowHeight ?? d?.rowHeight ?? 32;
  }

  densityPreset(): TreeDensity | undefined {
    return treeDensity(this.grid.intl.density());
  }

  heightOf(row: TreeRow, index: number): number {
    const g = this.grid;
    const mode = g.autoRowHeight ? 'auto' : (g.rowHeightMode ?? 'fixed');
    const base = this.baseRowHeight;
    if (mode === 'callback' && g.getRowHeight && row.kind === 'node') {
      const cached = this.heightCache.get(row.key);
      if (cached !== undefined) return cached;
      const v = g.getRowHeight({
        row: nodeState(row.node).row,
        level: row.level - 1,
        index,
      });
      let h = base;
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) h = v;
      else
        devWarn(
          'war-tree-grid',
          'getRowHeight returned a non-numeric value; rowHeight is used.',
          true,
        );
      this.heightCache.set(row.key, h);
      return h;
    }
    if (mode === 'auto') {
      const m = this.measuredHeights.get(row.key);
      return m ?? g.estimatedRowHeight ?? base;
    }
    return base;
  }

  protected heightRev = -1;

  heights(rows: readonly TreeRow[]): TreeRowHeights {
    if (this.heightRev !== this.grid.model.rev) {
      this.heightRev = this.grid.model.rev;
      this.heightCache.clear();
    }
    return new TreeRowHeights(
      rows.map(
        (r, i) => this.heightOf(r, i) + this.grid.rowx.detailHeight(r.key),
      ),
    );
  }

  refreshRowHeights(): void {
    this.heightCache.clear();
    this.fire('row-heights-changed', { reason: 'refresh' });
    this.grid.requestUpdate();
  }

  resetRowHeights(): void {
    this.measuredHeights.clear();
    this.refreshRowHeights();
  }

  /** Reads the height of the drawn rows in auto mode. */
  measure(): void {
    const g = this.grid;
    if (g.rowHeightMode !== 'auto' && !g.autoRowHeight) return;
    let changed = false;
    const rowsNow = g.getRows();
    const top = this.heights(rowsNow).indexAt(g.scrollTop);
    const above = new Map(rowsNow.slice(0, top).map((r, i) => [r.key, i]));
    let shift = 0;
    for (const el of g.shadowRoot?.querySelectorAll<HTMLElement>(
      '.row[data-key]',
    ) ?? []) {
      const key = el.dataset['key']!;
      const raw =
        el.offsetHeight ||
        this.measuredHeights.get(key) ||
        g.estimatedRowHeight ||
        this.baseRowHeight;
      const h = Math.min(
        g.maxRowHeight ?? Infinity,
        Math.max(g.minRowHeight ?? 0, raw),
      );
      if (this.measuredHeights.get(key) !== h) {
        const old = this.measuredHeights.get(key);
        this.measuredHeights.set(key, h);
        changed = true;
        if (above.has(key))
          shift += h - (old ?? g.estimatedRowHeight ?? this.baseRowHeight);
        this.fire('row-height-change', { key, height: h, previous: old });
      }
    }
    if (changed) {
      if (shift) g.setScrollTop(Math.max(0, g.scrollTop + shift));
      this.fire('row-heights-changed', { reason: 'measure', shift });
      g.requestUpdate();
    }
  }


  // ---------------------------------------------------------------- footer

  footerRows(rows: readonly TreeRow[]): unknown[] {
    const g = this.grid;
    const scope = g.footerAggregateScope ?? 'all';
    const all: TreeRow[] = [];
    if (scope === 'visible') all.push(...rows.filter((r) => r.kind === 'node'));
    else
      g.model.forEachNode((n) => {
        if (
          scope === 'leaves' &&
          g.model.isExpandable(n) &&
          nodeState(n).children.length
        )
          return;
        all.push({
          kind: 'node',
          node: n,
          level: n.level + 1,
          posinset: 1,
          setsize: 1,
          key: n.id,
        });
      });
    return all.map((r) => nodeState(r.node).row);
  }

  getFooterValues(rows: readonly TreeRow[]): Record<string, unknown> {
    const data = this.footerRows(rows);
    const out: Record<string, unknown> = {};
    for (const leaf of this.cols.leaves()) {
      if (!leaf.def.aggregate) continue;
      const list = Array.isArray(leaf.def.aggregate)
        ? leaf.def.aggregate
        : [leaf.def.aggregate];
      const values = list.map((_, i) =>
        this.cols.aggregateOf(leaf.def, data, i),
      );
      out[leaf.id] = values.length === 1 ? values[0] : values;
    }
    return out;
  }
}
