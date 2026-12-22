import type { TreeColumnFilter } from './tree-query.js';
import { treeStr } from './tree-model.js';
import { type TemplateResult, html, nothing } from 'lit';
import { OP_LABEL } from './tree-query-ui-labels.js';
import { TreeQueryUiBase } from './tree-query-ui-base.js';

/** Column menu state and its filter tab. */
export abstract class TreeQueryUiMenuState extends TreeQueryUiBase {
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
