import { TreeQueryUiHeader } from './tree-query-ui-header.js';

/** Inline filter row state: schedule, commit and input handling. */
export abstract class TreeQueryUiRow extends TreeQueryUiHeader {
  // ---------------------------------------------------------- filter row

  protected commitRow(): void {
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


  protected schedule(now = false): void {
    clearTimeout(this.timer);
    if (now) this.commitRow();
    else this.timer = setTimeout(() => this.commitRow(), this.debounce);
    this.grid.requestUpdate();
  }


  protected onRowInput = (event: Event): void => {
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


  protected clearColumn(id: string): void {
    const q = this.q;
    const columns = q.normalizeFilter(this.grid.filterModel, false).columns;
    delete columns[id];
    q.drafts.delete(id);
    clearTimeout(this.timer);
    q.applyFilter(columns, this.grid.quickSearch ?? '', 'user');
    this.grid.requestUpdate();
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
}
