import { type TemplateResult, nothing, html } from 'lit';
import { nodeState } from './tree-model.js';
import { TreeQueryUiInputs } from './tree-query-ui-inputs.js';

/** Headers, filter row, column menu, search box and status of the query. */
export class TreeQueryUi extends TreeQueryUiInputs {
  // -------------------------------------------------------- search box

  renderSearch(): TemplateResult | typeof nothing {
    const g = this.grid;
    if (!g.searchBox) return nothing;
    const m = this.q.activeMatch;
    return html`<div class="qs" role="search" part="search">
      <input
        data-qs
        type="search"
        aria-label=${this.grid.intl.getBuiltInText('ui.search', 'Search')}
        .value=${g.quickSearch ?? ''}
        @input=${(e: Event) => {
          const v = (e.target as HTMLInputElement).value;
          clearTimeout(this.searchTimer);
          this.searchTimer = setTimeout(() => {
            g.quickSearch = v;
          }, this.debounce);
        }}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key !== 'Enter') return;
          e.preventDefault();
          clearTimeout(this.searchTimer);
          const v = (e.target as HTMLInputElement).value;
          if (v !== (g.quickSearch ?? '')) g.quickSearch = v;
          else if (e.shiftKey) this.q.searchPrevious();
          else this.q.searchNext();
        }}
      />
      <span class="qs-count" data-qs-count
        >${m.total ? m.index + 1 : 0} / ${m.total}</span
      >
      <button
        type="button"
        data-qs-prev
        aria-label=${this.grid.intl.getBuiltInText('ui.previousMatch', 'Previous match')}
        @click=${() => this.q.searchPrevious()}
      >
        ‹
      </button>
      <button
        type="button"
        data-qs-next
        aria-label=${this.grid.intl.getBuiltInText('ui.nextMatch', 'Next match')}
        @click=${() => this.q.searchNext()}
      >
        ›
      </button>
    </div>`;
  }

  // ------------------------------------------------------ status, empty

  renderLive(): TemplateResult {
    return html`<div
      class="sr-only"
      role="status"
      data-live
      aria-live=${this.grid.liveRegionPoliteness ?? 'polite'}
      aria-atomic="true"
    >
      ${this.q.announcement}
    </div>`;
  }

  renderEmpty(): TemplateResult {
    const g = this.grid;
    const clear = () => {
      this.q.clearFilters();
    };
    return html`<div class="empty" part="empty" role="row">
      <div role="gridcell">
        ${
          g.emptyFilterTemplate
            ? g.emptyFilterTemplate({ clear })
            : html`<span>${this.grid.intl.getBuiltInText('ui.noFilterMatches', 'No rows match the filters.')}</span>
                <button type="button" data-clear @click=${clear}>
                  ${this.grid.intl.getBuiltInText('ui.clearFilters', 'Clear filters')}
                </button>`
        }
      </div>
    </div>`;
  }

  /** The badge of a row: filtered counts or the hidden-match count. */
  badge(id: string, open: boolean): string | undefined {
    const g = this.grid;
    const q = this.q;
    const node = g.model.getNode(id);
    if (!node || !nodeState(node).children.length) return undefined;
    const active = q.filterActive();
    if (g.filterExpandMode === 'keep-current' && active && !open) {
      const n = q.subtreeMatches(id);
      if (n) return `${n}`;
    }
    if (!g.showFilteredCounts) return undefined;
    if (!active && g.showFilteredCounts !== 'always') return undefined;
    const c = q.getNodeMatchCount(id);
    return g.countFormatter ? g.countFormatter(c) : `${c.matched}/${c.total}`;
  }
}
