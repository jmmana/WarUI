/**
 * Scale features of war-tree-grid (A09): the render window, column
 * virtualization, incremental flattening stats, bulk expansion, scroll to
 * node, view state and keyboard navigation over large trees.
 */
import type { PropertyDeclarations, PropertyValues } from 'lit';
import type { WarTreeGrid } from './war-tree-grid.js';
import type { TreeScaleProps } from './tree-scale-types.js';
import { TreeScaleFocus } from './tree-scale-focus.js';

export class TreeScale extends TreeScaleFocus {
  static properties: PropertyDeclarations = {
    rowVirtualization: { attribute: 'row-virtualization', type: Boolean },
    rowBuffer: { attribute: 'row-buffer', type: Number },
    columnVirtualization: {
      attribute: 'column-virtualization',
      type: Boolean,
    },
    columnBuffer: { attribute: 'column-buffer', type: Number },
    flattenStrategy: { attribute: 'flatten-strategy' },
    getNodeId: { attribute: false },
    asyncTransactionWaitMs: { attribute: false },
    batchExpandChunkSize: {
      attribute: 'batch-expand-chunk-size',
      type: Number,
    },
    autoRowHeight: { attribute: 'auto-row-height', type: Boolean },
    restoreStrategy: { attribute: 'restore-strategy' },
    typeAheadSearch: { attribute: 'type-ahead-search', type: Boolean },
    pageKeyRows: { attribute: 'page-key-rows', type: Number },
    paginationMode: { attribute: 'pagination-mode' },
    showAncestorContext: { attribute: 'show-ancestor-context', type: Boolean },
    ancestorContextRowRenderer: { attribute: false },
    stickyAncestors: { attribute: 'sticky-ancestors', type: Boolean },
    maxStickyLevels: { attribute: 'max-sticky-levels', type: Number },
    scrollAnchoring: { attribute: 'scroll-anchoring', type: Boolean },
    fastScrollThreshold: { attribute: 'fast-scroll-threshold', type: Number },
    cellRendererPlaceholder: { attribute: false },
    suppressCellRenderDuringFastScroll: {
      attribute: 'suppress-cell-render-during-fast-scroll',
      type: Boolean,
    },
  };

  sync(changed: PropertyValues): void {
    void changed;
  }

  afterUpdate(): void {
    const g = this.g;
    this.restoreScrollAnchor(g);
    this.lastAnchor = this.anchorNow();
    const sc = this.scroller();
    if (sc && sc.clientHeight !== this.lastClient) {
      this.lastClient = sc.clientHeight;
      this.grid.requestUpdate();
    }
    const key = `${this.rendered.first}:${this.rendered.last}`;
    if (key !== this.announced) {
      this.announced = key;
      this.fire('rendered-rows-changed', this.getRenderedRowRange());
    }
    const stats = this.grid.model.flatStats;
    const flat = stats.last
      ? `${stats.last.id}:${stats.last.open}:${stats.rebuilds}:${stats.rowsTouched}`
      : undefined;
    if (flat && flat !== this.lastFlat) {
      this.lastFlat = flat;
      this.fire('row-expanded-changed', {
        id: stats.last!.id,
        open: stats.last!.open,
        rowsTouched: stats.rowsTouched,
        strategy: stats.strategy,
      });
    }
    this.restoreRowFocus();
  }

  /** Restores the scroll offset of the anchor row after an update. */
  private restoreScrollAnchor(g: WarTreeGrid & TreeScaleProps) {
    if (g.scrollAnchoring && this.lastAnchor && this.grid.scrollTop > 0) {
      const a = this.lastAnchor;
      const rows = this.grid.getRows();
      const i = rows.findIndex((r) => r.key === a.id);
      if (i >= 0) {
        const want = Math.max(
          0,
          this.grid.colsUi.heights(rows).offset(i) - a.offset,
        );
        if (Math.abs(want - this.grid.scrollTop) > 0.5)
          this.grid.setScrollTop(want);
      }
    }
  }
}

export type { TreeViewState, TreeScrollToNodeOptions, TreeScaleProps } from './tree-scale-types.js';
