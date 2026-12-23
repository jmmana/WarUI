/** TREE-A13-F14: configurable status panels. */
/**
 * Status bar of war-tree-grid (A13-F14): count panels, an aggregate of the
 * selected leaf rows, a loading panel and custom panels. Values are debounced.
 *
 * Definitions: total = every node in the data, visible = rows currently
 * drawn (after filter and expansion), filtered = nodes matching the filter
 * (equal to total without one), selected = selected nodes.
 */
import { html, nothing, type TemplateResult } from 'lit';
import { devWarn } from '../../../base/dev-warn.js';
import { treeFormatNumber } from '../tree-intl.js';
import { type Snapshot, type StatusBarConfig, type StatusPanel, type TreeStatusProps } from './status/status-types.js';
export { TREE_STATUS_BUILTINS } from './status/status-types.js';
export type { StatusPanelContext, StatusPanel, StatusBarConfig, TreeStatusProps } from './status/status-types.js';
export { styles } from './status/status-styles.js';
import type { WarTreeGrid } from '../war-tree-grid.js';

export class TreeStatus {
  private snap: Snapshot | undefined;
  private sig = '';
  private timer: ReturnType<typeof setTimeout> | undefined;
  private subs: (() => void)[] = [];
  private subscribed: readonly (StatusPanel | string)[] | undefined;
  private announce = '';
  private announceAt = 0;

  private dirty = 0;

  constructor(private readonly grid: WarTreeGrid) {
    for (const name of [
      'war-edit-commit',
      'war-transaction-applied',
      'war-data-bound',
      'war-children-loaded',
    ])
      grid.addEventListener(name, () => this.dirty++);
  }

  private get config(): StatusBarConfig | undefined {
    const s = (this.grid as unknown as TreeStatusProps).statusBar;
    if (!s) return undefined;
    return typeof s === 'object' ? s : {};
  }
  get enabled(): boolean {
    return !!this.config;
  }

  panels(): StatusPanel[] {
    const cfg = this.config;
    if (!cfg) return [];
    const list = [
      ...(cfg.panels ?? ['total', 'visible', 'selected']),
      ...this.grid.pluginHost.statusPanels,
    ];
    const out: StatusPanel[] = [];
    for (const p of list) {
      const panel = typeof p === 'string' ? this.getBuiltIn(p) : p;
      if (!panel) {
        devWarn(
          'war-tree-grid',
          `unknown status panel "${typeof p === 'string' ? p : p.id}"`,
          true,
        );
        continue;
      }
      out.push(panel);
    }
    return out;
  }
  private getBuiltIn(id: string): StatusPanel | undefined {
    const labels: Record<string, string> = {
      total: this.grid.intl.getBuiltInText('ui.total', 'Total'),
      visible: this.grid.intl.getBuiltInText('ui.visible', 'Visible'),
      filtered: this.grid.intl.getBuiltInText('ui.filtered', 'Filtered'),
      selected: this.grid.intl.getBuiltInText('ui.selected', 'Selected'),
      sum: this.grid.intl.getBuiltInText('ui.sum', 'Sum'),
      avg: this.grid.intl.getBuiltInText('ui.average', 'Average'),
      loading: this.grid.intl.getBuiltInText('ui.status', 'Status'),
    };
    if (!(id in labels)) return undefined;
    return {
      id,
      label: labels[id],
      align: id === 'sum' || id === 'avg' || id === 'loading' ? 'end' : 'start',
    };
  }

  private compute(): Snapshot {
    const g = this.grid;
    let total = 0;
    g.forEachNode(() => void total++);
    const counts = g.query.getMatchCount();
    const keys = g.getSelectedKeys();
    const col = this.config?.aggregateColumn;
    let sum: number | undefined;
    let n = 0;
    if (col) {
      const leaf = g.colsUi.cols.leaves(true).find((l) => l.id === col);
      if (leaf) {
        for (const k of keys) {
          const node = g.getNodeById(k);
          if (!node || node.children.length) continue;
          const v = g.colsUi.cols.valueOf(leaf.def, node.row);
          const num = typeof v === 'number' ? v : Number(v);
          if (
            v === null ||
            v === undefined ||
            v === '' ||
            !Number.isFinite(num)
          )
            continue;
          sum = (sum ?? 0) + num;
          n++;
        }
      }
    }
    return {
      total,
      visible: counts.visibleRows,
      filtered: counts.matches,
      selected: keys.length,
      sum,
      avg: sum === undefined ? undefined : sum / n,
      loading: g.server.loading,
    };
  }
  private signature(): string {
    const g = this.grid;
    const counts = g.query.getMatchCount();
    return [
      g.getSelectedKeys().length,
      counts.visibleRows,
      counts.matches,
      g.server.loading,
      this.config?.aggregateColumn ?? '',
      this.dirty,
    ].join('|');
  }

  sync(): void {
    // Reserved: panels are recomputed from afterUpdate.
  }
  afterUpdate(): void {
    if (!this.enabled) {
      this.teardown();
      return;
    }
    const panels = this.config?.panels;
    if (this.subscribed !== panels) {
      this.teardown();
      this.subscribed = panels;
      for (const p of this.panels()) {
        const off = p.onInit?.(this.grid.api, () => this.grid.requestUpdate());
        if (off) this.subs.push(off);
      }
    }
    const sig = this.signature();
    if (sig === this.sig && this.snap) return;
    this.sig = sig;
    if (!this.snap) {
      this.snap = this.compute();
      this.grid.requestUpdate();
      return;
    }
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.snap = this.compute();
      this.grid.requestUpdate();
    }, this.config?.debounceMs ?? 50);
  }
  private teardown(): void {
    clearTimeout(this.timer);
    for (const off of this.subs) off();
    this.subs = [];
    this.subscribed = undefined;
    this.snap = undefined;
    this.sig = '';
  }
  dispose(): void {
    this.teardown();
  }

  private format(value: number | undefined): string {
    if (value === undefined) return '–';
    const col = this.config?.aggregateColumn;
    const leaf = col
      ? this.grid.colsUi.cols.leaves(true).find((l) => l.id === col)
      : undefined;
    const r = leaf ? this.grid.colsUi.cols.resolved(leaf.def) : undefined;
    if (r?.format) return r.format(value, {});
    if (r?.valueFormatter) return String(r.valueFormatter(value, {}));
    return treeFormatNumber(value, this.grid.intl.locale, r?.numberFormat);
  }
  values(): Record<string, string> {
    const s = this.snap ?? this.compute();
    return {
      total: String(s.total),
      visible: String(s.visible),
      filtered: String(s.filtered),
      selected: String(s.selected),
      sum: this.format(s.sum),
      avg: this.format(s.avg),
      loading: s.loading
        ? this.grid.intl.getBuiltInText('ui.loadingEllipsis', 'Loading…')
        : this.grid.intl.getBuiltInText('ui.ready', 'Ready'),
    };
  }
  getPanel(
    id: string,
  ): { id: string; label: string; value: string } | undefined {
    const p = this.panels().find((x) => x.id === id);
    if (!p) return undefined;
    const values = this.values();
    const out = p.render?.({ api: this.grid.api, values });
    return {
      id,
      label: p.label ?? id,
      value: typeof out === 'string' ? out : (values[id] ?? ''),
    };
  }

  render(): TemplateResult | typeof nothing {
    if (!this.enabled) return nothing;
    const panels = this.panels();
    if (!panels.length) return nothing;
    const values = this.values();
    const text = panels
      .filter((p) => p.id in values)
      .map((p) => `${p.label ?? p.id} ${values[p.id]}`)
      .join(', ');
    const now = Date.now();
    if (text !== this.announce && now - this.announceAt > 1000) {
      this.announce = text;
      this.announceAt = now;
    }
    const part = (align: 'start' | 'center' | 'end') =>
      panels
        .filter((p) => (p.align ?? 'start') === align)
        .map((p) => {
          const out = p.render?.({ api: this.grid.api, values });
          const showAgg =
            (p.id === 'sum' || p.id === 'avg') && this.snap?.sum === undefined;
          return html`<span class="sb-panel" data-panel=${p.id}>
            <span class="sb-label">${p.label ?? p.id}</span>
            <span class="sb-value"
              >${out ?? (showAgg ? '–' : (values[p.id] ?? ''))}</span
            >
          </span>`;
        });
    return html`<div
      class="status-bar"
      role="status"
      aria-live="polite"
      aria-label=${this.config?.ariaLabel ?? this.grid.intl.getBuiltInText('ui.statusBar', 'Status bar')}
    >
      <span class="sb-group">${part('start')}</span>
      <span class="sb-group">${part('center')}</span>
      <span class="sb-group sb-end">${part('end')}</span>
    </div>`;
  }
}

const instances = new WeakMap<WarTreeGrid, TreeStatus>();

export function get(host: WarTreeGrid): TreeStatus {
  let status = instances.get(host);
  if (!status) {
    status = new TreeStatus(host);
    instances.set(host, status);
  }
  return status;
}

export function render(host: WarTreeGrid) {
  return get(host).render();
}
