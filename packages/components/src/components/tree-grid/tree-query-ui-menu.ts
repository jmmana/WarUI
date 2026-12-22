import type { TreeLeaf } from './tree-columns.js';
import { type TemplateResult, nothing, html } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { TreeQueryUiMenuState } from './tree-query-ui-menu-state.js';

/** Column menu rendering: panel, tabs, set values and footer. */
export abstract class TreeQueryUiMenu extends TreeQueryUiMenuState {
  renderMenu(
    leaves: readonly TreeLeaf[],
    widths: Map<string, number>,
  ): TemplateResult | typeof nothing {
    const q = this.q;
    const id = q.menuOpen;
    if (!id) return nothing;
    const leaf = leaves.find((l) => l.id === id);
    if (!leaf) return nothing;
    const def = q.columnDef(id);
    const label = def.header ?? id;
    let left = 0;
    for (const l of leaves) {
      if (l.id === id) break;
      left += widths.get(l.id) ?? 0;
    }
    return html`<div
      class="menu"
      role="dialog"
      aria-label=${`${label} filter`}
      data-menu-panel=${id}
      style=${cssomStyle({ 'inset-inline-start': `${left}px` })}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Escape') this.closeMenu();
      }}
    >
      ${this.renderMenuTabs(id)}
      ${q.menuTab === 'filter' ? this.renderMenuFilter(id) : this.renderMenuSet(id)}
      ${this.renderMenuFooter(id)}
    </div>`;
  }

  /** Renders the tab buttons of the column menu. */
  protected renderMenuTabs(id: string): TemplateResult {
    const q = this.q;
    const tabs = q.columnDef(id).menuTabs ?? ['filter', 'set'];
    return html`
      <div role="tablist">
        ${tabs.map(
          (t) =>
            html`<button
              type="button"
              role="tab"
              data-mtab=${t}
              aria-selected=${String(q.menuTab === t)}
              @click=${() => {
                q.menuTab = t;
                this.grid.requestUpdate();
              }}
            >
              ${t === 'filter'
                ? this.grid.intl.getBuiltInText('ui.filterTab', 'Filter')
                : this.grid.intl.getBuiltInText('ui.valuesTab', 'Values')}
            </button>`,
        )}
      </div>
    `;
  }

  /** Renders the distinct values list of the set tab. */
  protected renderMenuSet(id: string): TemplateResult {
    const q = this.q;
    const values = this.distinct(id).filter((v) =>
      v.toLowerCase().includes(q.menuSetSearch.toLowerCase()),
    );
    return html`<div class="mbody">
      <input
        data-mset-search
        type="search"
        aria-label=${this.grid.intl.getBuiltInText('ui.searchValues', 'Search values')}
        .value=${q.menuSetSearch}
        @input=${(e: Event) => {
          q.menuSetSearch = (e.target as HTMLInputElement).value;
          this.grid.requestUpdate();
        }}
      />
      <ul class="set">
        ${values.map(
          (v) =>
            html`<li>
              <label
                ><input
                  type="checkbox"
                  data-mset=${v}
                  .checked=${q.menuSet?.has(v) ?? false}
                  @change=${(e: Event) => {
                    q.menuSet ??= new Set();
                    if ((e.target as HTMLInputElement).checked)
                      q.menuSet.add(v);
                    else q.menuSet.delete(v);
                    this.menuChanged();
                  }}
                />
                ${v}</label
              >
            </li>`,
        )}
      </ul>
    </div>`;
  }

  /** Renders the apply, reset and close buttons of the column menu. */
  protected renderMenuFooter(id: string): TemplateResult {
    const q = this.q;
    const apply = this.grid.filterApplyMode === 'apply';
    return html`
      <div class="mfoot">
        ${
          apply
            ? html`<button
                type="button"
                data-mapply
                @click=${() => {
                  this.applyMenu();
                  this.closeMenu();
                }}
              >
                ${this.grid.intl.getBuiltInText('ui.apply', 'Apply')}
              </button>`
            : nothing
        }
        <button
          type="button"
          data-mreset
          @click=${() => {
            const columns = q.normalizeFilter(
              this.grid.filterModel,
              false,
            ).columns;
            delete columns[id];
            q.applyFilter(columns, this.grid.quickSearch ?? '', 'user');
            this.closeMenu();
          }}
        >
          ${this.grid.intl.getBuiltInText('ui.reset', 'Reset')}
        </button>
        <button type="button" data-mclose @click=${() => this.closeMenu()}>
          ${this.grid.intl.getBuiltInText('ui.close', 'Close')}
        </button>
      </div>
    `;
  }
}
