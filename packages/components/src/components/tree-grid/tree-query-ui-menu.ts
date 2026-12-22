import type { TreeLeaf } from './tree-columns.js';
import type { TreeColumnFilter } from './tree-query.js';
import { treeStr } from './tree-model.js';
import { OP_LABEL } from './tree-query-ui-labels.js';
import { type TemplateResult, nothing, html } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import { TreeQueryUiMenuState } from './tree-query-ui-menu-state.js';

/** Column menu rendering: panel, tabs, set values and footer. */
export class TreeQueryUiMenu extends TreeQueryUiMenuState {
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

  protected applyMenu(): void {
    const q = this.q;
    const id = q.menuOpen;
    if (!id) return;
    const columns = q.normalizeFilter(this.grid.filterModel, false).columns;
    let built: { filter: TreeColumnFilter | null; invalid: boolean };
    if (q.menuTab === 'set')
      built = {
        filter: q.menuSet?.size
          ? { conditions: [{ operator: 'in', value: [...q.menuSet] }] }
          : null,
        invalid: false,
      };
    else built = this.build(id, q.menuDraft);
    if (built.invalid) {
      this.grid.requestUpdate();
      return;
    }
    if (built.filter) columns[id] = built.filter;
    else delete columns[id];
    q.applyFilter(columns, this.grid.quickSearch ?? '', 'user');
    this.grid.requestUpdate();
  }

  protected menuChanged(): void {
    if (this.grid.filterApplyMode === 'apply') {
      this.grid.requestUpdate();
      return;
    }
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.applyMenu(), this.debounce);
  }

  protected distinct(id: string): string[] {
    const def = this.q.columnDef(id);
    const seen = new Set<string>();
    this.grid.model.forEachNode((n) => {
      const v = this.grid.colsUi.cols.valueOf({ ...def, id }, n.row);
      if (v !== null && v !== undefined && v !== '') seen.add(treeStr(v));
    });
    return [...seen].sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true }),
    );
  }

  /** Renders the operator and value inputs of the filter tab. */
  protected renderMenuFilter(id: string): TemplateResult {
    const q = this.q;
    const def = q.columnDef(id);
    const d = q.menuDraft;
    const ops = q.operatorsOf(def);
    const op = d.operator ?? q.defaultOperator(def);
    return html`<div class="mbody">
      <select
        data-mop
        aria-label=${this.grid.intl.getBuiltInText('ui.operator', 'Operator')}
        .value=${op}
        @change=${this.updateMenuDraft('operator')}
      >
        ${ops.map((o) => html`<option value=${o} ?selected=${o === op}>${OP_LABEL[o] ?? o}</option>`)}
      </select>
      ${
        op === 'blank' || op === 'notBlank'
          ? nothing
          : html`<input
              data-mvalue
              aria-label=${this.grid.intl.getBuiltInText('ui.value', 'Value')}
              .value=${d.value ?? ''}
              @input=${this.updateMenuDraft('value')}
            />`
      }
      ${
        op === 'between'
          ? html`<input
              data-mvalue2
              aria-label=${this.grid.intl.getBuiltInText('ui.upperBound', 'Upper bound')}
              .value=${d.valueTo ?? ''}
              @input=${this.updateMenuDraft('valueTo')}
            />`
          : nothing
      }
      ${this.renderMenuSecond(id)}
    </div>`;
  }

  /** Returns the input handler that stores one field of the menu draft. */
  protected updateMenuDraft(key: string) {
    const d = this.q.menuDraft;
    return (e: Event) => {
      (d as Record<string, unknown>)[key] = (
        e.target as HTMLInputElement
      ).value;
      this.menuChanged();
    };
  }

  /** Renders the join, second operator and second value inputs. */
  protected renderMenuSecond(id: string): TemplateResult {
    const q = this.q;
    const d = q.menuDraft;
    const ops = q.operatorsOf(q.columnDef(id));
    return html`
      <select
        data-mjoin
        aria-label=${this.grid.intl.getBuiltInText('ui.join', 'Join')}
        .value=${d.join ?? 'AND'}
        @change=${this.updateMenuDraft('join')}
      >
        <option value="AND">${this.grid.intl.getBuiltInText('ui.and', 'AND')}</option>
        <option value="OR">${this.grid.intl.getBuiltInText('ui.or', 'OR')}</option>
      </select>
      <select
        data-mop2
        aria-label=${this.grid.intl.getBuiltInText('ui.secondOperator', 'Second operator')}
        .value=${d.operator2 ?? ''}
        @change=${this.updateMenuDraft('operator2')}
      >
        <option value="">${this.grid.intl.getBuiltInText('ui.noSecond', 'No second condition')}</option>
        ${ops.map((o) => html`<option value=${o} ?selected=${o === d.operator2}>${OP_LABEL[o] ?? o}</option>`)}
      </select>
      ${
        d.operator2 && d.operator2 !== 'blank' && d.operator2 !== 'notBlank'
          ? html`<input
              data-mvalue-b
              aria-label=${this.grid.intl.getBuiltInText('ui.secondValue', 'Second value')}
              .value=${d.value2 ?? ''}
              @input=${this.updateMenuDraft('value2')}
            />`
          : nothing
      }
    `;
  }
}
