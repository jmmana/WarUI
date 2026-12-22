import type { TreeLeaf, TreeColumnDef } from './tree-columns.js';
import { type Pin, OP_LABEL } from './tree-query-ui-labels.js';
import { type TemplateResult, html, nothing } from 'lit';
import { cssomStyle } from '../../base/cssom-style.js';
import type {
  TreeQuery,
  TreeQueryColumn,
  TreeFilterCondition,
} from './tree-query.js';
import { TreeQueryUiRow } from './tree-query-ui-row.js';

/** Inline filter row rendering: operators, values and clear button. */
export abstract class TreeQueryUiInputs extends TreeQueryUiRow {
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

  /** Operator picker, value inputs and clear button of one column. */
  protected renderInputs(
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
    const { ops, op, bare, value, invalid, valueTo } = this.resolveFilterInputs(
      q,
      def,
      draft,
      cur,
      id,
    );
    const field = (
      name: string,
      v: string,
      extra: Record<string, boolean> = {},
    ) => this.renderFilterField(def, id, label, name, v, extra);
    return html`${
      ops.length > 1
        ? html`<select
            data-fcol=${id}
            data-fop
            aria-label=${this.grid.intl.getBuiltInText('ui.operatorFor', 'Operator for {label}', { label })}
            .value=${op}
          >
            ${ops.map((o) => html`<option value=${o} ?selected=${o === op}>${OP_LABEL[o] ?? o}</option>`)}
          </select>`
        : nothing
    }${bare ? nothing : field('a', value, { invalid })}${
      op === 'between' && !bare ? field('b', valueTo, { invalid }) : nothing
    }${clear ? this.renderClearButton(id, label) : nothing}`;
  }

  /** Creates the renderer of the value inputs of a column filter. */
  protected resolveFilterInputs(
    q: TreeQuery,
    def: TreeColumnDef & TreeQueryColumn,
    draft:
      | {
          operator?: string;
          value?: string;
          valueTo?: string;
          invalid?: boolean;
        }
      | undefined,
    cur: TreeFilterCondition | undefined,
    id: string,
  ) {
    const ops = q.operatorsOf(def);
    const op = draft?.operator ?? cur?.operator ?? q.defaultOperator(def);
    const value = draft?.value ?? this.show(id, cur?.value);
    const valueTo = draft?.valueTo ?? this.show(id, cur?.valueTo);
    const invalid = draft?.invalid === true;
    const bare = op === 'blank' || op === 'notBlank';
    return { ops, op, bare, value, invalid, valueTo };
  }

  /** Renders the button that clears the filter of a column. */
  protected renderClearButton(id: string, label: string): TemplateResult {
    return html`<button
      type="button"
      class="fclear"
      data-fclear=${id}
      aria-label=${this.grid.intl.getBuiltInText('ui.clearFilter', 'Clear filter {label}', { label })}
      @click=${() => this.clearColumn(id)}
    >
      ×
    </button>`;
  }

  /** Renders one value input of a column filter. */
  protected renderFilterField(
    def: TreeColumnDef & TreeQueryColumn,
    id: string,
    label: string,
    name: string,
    v: string,
    extra: Record<string, boolean> = {},
  ): TemplateResult {
    const type = this.q.filterTypeOf(def);
    return type === 'boolean'
      ? html`<select
          data-fcol=${id}
          data-finput
          aria-label=${this.grid.intl.getBuiltInText('ui.filter', 'Filter {label}', { label })}
          .value=${v}
        >
          <option value="true">${this.grid.intl.getBuiltInText('yes', 'Yes')}</option>
          <option value="false">${this.grid.intl.getBuiltInText('no', 'No')}</option>
        </select>`
      : type === 'enum' && def.filterValues
        ? html`<select
            data-fcol=${id}
            data-finput
            aria-label=${this.grid.intl.getBuiltInText('ui.filter', 'Filter {label}', { label })}
            .value=${v}
          >
            <option value="">${this.grid.intl.getBuiltInText('ui.all', 'All')}</option>
            ${def.filterValues.map((o) => html`<option value=${o} ?selected=${o === v}>${o}</option>`)}
          </select>`
        : html`<input
            data-fcol=${id}
            data-finput=${name === 'a' ? '' : nothing}
            data-finput2=${name === 'b' ? '' : nothing}
            type="text"
            inputmode=${type === 'number' ? 'decimal' : 'text'}
            aria-label=${name === 'b'
              ? this.grid.intl.getBuiltInText('ui.filterUpper', 'Filter {label} upper bound', { label })
              : this.grid.intl.getBuiltInText('ui.filter', 'Filter {label}', { label })}
            aria-invalid=${extra['invalid'] ? 'true' : nothing}
            .value=${v}
          />`;
  }
}
