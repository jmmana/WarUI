import { type PropertyDeclarations, type TemplateResult, nothing, html } from 'lit';
import { TreeSelectionSync } from './tree-selection-sync.js';


/** Row, cell and range selection of the tree grid, stored as intent. */
export class TreeSelection extends TreeSelectionSync {

  static properties: PropertyDeclarations = {
    selectionMode: { attribute: 'selection-mode' },
    allowDeselectOnClick: {
      attribute: 'allow-deselect-on-click',
      type: Boolean,
    },
    selectedRowKeys: { attribute: false },
    clickBehavior: { attribute: 'click-behavior' },
    rangeIncludesCollapsed: {
      attribute: 'range-includes-collapsed',
      type: Boolean,
    },
    keyboardSelection: { attribute: 'keyboard-selection', type: Boolean },
    selectOnFocus: { attribute: 'select-on-focus', type: Boolean },
    checkboxSelection: { attribute: 'checkbox-selection', type: Boolean },
    checkboxColumnPosition: { attribute: 'checkbox-column-position' },
    checkboxOnly: { attribute: 'checkbox-only', type: Boolean },
    cascadeMode: { attribute: 'cascade-mode' },
    cascadeDirection: { attribute: 'cascade-direction' },
    selectAllCheckbox: { attribute: 'select-all-checkbox', type: Boolean },
    selectAllScope: { attribute: 'select-all-scope' },
    isRowSelectable: { attribute: false },
    rowSelectableField: { attribute: 'row-selectable-field' },
    disabledSelectionReason: { attribute: false },
    selectionUnit: { attribute: 'selection-unit' },
    cellSelectionMode: { attribute: 'cell-selection-mode' },
    multiRange: { attribute: 'multi-range', type: Boolean },
    maxSelection: { attribute: 'max-selection', type: Number },
    beforeSelectionChange: { attribute: false },
    selectionFilterPolicy: { attribute: 'selection-filter-policy' },
    parentStateFromVisible: {
      attribute: 'parent-state-from-visible',
      type: Boolean,
    },
    selectionRemovedRowPolicy: { attribute: 'selection-removed-row-policy' },
    pagination: { type: Boolean },
    pageSize: { attribute: 'page-size', type: Number },
    page: { type: Number },
    selectionSummary: { attribute: 'selection-summary', type: Boolean },
    summaryColumns: { attribute: false },
    summaryAggregates: { attribute: false },
    summaryCountMode: { attribute: 'summary-count-mode' },
    selectedDescendantIndicator: { attribute: 'selected-descendant-indicator' },
    showSelectedOnly: { attribute: 'show-selected-only', type: Boolean },
    announceSelection: { attribute: 'announce-selection' },
    announceProgrammatic: { attribute: 'announce-programmatic', type: Boolean },
    selectionMessages: { attribute: false },
    announcementDebounceMs: {
      attribute: 'announcement-debounce-ms',
      type: Number,
    },
    ariaLabelSelectionColumn: { attribute: 'aria-label-selection-column' },
  };




  // -------------------------------------------------------------- UI

  checkbox(id: string, label: string): TemplateResult | typeof nothing {
    if (!this.g.checkboxSelection || this.mode === 'none') return nothing;
    const node = this.grid.model.getNode(id);
    if (!node) return nothing;
    const st = this.getCheckState(id);
    const ok = this.selectable(node);
    const reason = ok ? undefined : this.g.disabledSelectionReason?.(node);
    return html`<span
      class="sel-box"
      role="checkbox"
      tabindex="-1"
      data-select=${id}
      aria-checked=${st === 'indeterminate' ? 'mixed' : String(st === 'checked')}
      aria-disabled=${ok ? nothing : 'true'}
      aria-label=${this.grid.intl.getBuiltInText('ui.selectRow', 'Select {label}', { label })}
      title=${reason ?? nothing}
      @click=${(e: Event) => {
        e.stopPropagation();
        if (ok) this.onCheckbox(id);
      }}
      ><span aria-hidden="true"
        >${st === 'checked' ? '☑' : st === 'indeterminate' ? '▣' : '☐'}</span
      ></span
    >`;
  }




  headerCheckbox(): TemplateResult | typeof nothing {
    if (!this.g.selectAllCheckbox || this.mode !== 'multiple') return nothing;
    const st = this.headerState();
    return html`<span
      class="sel-box"
      role="checkbox"
      tabindex="0"
      data-select-all
      aria-checked=${st === 'indeterminate' ? 'mixed' : String(st === 'checked')}
      aria-label=${this.g.ariaLabelSelectionColumn ?? this.grid.intl.getBuiltInText('ui.selectAllRows', 'Select all rows')}
      @click=${(e: Event) => {
        e.stopPropagation();
        this.toggleHeader();
      }}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          this.toggleHeader();
        }
      }}
      ><span aria-hidden="true"
        >${st === 'checked' ? '☑' : st === 'indeterminate' ? '▣' : '☐'}</span
      ></span
    >`;
  }




  indicator(id: string, open: boolean): TemplateResult | typeof nothing {
    const mode = this.g.selectedDescendantIndicator;
    if (!mode || mode === 'none' || open || this.mode === 'none')
      return nothing;
    const n = this.getSelectedDescendantCount(id);
    if (!n) return nothing;
    return mode === 'dot'
      ? html`<span
          class="sel-dot"
          role="img"
          aria-label=${this.grid.intl.getBuiltInText('ui.selectedInside', '{n} selected inside', { n })}
          >•</span
        >`
      : html`<span class="sel-count" part="selected-count"
          >${this.grid.intl.getBuiltInText('ui.selectedShort', '{n} selected', { n })}</span
        >`;
  }




  renderSummary(): TemplateResult | typeof nothing {
    if (!this.g.selectionSummary) return nothing;
    const s = this.getSelectionSummary();
    const counts = this.getSelectionCounts();
    return html`<div class="sel-summary" role="status" data-sel-summary>
      <span data-sel-status
        >${this.grid.getMessage('selectedCount', { count: s.selected })}</span
      >
      ${this.grid.intl.getBuiltInText('ui.selectedLabel', 'Selected:')}
      ${s.selected}${counts.hidden ? ` (${this.grid.intl.getBuiltInText('ui.hidden', 'hidden')}: ${counts.hidden})` : ''}${s.partial ? ` (${this.grid.intl.getBuiltInText('ui.partial', 'partial')})` : ''}
      ${Object.entries(s.columns).map(([id, c]) => html`<span data-sum=${id}>${id}: ${c['sum']}</span>`)}
    </div>`;
  }




  renderPager(): TemplateResult | typeof nothing {
    const g = this.g;
    if (!g.pagination) return nothing;
    const size = g.pageSize ?? 25;
    const total = this.grid.scale.pageCount();
    void size;
    const page = Math.min(g.page ?? 0, total - 1);
    const go = (p: number) => {
      const next = Math.max(0, Math.min(total - 1, p));
      if (next === page) return;
      g.page = next;
      this.fire('page-changed', { page: next, pageSize: size });
    };
    return html`<div class="pager" role="navigation" aria-label=${this.grid.intl.getBuiltInText('ui.pages', 'Pages')}>
      <button
        type="button"
        data-page-prev
        ?disabled=${page === 0}
        @click=${() => go(page - 1)}
      >
        ‹
      </button>
      <span data-page-label>${page + 1} / ${total}</span>
      <button
        type="button"
        data-page-next
        ?disabled=${page >= total - 1}
        @click=${() => go(page + 1)}
      >
        ›
      </button>
    </div>`;
  }




  renderLive(): TemplateResult {
    return html`<div
      class="sr-only"
      role="status"
      aria-live="polite"
      data-sel-live
    >
      ${this.announcement}
    </div>`;
  }
}



export type { TreeCheckState, TreeSelectionSource, TreeCellRef, TreeCellRange, TreeSelectOptions, TreeSelectionResult, TreeSelectionProps } from './tree-selection-types.js';
