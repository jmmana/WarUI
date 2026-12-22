import { type TemplateResult, nothing, html } from 'lit';
import { TreeQueryUiMenuState } from './tree-query-ui-menu-state.js';

/** Sortable headers: clicks, keys, attributes and the menu button. */
export abstract class TreeQueryUiHeader extends TreeQueryUiMenuState {
  onHeaderClick(event: MouseEvent, id: string): void {
    const target = event.target as HTMLElement;
    if (target.closest('[data-resize],[data-menu],button,input,select')) return;
    this.q.activateHeader(id, this.multiKey(event));
  }

  onHeaderKey(event: KeyboardEvent, id: string): void {
    if (event.target !== event.currentTarget) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (!this.q.isSortable(this.q.columnDef(id))) return;
    event.preventDefault();
    this.q.activateHeader(id, this.multiKey(event));
  }

  /** Attributes and parts a sortable or filtered header adds. */
  headerAttrs(id: string, label: string) {
    const q = this.q;
    const def = q.columnDef(id);
    const sortable = q.isSortable(def);
    const state = q.sortStateOf(id);
    const priority = q.priorityOf(id);
    const multi = (this.grid.sortModel as unknown[]).length > 1;
    const next = q.nextSort(id);
    return {
      sortable,
      state,
      priority: multi ? priority : 0,
      ariaSort: sortable
        ? state === 'asc'
          ? 'ascending'
          : state === 'desc'
            ? 'descending'
            : 'none'
        : undefined,
      name:
        sortable && state !== 'none'
          ? `${label}, sorted ${state === 'asc' ? 'ascending' : 'descending'}${multi ? `, priority ${priority}` : ''}`
          : undefined,
      description: sortable
        ? next === 'none'
          ? 'activate to clear the sort'
          : `activate to sort ${next === 'asc' ? 'ascending' : 'descending'}`
        : undefined,
    };
  }

  renderSortMark(id: string): TemplateResult | typeof nothing {
    const a = this.headerAttrs(id, '');
    if (!a.sortable) return nothing;
    return html`<span class="sort-ind" aria-hidden="true" data-sort=${a.state}
        >${
          a.state === 'none'
            ? ''
            : (this.grid.intl.icon(
                a.state === 'asc' ? 'sortAsc' : 'sortDesc',
              ) ?? (a.state === 'asc' ? '▲' : '▼'))
        }</span
      >${
        a.priority && a.state !== 'none'
          ? html`<span class="sort-badge" aria-hidden="true"
              >${a.priority}</span
            >`
          : nothing
      }`;
  }

  renderMenuButton(id: string, label: string): TemplateResult | typeof nothing {
    const g = this.grid;
    const def = this.q.columnDef(id);
    const active = this.columnFilter(id) !== undefined;
    return html`${
      g.showFilterIndicator && active
        ? html`<span class="filter-ind" role="img" aria-label=${this.grid.intl.getBuiltInText('ui.filteredColumn', 'Filtered')}
            >⧩</span
          >`
        : nothing
    }${
      g.columnMenu && this.q.isFilterable(def)
        ? html`<button
            type="button"
            class="menu-btn"
            data-menu=${id}
            aria-haspopup="dialog"
            aria-expanded=${String(this.q.menuOpen === id)}
            aria-label=${this.grid.intl.getBuiltInText('ui.columnMenu', 'Column menu: {label}', { label })}
            @click=${() => this.toggleMenu(id)}
          >
            ⋮
          </button>`
        : nothing
    }`;
  }
}
