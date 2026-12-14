import { html, nothing, type TemplateResult } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import type { TreeLeaf } from './tree-columns.js';
import { nodeState, treeStr } from './tree-model.js';
import type {
  TreeColumnFilter,
  TreeFilterCondition,
  TreeQuery,
} from './tree-query.js';

type Pin = { cls: string; style: Record<string, string> };

const OP_LABEL: Record<string, string> = {
  contains: 'Contains',
  notContains: 'Does not contain',
  equals: 'Equals',
  notEqual: 'Does not equal',
  startsWith: 'Starts with',
  endsWith: 'Ends with',
  blank: 'Blank',
  notBlank: 'Not blank',
  gt: 'Greater than',
  gte: 'Greater or equal',
  lt: 'Less than',
  lte: 'Less or equal',
  between: 'Between',
  before: 'Before',
  after: 'After',
  in: 'In list',
};

/** Headers, filter row, column menu, search box and status of the query. */
export class TreeQueryUi {
  private timer: ReturnType<typeof setTimeout> | undefined;
  private searchTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly grid: WarTreeGrid,
    private readonly q: TreeQuery,
  ) {}

  dispose(): void {
    clearTimeout(this.timer);
    clearTimeout(this.searchTimer);
  }

  private get debounce(): number {
    return this.grid.filterDebounceMs ?? 200;
  }

  // ------------------------------------------------------------- header

  private multiKey(event: MouseEvent | KeyboardEvent): boolean {
    return (
      event.shiftKey ||
      (this.grid.multiSortKey === 'ctrl' && (event.ctrlKey || event.metaKey))
    );
  }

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
        ? html`<span class="filter-ind" role="img" aria-label="Filtered"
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
            aria-label=${`Column menu: ${label}`}
            @click=${() => this.toggleMenu(id)}
          >
            ⋮
          </button>`
        : nothing
    }`;
  }

  // ------------------------------------------------------- filter model

  columnFilter(id: string): TreeColumnFilter | undefined {
    const c = this.q.normalizeFilter(this.grid.filterModel, false).columns[id];
    return c;
  }

  private show(id: string, value: unknown): string {
    if (value === undefined || value === null) return '';
    const def = this.q.columnDef(id);
    const type = this.q.filterTypeOf(def);
    if (type === 'date' && typeof value === 'number')
      return new Date(value).toISOString().slice(0, 10);
    if (type === 'number' && typeof value === 'number')
      return new Intl.NumberFormat(this.grid.colsUi.cols.locale, {
        useGrouping: false,
        maximumFractionDigits: 20,
      }).format(value);
    return treeStr(value);
  }

  /** The conditions a draft makes, or undefined when an input is invalid. */
  private build(
    id: string,
    d: {
      operator?: string;
      value?: string;
      valueTo?: string;
      join?: 'AND' | 'OR';
      operator2?: string;
      value2?: string;
    },
  ): { filter: TreeColumnFilter | null; invalid: boolean } {
    const def = this.q.columnDef(id);
    const make = (op: string, a?: string, b?: string) => {
      if (op === 'blank' || op === 'notBlank')
        return {
          cond: { operator: op } as TreeFilterCondition,
          invalid: false,
        };
      if (op === 'in') {
        const list = (a ?? '')
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean);
        return list.length
          ? { cond: { operator: op, value: list }, invalid: false }
          : { cond: null, invalid: false };
      }
      if (a === undefined || a === '') return { cond: null, invalid: false };
      const v = this.q.parseInput(def, a);
      if (v === null) return { cond: null, invalid: true };
      if (op === 'between') {
        if (b === undefined || b === '') return { cond: null, invalid: false };
        const w = this.q.parseInput(def, b);
        if (w === null) return { cond: null, invalid: true };
        return { cond: { operator: op, value: v, valueTo: w }, invalid: false };
      }
      return { cond: { operator: op, value: v }, invalid: false };
    };
    const first = make(
      d.operator ?? this.q.defaultOperator(def),
      d.value,
      d.valueTo,
    );
    const second = d.operator2
      ? make(d.operator2, d.value2)
      : { cond: null, invalid: false };
    if (first.invalid || second.invalid) return { filter: null, invalid: true };
    const conditions = [first.cond, second.cond].filter(
      (c): c is TreeFilterCondition => !!c,
    );
    if (!conditions.length) return { filter: null, invalid: false };
    return {
      filter: {
        conditions,
        ...(conditions.length > 1 ? { join: d.join ?? 'AND' } : {}),
      },
      invalid: false,
    };
  }

  // ---------------------------------------------------------- filter row

  private commitRow(): void {
    const q = this.q;
    const columns = q.normalizeFilter(this.grid.filterModel, false).columns;
    for (const [id, d] of q.drafts) {
      const cur = columns[id];
      const merged = {
        operator: d.operator ?? cur?.conditions[0]?.operator,
        value: d.value ?? this.show(id, cur?.conditions[0]?.value),
        valueTo: d.valueTo ?? this.show(id, cur?.conditions[0]?.valueTo),
        join: cur?.join,
        operator2: cur?.conditions[1]?.operator,
        value2: this.show(id, cur?.conditions[1]?.value),
      };
      const built = this.build(id, merged);
      if (built.invalid) {
        d.invalid = true;
        continue;
      }
      d.invalid = false;
      if (built.filter) columns[id] = built.filter;
      else delete columns[id];
    }
    for (const [id, d] of [...q.drafts]) if (!d.invalid) q.drafts.delete(id);
    q.applyFilter(columns, this.grid.quickSearch ?? '', 'user');
    this.grid.requestUpdate();
  }

  private schedule(now = false): void {
    clearTimeout(this.timer);
    if (now) this.commitRow();
    else this.timer = setTimeout(() => this.commitRow(), this.debounce);
    this.grid.requestUpdate();
  }

  private onRowInput = (event: Event): void => {
    const el = event.target as HTMLInputElement | HTMLSelectElement;
    const id = el.dataset['fcol'];
    if (!id) return;
    const d = this.q.drafts.get(id) ?? {};
    this.q.drafts.set(id, d);
    if ('fop' in el.dataset) {
      d.operator = el.value;
      if (el.value === 'blank' || el.value === 'notBlank') d.value = '';
      this.schedule(true);
      return;
    }
    if ('finput2' in el.dataset) d.valueTo = el.value;
    else d.value = el.value;
    const type = this.q.filterTypeOf(this.q.columnDef(id));
    this.schedule(el.tagName === 'SELECT' || type === 'boolean');
  };

  private clearColumn(id: string): void {
    const q = this.q;
    const columns = q.normalizeFilter(this.grid.filterModel, false).columns;
    delete columns[id];
    q.drafts.delete(id);
    clearTimeout(this.timer);
    q.applyFilter(columns, this.grid.quickSearch ?? '', 'user');
    this.grid.requestUpdate();
  }

  renderFilterRow(
    leaves: readonly TreeLeaf[],
    pin: (index: number) => Pin,
    rowIndex: number,
  ): TemplateResult {
    const q = this.q;
    return html`<div
      class="hrow frow"
      role="row"
      part="filter-row"
      aria-rowindex=${rowIndex}
      @input=${this.onRowInput}
      @change=${this.onRowInput}
    >
      ${leaves.map((leaf, i) => {
        const def = q.columnDef(leaf.id);
        const p = pin(i);
        const style = cssomStyle({ 'grid-column': String(i + 1), ...p.style });
        if (!q.isFilterable(def))
          return html`<div
            class="hcell fcell ${p.cls}"
            role="gridcell"
            style=${style}
          ></div>`;
        const custom =
          typeof def.filter === 'string'
            ? q.custom.get(def.filter)
            : def.filter;
        if (custom?.ui)
          return html`<div
            class="hcell fcell ${p.cls}"
            role="gridcell"
            style=${style}
          >
            ${custom.ui({
              model: this.columnFilterRaw(leaf.id),
              setModel: (m: unknown) => this.setCustom(leaf.id, m),
            })}
          </div>`;
        return html`<div
          class="hcell fcell ${p.cls}"
          role="gridcell"
          data-fcell=${leaf.id}
          style=${style}
        >
          ${this.renderInputs(leaf.id, def.header ?? leaf.id, q.drafts.get(leaf.id), true)}
        </div>`;
      })}
    </div>`;
  }

  private columnFilterRaw(id: string): unknown {
    return (
      this.grid.filterModel as
        { columns?: Record<string, { custom?: unknown }> } | undefined
    )?.columns?.[id]?.custom;
  }

  setCustom(id: string, model: unknown): void {
    const q = this.q;
    const columns = q.normalizeFilter(this.grid.filterModel, false).columns;
    if (model === undefined || model === null) delete columns[id];
    else columns[id] = { conditions: [], custom: model };
    const def = q.columnDef(id);
    (typeof def.filter === 'string'
      ? q.custom.get(def.filter)
      : def.filter
    )?.setModel?.(model);
    q.applyFilter(columns, this.grid.quickSearch ?? '', 'user');
  }

  /** Operator picker, value inputs and clear button of one column. */
  private renderInputs(
    id: string,
    label: string,
    draft:
      | {
          operator?: string;
          value?: string;
          valueTo?: string;
          invalid?: boolean;
        }
      | undefined,
    clear: boolean,
  ): TemplateResult {
    const q = this.q;
    const def = q.columnDef(id);
    const cur = this.columnFilter(id)?.conditions[0];
    const ops = q.operatorsOf(def);
    const op = draft?.operator ?? cur?.operator ?? q.defaultOperator(def);
    const type = q.filterTypeOf(def);
    const value = draft?.value ?? this.show(id, cur?.value);
    const valueTo = draft?.valueTo ?? this.show(id, cur?.valueTo);
    const invalid = draft?.invalid === true;
    const bare = op === 'blank' || op === 'notBlank';
    const field = (
      name: string,
      v: string,
      extra: Record<string, boolean> = {},
    ) =>
      type === 'boolean'
        ? html`<select
            data-fcol=${id}
            data-finput
            aria-label=${`Filter ${label}`}
            .value=${v}
          >
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>`
        : type === 'enum' && def.filterValues
          ? html`<select
              data-fcol=${id}
              data-finput
              aria-label=${`Filter ${label}`}
              .value=${v}
            >
              <option value="">All</option>
              ${def.filterValues.map((o) => html`<option value=${o} ?selected=${o === v}>${o}</option>`)}
            </select>`
          : html`<input
              data-fcol=${id}
              data-finput=${name === 'a' ? '' : nothing}
              data-finput2=${name === 'b' ? '' : nothing}
              type="text"
              inputmode=${type === 'number' ? 'decimal' : 'text'}
              aria-label=${name === 'b' ? `Filter ${label} upper bound` : `Filter ${label}`}
              aria-invalid=${extra['invalid'] ? 'true' : nothing}
              .value=${v}
            />`;
    return html`${
      ops.length > 1
        ? html`<select
            data-fcol=${id}
            data-fop
            aria-label=${`Operator for ${label}`}
            .value=${op}
          >
            ${ops.map((o) => html`<option value=${o} ?selected=${o === op}>${OP_LABEL[o] ?? o}</option>`)}
          </select>`
        : nothing
    }${bare ? nothing : field('a', value, { invalid })}${
      op === 'between' && !bare ? field('b', valueTo, { invalid }) : nothing
    }${
      clear
        ? html`<button
            type="button"
            class="fclear"
            data-fclear=${id}
            aria-label=${`Clear filter ${label}`}
            @click=${() => this.clearColumn(id)}
          >
            ×
          </button>`
        : nothing
    }`;
  }

  // ---------------------------------------------------------- column menu

  toggleMenu(id: string): void {
    const q = this.q;
    if (q.menuOpen === id) return this.closeMenu();
    q.menuOpen = id;
    q.menuTab = 'filter';
    q.menuSetSearch = '';
    const cur = this.columnFilter(id);
    q.menuDraft = {
      operator: cur?.conditions[0]?.operator,
      value: this.show(id, cur?.conditions[0]?.value),
      valueTo: this.show(id, cur?.conditions[0]?.valueTo),
      join: cur?.join,
      operator2: cur?.conditions[1]?.operator,
      value2: this.show(id, cur?.conditions[1]?.value),
    };
    const set =
      cur?.conditions[0]?.operator === 'in'
        ? cur.conditions[0].value
        : undefined;
    q.menuSet = Array.isArray(set) ? new Set(set.map(String)) : undefined;
    this.grid.requestUpdate();
  }

  closeMenu(): void {
    this.q.menuOpen = undefined;
    this.q.menuDraft = {};
    this.q.menuSet = undefined;
    this.grid.requestUpdate();
  }

  private applyMenu(): void {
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

  private menuChanged(): void {
    if (this.grid.filterApplyMode === 'apply') {
      this.grid.requestUpdate();
      return;
    }
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.applyMenu(), this.debounce);
  }

  private distinct(id: string): string[] {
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
    const tabs = def.menuTabs ?? ['filter', 'set'];
    const d = q.menuDraft;
    const ops = q.operatorsOf(def);
    const op = d.operator ?? q.defaultOperator(def);
    const apply = this.grid.filterApplyMode === 'apply';
    const upd = (key: keyof typeof d) => (e: Event) => {
      (d as Record<string, unknown>)[key] = (
        e.target as HTMLInputElement
      ).value;
      this.menuChanged();
    };
    const values = this.distinct(id).filter((v) =>
      v.toLowerCase().includes(q.menuSetSearch.toLowerCase()),
    );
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
              ${t === 'filter' ? 'Filter' : 'Values'}
            </button>`,
        )}
      </div>
      ${
        q.menuTab === 'filter'
          ? html`<div class="mbody">
              <select
                data-mop
                aria-label="Operator"
                .value=${op}
                @change=${upd('operator')}
              >
                ${ops.map((o) => html`<option value=${o} ?selected=${o === op}>${OP_LABEL[o] ?? o}</option>`)}
              </select>
              ${
                op === 'blank' || op === 'notBlank'
                  ? nothing
                  : html`<input
                      data-mvalue
                      aria-label="Value"
                      .value=${d.value ?? ''}
                      @input=${upd('value')}
                    />`
              }
              ${
                op === 'between'
                  ? html`<input
                      data-mvalue2
                      aria-label="Upper bound"
                      .value=${d.valueTo ?? ''}
                      @input=${upd('valueTo')}
                    />`
                  : nothing
              }
              <select
                data-mjoin
                aria-label="Join"
                .value=${d.join ?? 'AND'}
                @change=${upd('join')}
              >
                <option value="AND">AND</option>
                <option value="OR">OR</option>
              </select>
              <select
                data-mop2
                aria-label="Second operator"
                .value=${d.operator2 ?? ''}
                @change=${upd('operator2')}
              >
                <option value="">No second condition</option>
                ${ops.map((o) => html`<option value=${o} ?selected=${o === d.operator2}>${OP_LABEL[o] ?? o}</option>`)}
              </select>
              ${
                d.operator2 &&
                d.operator2 !== 'blank' &&
                d.operator2 !== 'notBlank'
                  ? html`<input
                      data-mvalue-b
                      aria-label="Second value"
                      .value=${d.value2 ?? ''}
                      @input=${upd('value2')}
                    />`
                  : nothing
              }
            </div>`
          : html`<div class="mbody">
              <input
                data-mset-search
                type="search"
                aria-label="Search values"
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
            </div>`
      }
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
                Apply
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
          Reset
        </button>
        <button type="button" data-mclose @click=${() => this.closeMenu()}>
          Close
        </button>
      </div>
    </div>`;
  }

  // -------------------------------------------------------- search box

  renderSearch(): TemplateResult | typeof nothing {
    const g = this.grid;
    if (!g.searchBox) return nothing;
    const m = this.q.activeMatch;
    return html`<div class="qs" role="search" part="search">
      <input
        data-qs
        type="search"
        aria-label="Search"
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
        aria-label="Previous match"
        @click=${() => this.q.searchPrevious()}
      >
        ‹
      </button>
      <button
        type="button"
        data-qs-next
        aria-label="Next match"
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
            : html`<span>No rows match the filters.</span>
                <button type="button" data-clear @click=${clear}>
                  Clear filters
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
