import type { PropertyDeclarations, PropertyValues } from 'lit';
import { TreeQueryServer } from './tree-query-server.js';

/** Sorting, filtering, quick search and server delegation of the tree grid. */
export class TreeQuery extends TreeQueryServer {
  static properties: PropertyDeclarations = {
    sortable: { type: Boolean },
    sortCycle: { attribute: 'sort-cycle' },
    multiSort: { attribute: 'multi-sort', type: Boolean },
    multiSortKey: { attribute: 'multi-sort-key' },
    maxSortColumns: { attribute: 'max-sort-columns', type: Number },
    collator: { attribute: false },
    collatorOptions: { attribute: false },
    sortCollation: { attribute: 'sort-collation' },
    sortNulls: { attribute: 'sort-nulls' },
    sortGroup: { attribute: false },
    controlledSort: { attribute: 'controlled-sort', type: Boolean },
    filterRow: { attribute: 'filter-row', type: Boolean },
    filterDebounceMs: { attribute: 'filter-debounce-ms', type: Number },
    defaultFilterOperator: { attribute: 'default-filter-operator' },
    filterMode: { attribute: 'filter-mode' },
    pruneEmptyParents: { attribute: 'prune-empty-parents', type: Boolean },
    contextRowClass: { attribute: 'context-row-class' },
    isContextRow: { attribute: false },
    filterExpandMode: { attribute: 'filter-expand-mode' },
    restoreExpansionOnClear: {
      attribute: 'restore-expansion-on-clear',
      type: Boolean,
    },
    quickSearch: { attribute: 'quick-search' },
    quickSearchColumns: { attribute: false },
    quickSearchBehavior: { attribute: 'quick-search-behavior' },
    caseSensitive: { attribute: 'case-sensitive', type: Boolean },
    diacriticSensitive: { attribute: 'diacritic-sensitive', type: Boolean },
    highlightClass: { attribute: 'highlight-class' },
    searchBox: { attribute: 'search-box', type: Boolean },
    wrapSearch: { attribute: 'wrap-search', type: Boolean },
    searchReveal: { attribute: 'search-reveal', type: Boolean },
    externalFilter: { attribute: false },
    columnMenu: { attribute: 'column-menu', type: Boolean },
    filterApplyMode: { attribute: 'filter-apply-mode' },
    showFilterIndicator: { attribute: 'show-filter-indicator', type: Boolean },
    announceMatches: { attribute: 'announce-matches', type: Boolean },
    matchCountFormatter: { attribute: false },
    emptyFilterTemplate: { attribute: false },
    liveRegionPoliteness: { attribute: 'live-region-politeness' },
    showFilteredCounts: { attribute: 'show-filtered-counts' },
    countScope: { attribute: 'count-scope' },
    countFormatter: { attribute: false },
    operationsMode: { attribute: 'operations-mode' },
    workerProcessing: { attribute: 'worker-processing', type: Boolean },
    incrementalFilter: { attribute: 'incremental-filter', type: Boolean },
  };

  // ---------------------------------------------------------- lifecycle

  /** Reacts to property changes; called from willUpdate. */
  sync(changed: PropertyValues): void {
    const g = this.g;
    if (changed.has('sortModel')) {
      const now = JSON.stringify(g.sortModel);
      if (now !== this.sortApplied) {
        this.sortApplied = now;
        this.version++;
      }
    }
    const key = this.currentKey();
    const search = g.quickSearch ?? '';
    if (key !== this.criteriaKey) {
      const first = this.criteriaKey === '';
      this.criteriaKey = key;
      this.version++;
      if (!first) {
        if (!this.snapshot && this.filterActive())
          this.snapshot = [...g.model.expanded];
        this.afterApply('api');
      }
    }
    if (search !== this.searchTerm) this.searchTerm = search;
    if (
      [
        'data',
        'operationsMode',
        'sortGroup',
        'collator',
        'collatorOptions',
        'sortCollation',
        'sortNulls',
        'locale',
        'columns',
      ].some((k) => changed.has(k))
    )
      this.version++;
    this.serverSync();
  }

  /** Emits the metrics of the last pass and moves focus to the empty state. */
  afterUpdate(): void {
    if (this.metrics.length) {
      const grouped = new Map<string, { durationMs: number; nodes: number }>();
      for (const m of this.metrics.splice(0)) {
        const cur = grouped.get(m.operation) ?? { durationMs: 0, nodes: 0 };
        cur.durationMs += m.durationMs;
        cur.nodes = Math.max(cur.nodes, m.nodes);
        grouped.set(m.operation, cur);
      }
      for (const [operation, v] of grouped) {
        this.fire('perf-metrics', {
          operation,
          durationMs: v.durationMs,
          nodeCount: v.nodes,
        });
        if (v.durationMs > 150)
          this.fire('operation-progress', {
            operation,
            processed: v.nodes,
            total: v.nodes,
            done: true,
          });
      }
    }
    if (this.focusEmpty) {
      this.focusEmpty = false;
      this.grid.shadowRoot
        ?.querySelector<HTMLElement>('.empty [data-clear]')
        ?.focus();
    }
  }
}

export type {
  TreeSortDirection,
  TreeSortState,
  TreeSortItem,
  TreeComparatorContext,
  TreeComparator,
  TreeFilterCondition,
  TreeColumnFilter,
  TreeFilterModel,
  TreeFilterDefinition,
  TreeFilterMode,
  TreeRowFilterState,
  TreeMatchCount,
  TreeServerRequest,
  TreeServerResponse,
  TreeQueryProps,
  TreeQueryColumn,
  TreeView,
} from './tree-query-types.js';

export { TREE_OPERATORS, treeNaturalComparator } from './tree-query-support.js';
