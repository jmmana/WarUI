import type { PropertyDeclarations, PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { type TreePinInput, type TreeDensity, registerTreeDensity, treeDensityPresets, type TreeLeaf } from './tree-columns.js';
import { TreeColumnsUiPointer } from './tree-columns-ui-pointer.js';


export class TreeColumnsUi extends TreeColumnsUiPointer {
  static properties: PropertyDeclarations = {
    columnTypes: { attribute: false },
    defaultColumnWidth: { attribute: 'default-column-width', type: Number },
    resizeMode: { attribute: 'resize-mode' },
    resizable: { type: Boolean },
    reorderable: { type: Boolean },
    maxPinnedWidth: { attribute: 'max-pinned-width', type: Number },
    pinnedShadow: { attribute: 'pinned-shadow', type: Boolean },
    responsive: { type: Boolean },
    layoutWidth: { attribute: 'layout-width', type: Number },
    layoutDirection: { attribute: 'direction' },
    autoSizeOnLoad: { attribute: 'auto-size-on-load', type: Boolean },
    autoSizeStrategy: { attribute: 'auto-size-strategy' },
    autoSizeSampleSize: { attribute: 'auto-size-sample-size', type: Number },
    includeHeaderInAutoSize: {
      attribute: 'include-header-in-auto-size',
      type: Boolean,
    },
    measureText: { attribute: false },
    showFooter: { attribute: 'show-footer', type: Boolean },
    footerAggregateScope: { attribute: 'footer-aggregate-scope' },
    headerRowHeight: { attribute: false },
    rowHeightMode: { attribute: 'row-height-mode' },
    getRowHeight: { attribute: false },
    estimatedRowHeight: { attribute: 'estimated-row-height', type: Number },
    minRowHeight: { attribute: 'min-row-height', type: Number },
    maxRowHeight: { attribute: 'max-row-height', type: Number },
    density: {},
    columnChooser: { attribute: false },
    stateVersion: { attribute: 'state-version', type: Number },
    onStateMigrate: { attribute: false },
    showTreeLines: { attribute: 'show-tree-lines', type: Boolean },
    cellOverflow: { attribute: 'cell-overflow' },
    getColSpan: { attribute: false },
    spanAcrossPinned: { attribute: 'span-across-pinned', type: Boolean },
    locale: {},
  };


  // ------------------------------------------------------------- lifecycle

  sync(changed: PropertyValues): void {
    const g = this.grid;
    const c = this.cols;
    c.defaultColumnWidth = g.defaultColumnWidth ?? 160;
    c.maxPinnedWidth = g.maxPinnedWidth ?? Infinity;
    c.responsive = !!g.responsive;
    c.stateVersion = g.stateVersion ?? 1;
    c.onStateMigrate = g.onStateMigrate;
    c.columnTypes = g.columnTypes ?? {};
    c.locale = g.locale ?? 'en';
    c.timeZone = (g as { timeZone?: string }).timeZone;
    c.calendar = (g as { calendar?: string }).calendar;
    c.warn = (m) => devWarn('war-tree-grid', m, true);
    if (g.columns !== this.lastDefs || !this.lastDefs) {
      this.lastDefs = g.columns;
      c.setDefs(
        g.columns?.length
          ? g.columns
          : [{ field: g.treeColumn ?? 'name', header: g.treeColumn ?? g.intl.getBuiltInText('ui.name', 'Name') }],
      );
    }
    if (
      changed.has('layoutWidth') ||
      changed.has('columns') ||
      changed.has('responsive')
    )
      c.applyResponsive(this.width());
  }


  // --------------------------------------------------------------- the rest

  pin(id: string, side: TreePinInput = 'left'): void {
    this.cols.pin(id, side);
    this.cols.enforcePinLimit(this.width());
  }


  registerDensity(name: string, d: TreeDensity): void {
    registerTreeDensity(name, d);
    this.fire('density-registered', { name });
  }

  densityPresets(): Record<string, TreeDensity> {
    return treeDensityPresets();
  }


  /** Columns covered by the span of an earlier cell in this row. */
  spanMap(row: unknown, leaves: readonly TreeLeaf[]): Map<number, number> {
    const g = this.grid;
    const spans = new Map<number, number>();
    for (let i = 0; i < leaves.length; i++) {
      const leaf = leaves[i]!;
      const def = this.cols.resolved(leaf.def);
      const raw = g.getColSpan
        ? g.getColSpan({ row, column: leaf.def })
        : typeof def.colSpan === 'function'
          ? def.colSpan(row)
          : def.colSpan;
      let n = Math.max(1, Math.floor(raw ?? 1));
      if (n > 1) {
        const pin = this.cols.pinOf(leaf.id);
        n = Math.min(n, leaves.length - i);
        if (!g.spanAcrossPinned && g.spanRespectsPinning !== false)
          for (let k = 1; k < n; k++)
            if (this.cols.pinOf(leaves[i + k]!.id) !== pin) {
              n = k;
              break;
            }
        spans.set(i, n);
        i += n - 1;
      }
    }
    return spans;
  }
}

export type { TreeColumnProps } from './tree-columns-ui-types.js';
