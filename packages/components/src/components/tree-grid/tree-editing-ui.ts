import { treeParseLocaleDate, treeParseNumber } from './tree-intl.js';
import { html, nothing, type TemplateResult } from 'lit';
import type { WarTreeGrid } from './war-tree-grid.js';
import { nodeState, treeStr, type TreeNode } from './tree-model.js';
import type { TreeColumnDef } from './tree-columns.js';
import {
  ck,
  type TreeEditing,
  type TreeEditorContext,
  type TreeEditorType,
  type TreeValidationIssue,
} from './tree-editing.js';

interface Params {
  min?: number;
  max?: number;
  step?: number;
  options?: readonly unknown[] | ((node: TreeNode) => readonly unknown[]);
  valueType?: 'iso' | 'date';
  outOfRange?: 'clamp' | 'reject';
  locale?: string;
  toggleOnClick?: boolean;
}
type Parse = { value: unknown } | { error: string };

const INPUT = 'input,select,textarea,[data-editor]';

/** Editors, keyboard and pointer handling for the tree grid. */
export class TreeEditingUi {
  focusEditor: string | undefined;
  returnFocus: { id: string; col: string } | undefined;
  private debounce = new Map<string, ReturnType<typeof setTimeout>>();

  constructor(
    private readonly grid: WarTreeGrid,
    private readonly ed: TreeEditing,
  ) {
    ed.ui = this;
  }

  private get g() {
    return this.ed.g;
  }
  private params(def: TreeColumnDef): Params {
    return (def as { editorParams?: Params }).editorParams ?? {};
  }
  private base(id: string, col?: string) {
    return {
      id,
      path: this.ed.pathOf(id),
      ...(col !== undefined ? { field: this.ed.fieldOf(col) } : {}),
      mode: this.ed.mode,
    };
  }
  private label(id: string): string {
    const node = this.ed.node(id);
    if (!node) return id;
    const t = this.grid.treeField;
    const leaf = this.ed.leaf(t);
    return leaf
      ? treeStr(this.ed.valueAt(id, t) ?? id)
      : treeStr(this.ed.valueAt(id, t));
  }
  private header(col: string): string {
    const l = this.ed.leaf(col);
    return l?.def.header ?? col;
  }

  // ----------------------------------------------------------- state

  isEditing(id: string, col: string): boolean {
    const ed = this.ed;
    if (ed.cell && ed.cell.id === id && ed.cell.col === col) return true;
    const row = ed.rows.get(id);
    return !!row && row.has(col);
  }
  get anyEditing(): boolean {
    return !!this.ed.cell || this.ed.rows.size > 0;
  }
  draft(id: string, col: string): unknown {
    const k = ck(id, col);
    return this.ed.drafts.has(k)
      ? this.ed.drafts.get(k)
      : this.ed.valueAt(id, col);
  }

  // ------------------------------------------------------- start / stop

  startCell(id: string, col: string, initial?: string): boolean {
    const ed = this.ed;
    if (ed.mode === 'none') return false;
    if (ed.mode === 'row') return this.startRow(id);
    const leaf = ed.leaf(col);
    const node = ed.node(id);
    if (!leaf || !node) return false;
    if (!ed.editable(id, col)) {
      if ((leaf.def as { editable?: boolean }).editable === true)
        ed.fire('permission-denied', {
          action: 'edit',
          id,
          field: ed.fieldOf(col),
          reason: 'isCellEditable',
        });
      return false;
    }
    if (ed.cell && ed.cell.id === id && ed.cell.col === col) return true;
    if (ed.cell) {
      const done = this.commitCell();
      if (done === false) return false;
    }
    const old = ed.valueAt(id, col);
    const detail = { ...this.base(id, col), oldValue: old, newValue: old };
    if (!ed.fire('before-edit-start', detail, true)) return false;
    if (this.grid.apiState.guard('editStart', detail, id) !== true)
      return false;
    this.returnFocus = undefined;
    ed.cell = { id, col };
    ed.drafts.set(ck(id, col), initial !== undefined ? initial : old);
    this.focusEditor = ck(id, col);
    ed.fire('cell-edit-start', detail);
    ed.fire('edit-start', detail);
    ed.bump();
    return true;
  }
  stopCell(): boolean | Promise<boolean> {
    return this.commitCell();
  }

  startRow(id: string): boolean {
    const ed = this.ed;
    const node = ed.node(id);
    if (!node || ed.mode === 'none') return false;
    if (ed.rows.has(id)) return true;
    const cols = this.grid.colsUi.cols
      .leaves()
      .map((l) => l.id)
      .filter((c) => ed.editable(id, c));
    if (cols.length === 0) return false;
    if (this.g.allowMultipleRowEdits !== true)
      for (const other of [...ed.rows.keys()]) void this.commitRow(other);
    const detail = { ...this.base(id) };
    if (!ed.fire('before-edit-start', detail, true)) return false;
    const map = new Map<string, unknown>();
    for (const c of cols) {
      const v = ed.valueAt(id, c);
      map.set(c, v);
      ed.drafts.set(ck(id, c), v);
    }
    this.returnFocus = undefined;
    ed.rows.set(id, map);
    this.focusEditor = ck(id, cols[0]!);
    ed.fire('row-edit-start', {
      ...detail,
      fields: cols.map((c) => ed.fieldOf(c)),
    });
    ed.fire('edit-start', detail);
    ed.bump();
    return true;
  }

  private close(id: string): void {
    const ed = this.ed;
    const cols: string[] = [];
    if (ed.cell?.id === id) {
      cols.push(ed.cell.col);
      ed.cell = undefined;
    }
    const row = ed.rows.get(id);
    if (row) {
      cols.push(...row.keys());
      ed.rows.delete(id);
    }
    for (const c of cols) {
      ed.drafts.delete(ck(id, c));
      ed.issues.delete(ck(id, c));
    }
    ed.bump();
  }

  cancelCell(): boolean {
    const ed = this.ed;
    const cell = ed.cell;
    if (!cell) return false;
    const old = ed.valueAt(cell.id, cell.col);
    const detail = {
      ...this.base(cell.id, cell.col),
      oldValue: old,
      newValue: old,
    };
    this.close(cell.id);
    this.refocus(cell.id, cell.col);
    ed.fire('cell-edit-cancel', detail);
    ed.fire('edit-cancel', detail);
    return true;
  }
  cancelRow(id: string): boolean {
    const ed = this.ed;
    const row = ed.rows.get(id);
    if (!row) return false;
    const values: Record<string, unknown> = {};
    for (const [c, v] of row) values[ed.fieldOf(c)] = v;
    const first = [...row.keys()][0]!;
    this.close(id);
    this.refocus(id, first);
    const detail = { ...this.base(id), values };
    ed.fire('row-edit-cancel', detail);
    ed.fire('edit-cancel', detail);
    return true;
  }

  private refocus(id: string, col: string): void {
    this.returnFocus = { id, col };
  }

  afterUpdate(): void {
    const root = this.grid.shadowRoot;
    if (!root) return;
    const ed = this.ed;
    // Edits whose row left the grid (removed or inside a collapsed branch).
    const visible = new Set(this.grid.getRows().map((r) => r.key));
    if (ed.cell && !visible.has(ed.cell.id)) this.cancelCell();
    for (const id of [...ed.rows.keys()])
      if (!visible.has(id)) this.cancelRow(id);
    if (this.focusEditor) {
      const el = this.editorEl(this.focusEditor);
      if (el) {
        this.focusEditor = undefined;
        el.focus();
        if (el instanceof HTMLInputElement && el.type === 'text') {
          const n = el.value.length;
          try {
            el.setSelectionRange(n, n);
          } catch {
            /* not selectable */
          }
        }
      }
    }
    if (this.returnFocus && !this.focusEditor) {
      const { id, col } = this.returnFocus;
      this.returnFocus = undefined;
      this.cellEl(id, col)?.focus();
    }
  }
  private editorEl(key: string): HTMLElement | undefined {
    const [id, col] = key.split('\u0000') as [string, string];
    return this.cellEl(id, col)?.querySelector<HTMLElement>(INPUT) ?? undefined;
  }
  cellEl(id: string, col: string): HTMLElement | undefined {
    const root = this.grid.shadowRoot;
    if (!root) return undefined;
    for (const row of root.querySelectorAll<HTMLElement>('.row[data-key]'))
      if (row.dataset['key'] === id)
        for (const c of row.querySelectorAll<HTMLElement>('.cell[data-field]'))
          if (c.dataset['field'] === col) return c;
    return undefined;
  }
  focusCell(id: string, col: string): boolean {
    const cell = this.cellEl(id, col);
    if (!cell) return false;
    cell.focus();
    return true;
  }

  // -------------------------------------------------------------- commit

  private editorKind(col: string): TreeEditorType {
    const l = this.ed.leaf(col);
    return (l && this.ed.editorOf(l.def)) ?? 'text';
  }

  parse(id: string, col: string, raw: unknown): Parse {
    const leaf = this.ed.leaf(col);
    const node = this.ed.node(id);
    if (!leaf || !node) return { error: 'Unknown cell' };
    const def = leaf.def;
    const p = (def as { valueParser?: (r: unknown, c: unknown) => unknown })
      .valueParser;
    if (p) {
      try {
        return { value: p(raw, { node, column: def, row: node.row }) };
      } catch (error) {
        return {
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }
    const kind = this.editorKind(col);
    const par = this.params(def);
    if (kind === 'number') return this.parseNumber(raw, par, def);
    if (kind === 'date') return this.parseDate(raw, par);
    if (kind === 'checkbox') return { value: raw === true || raw === 'true' };
    if (kind === 'select') {
      const opts = this.options(node, par);
      const hit = opts.find((o) => treeStr(o.value) === treeStr(raw));
      return { value: hit ? hit.value : raw };
    }
    return { value: raw === undefined || raw === null ? '' : raw };
  }
  parseNumber(raw: unknown, par: Params, def?: TreeColumnDef): Parse {
    if (typeof raw === 'number')
      return Number.isNaN(raw) ? { error: 'Enter a number' } : { value: raw };
    const text = treeStr(raw ?? '').trim();
    if (text === '') return { value: null };
    const loc = def?.numberFormat?.locale ?? this.grid.intl.locale;
    const localized =
      loc.split('-')[0] !== 'en' ||
      !!(def as { numberFormat?: unknown } | undefined)?.numberFormat;
    const n = localized
      ? treeParseNumber(text, loc)
      : Number(text.replace(/[,\s]/g, ''));
    if (n === undefined || n === null || !Number.isFinite(n))
      return { error: this.grid.getMessage('invalidNumber') };
    let v = n;
    const lo = par.min;
    const hi = par.max;
    if ((lo !== undefined && v < lo) || (hi !== undefined && v > hi)) {
      if (par.outOfRange === 'reject')
        return {
          error: `Value must be between ${lo ?? '-∞'} and ${hi ?? '∞'}`,
        };
      if (lo !== undefined && v < lo) v = lo;
      if (hi !== undefined && v > hi) v = hi;
    }
    return { value: v };
  }
  parseDate(raw: unknown, par: Params): Parse {
    if (raw instanceof Date)
      return Number.isNaN(raw.getTime())
        ? { error: this.grid.getMessage('invalidDate') }
        : {
            value:
              par.valueType === 'date' ? raw : raw.toISOString().slice(0, 10),
          };
    const text = treeStr(raw ?? '').trim();
    if (text === '') return { value: null };
    const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(text);
    const typed = iso
      ? undefined
      : treeParseLocaleDate(text, par.locale ?? this.grid.intl.locale);
    const d = typed
      ? new Date(`${typed}T00:00:00Z`)
      : iso
        ? new Date(`${iso[1]}-${iso[2]}-${iso[3]}T00:00:00Z`)
        : new Date(text);
    if (Number.isNaN(d.getTime()))
      return { error: this.grid.getMessage('invalidDate') };
    return {
      value: par.valueType === 'date' ? d : d.toISOString().slice(0, 10),
    };
  }
  options(node: TreeNode, par: Params): { value: unknown; label: string }[] {
    const raw =
      typeof par.options === 'function' ? par.options(node) : par.options;
    return (raw ?? []).map((o) =>
      o !== null && typeof o === 'object' && 'value' in o
        ? {
            value: o.value,
            label: treeStr((o as { label?: unknown }).label ?? o.value),
          }
        : { value: o, label: treeStr(o) },
    );
  }

  /** Commits the open cell editor. Resolves false when it stays open. */
  commitCell(): boolean | Promise<boolean> {
    const ed = this.ed;
    const cell = ed.cell;
    if (!cell) return true;
    const { id, col } = cell;
    const key = ck(id, col);
    const raw = ed.drafts.get(key);
    const parsed = this.parse(id, col, raw);
    if ('error' in parsed) return this.reject(id, col, parsed.error, raw);
    const old = ed.valueAt(id, col);
    const detail = {
      ...this.base(id, col),
      oldValue: old,
      newValue: parsed.value,
      setValue(v: unknown) {
        detail.newValue = v;
      },
    };
    if (!ed.fire('before-edit-commit', detail, true)) return false;
    if (this.grid.apiState.guard('editCommit', detail, id) !== true)
      return false;
    const value = detail.newValue;
    const result = ed.validateValue(id, col, value);
    const finish = (issue: TreeValidationIssue | undefined): boolean => {
      if (ed.blocking(issue)) {
        ed.bump();
        return false;
      }
      if (!ed.cell || ed.cell.id !== id || ed.cell.col !== col) return false;
      this.close(id);
      ed.writeCell(id, col, value);
      ed.revalidateAfterEdit(id);
      this.refocus(id, col);
      const out = { ...this.base(id, col), oldValue: old, newValue: value };
      ed.fire('cell-edit-commit', out);
      ed.fire('edit-commit', out);
      return true;
    };
    if (result instanceof Promise) {
      if (this.g.commitWhilePending === true) {
        const issue = ed.issues.get(key);
        void result;
        return finish(issue);
      }
      return result.then(finish);
    }
    return finish(result);
  }
  private reject(
    id: string,
    col: string,
    message: string,
    value: unknown,
  ): false {
    const ed = this.ed;
    const issue: TreeValidationIssue = {
      id,
      path: ed.pathOf(id),
      field: ed.fieldOf(col),
      message,
      severity: 'error',
      kind: 'invalid',
      scope: 'cell',
    };
    ed.issues.set(ck(id, col), issue);
    ed.fire('validation-fail', { ...issue, value });
    ed.bump();
    return false;
  }

  commitRow(id: string): boolean | Promise<boolean> {
    const ed = this.ed;
    const row = ed.rows.get(id);
    if (!row) return true;
    const changes: Record<string, { oldValue: unknown; newValue: unknown }> =
      {};
    const next = new Map<string, unknown>();
    const waits: Promise<TreeValidationIssue | undefined>[] = [];
    let blocked = false;
    for (const col of row.keys()) {
      const parsed = this.parse(id, col, ed.drafts.get(ck(id, col)));
      if ('error' in parsed) {
        this.reject(id, col, parsed.error, ed.drafts.get(ck(id, col)));
        blocked = true;
        continue;
      }
      const issue = ed.validateValue(id, col, parsed.value);
      if (issue instanceof Promise) waits.push(issue);
      else if (ed.blocking(issue)) blocked = true;
      next.set(col, parsed.value);
    }
    const finish = (): boolean => {
      if (blocked || !ed.rows.has(id)) {
        ed.bump();
        return false;
      }
      const detail = { ...this.base(id), changes };
      for (const [col, v] of next) {
        const old = ed.valueAt(id, col);
        if (!Object.is(old, v))
          changes[ed.fieldOf(col)] = { oldValue: old, newValue: v };
      }
      if (!ed.fire('before-edit-commit', detail, true)) return false;
      const first = [...row.keys()][0]!;
      this.close(id);
      ed.batch(() => {
        for (const [col, v] of next) ed.writeCell(id, col, v);
      });
      ed.revalidateAfterEdit(id);
      this.refocus(id, first);
      ed.fire('row-edit-commit', detail);
      ed.fire('edit-commit', detail);
      return true;
    };
    if (waits.length)
      return Promise.all(waits).then((issues) => {
        if (issues.some((i) => ed.blocking(i))) blocked = true;
        return finish();
      });
    return finish();
  }

  // ---------------------------------------------------------------- batch

  saveBatch(): boolean {
    const ed = this.ed;
    if (ed.mode !== 'batch' || ed.changes.size === 0) return false;
    const changes = ed.getPendingChanges();
    const items = [...ed.changes.values()];
    ed.beginTransaction();
    ed.changes.clear();
    const rows: unknown[] = [];
    for (const c of items) {
      const node = ed.node(c.id);
      if (!node) continue;
      const row = node.row as Record<string, unknown>;
      const prior = row[c.field];
      row[c.field] = c.newValue;
      rows.push(row);
      void prior;
    }
    this.grid.applyTransaction({ update: rows });
    ed.endTransaction();
    ed.fire('batch-save', { changes });
    ed.bump();
    return true;
  }
  discardBatch(): boolean {
    const ed = this.ed;
    if (ed.changes.size === 0) return false;
    const changes = ed.getPendingChanges();
    ed.changes.clear();
    ed.fire('batch-discard', { changes });
    ed.bump();
    return true;
  }

  // ------------------------------------------------------------ handlers

  private cellOf(
    event: Event,
  ): { id: string; col: string; cell: HTMLElement } | undefined {
    const t = event.target as HTMLElement | null;
    const cell = t?.closest?.<HTMLElement>('.cell[data-field]');
    const row = t?.closest?.<HTMLElement>('.row[data-key]');
    if (!cell || !row) return undefined;
    return { id: row.dataset['key']!, col: cell.dataset['field']!, cell };
  }
  private triggers(): readonly string[] {
    return this.g.editTriggers ?? ['dblclick', 'enter', 'f2'];
  }

  onDblClick(event: MouseEvent): boolean {
    if (this.ed.mode === 'none' || !this.triggers().includes('dblclick'))
      return false;
    const t = event.target as HTMLElement;
    if (t.closest(INPUT + ',[data-toggle]')) return false;
    const hit = this.cellOf(event);
    if (!hit) return false;
    if (this.ed.mode === 'row') return this.startRow(hit.id);
    return this.startCell(hit.id, hit.col);
  }
  onClick(event: MouseEvent): boolean {
    const t = event.target as HTMLElement;
    const hit = this.cellOf(event);
    const action = t.closest<HTMLElement>('[data-row-action]');
    if (action && hit) {
      if (action.dataset['rowAction'] === 'save') void this.commitRow(hit.id);
      else this.cancelRow(hit.id);
      return true;
    }
    const link = t.closest<HTMLElement>('[data-issue-link]');
    if (link) {
      void this.reveal(link.dataset['issueLink']!);
      return true;
    }
    const batch = t.closest<HTMLElement>('[data-batch]');
    if (batch) {
      if (batch.dataset['batch'] === 'save') this.saveBatch();
      else this.discardBatch();
      return true;
    }
    if (!hit || t.closest(INPUT + ',[data-toggle]')) return false;
    if (
      t.closest('[data-checkbox-editor]') &&
      this.ed.editable(hit.id, hit.col)
    ) {
      if (this.params(this.ed.leaf(hit.col)!.def).toggleOnClick !== false)
        this.toggleCheckbox(hit.id, hit.col);
      return true;
    }
    if (this.ed.mode !== 'none' && this.triggers().includes('click'))
      return this.ed.mode === 'row'
        ? this.startRow(hit.id)
        : this.startCell(hit.id, hit.col);
    return false;
  }
  async reveal(id: string): Promise<void> {
    await this.grid.revealRow(id, { focus: true });
  }
  toggleCheckbox(id: string, col: string): boolean {
    const ed = this.ed;
    if (!ed.editable(id, col)) return false;
    const old = ed.valueAt(id, col);
    const value = !old;
    const detail = {
      ...this.base(id, col),
      oldValue: old,
      newValue: value as unknown,
      setValue(v: unknown) {
        detail.newValue = v;
      },
    };
    if (!ed.fire('before-edit-start', { ...this.base(id, col) }, true))
      return false;
    if (!ed.fire('before-edit-commit', detail, true)) return false;
    const issue = ed.validateValue(id, col, detail.newValue);
    if (issue instanceof Promise || ed.blocking(issue)) return false;
    ed.writeCell(id, col, detail.newValue);
    ed.fire('cell-edit-commit', detail);
    ed.fire('edit-commit', detail);
    return true;
  }

  onFocusOut(event: FocusEvent): void {
    const ed = this.ed;
    const hit = this.cellOf(event);
    if (!hit || !this.anyEditing) return;
    const to = event.relatedTarget as HTMLElement | null;
    if (ed.cell && ed.cell.id === hit.id && ed.cell.col === hit.col) {
      if (to && hit.cell.contains(to)) return;
      if (this.g.commitOnBlur === false) return;
      void this.commitCell();
      return;
    }
    const row = ed.rows.get(hit.id);
    if (row) {
      const rowEl = hit.cell.closest('.row');
      if (to && rowEl?.contains(to)) return;
      if (this.g.commitOnRowBlur === false) {
        this.focusEditor = ck(hit.id, hit.col);
        ed.bump();
        return;
      }
      void this.commitRow(hit.id);
    }
  }

  onInput(id: string, col: string, event: Event): void {
    const el = event.target as HTMLInputElement;
    const raw = el.value;
    const ed = this.ed;
    const key = ck(id, col);
    const old = ed.drafts.get(key);
    ed.drafts.set(key, raw);
    ed.fire('value-change', {
      ...this.base(id, col),
      oldValue: old,
      newValue: raw,
    });
    if (this.g.validationMode === 'input') {
      const parsed = this.parse(id, col, raw);
      if ('error' in parsed) this.reject(id, col, parsed.error, raw);
      else {
        const wait = this.g.asyncValidationDebounce ?? 0;
        const run = (): void => {
          void ed.validateValue(id, col, parsed.value);
        };
        const sync = ed.validateSync(id, col, parsed.value);
        if (sync || wait === 0 || !ed.hasAsync(col)) run();
        else {
          clearTimeout(this.debounce.get(key));
          this.debounce.set(key, setTimeout(run, 0));
        }
      }
      ed.bump();
    }
  }

  // ------------------------------------------------------------ keyboard

  private nextEditable(
    id: string,
    col: string,
    dir: 1 | -1,
  ): { id: string; col: string } | undefined {
    const ed = this.ed;
    const rows = this.grid.getRows().filter((r) => r.kind === 'node');
    const cols = this.grid.colsUi.cols.leaves().map((l) => l.id);
    let r = rows.findIndex((x) => x.key === id);
    let c = cols.indexOf(col);
    if (r < 0 || c < 0) return undefined;
    const wrap = this.g.wrapTab !== false;
    for (;;) {
      c += dir;
      if (c >= cols.length || c < 0) {
        if (!wrap) return undefined;
        r += dir;
        c = dir === 1 ? 0 : cols.length - 1;
        if (r >= rows.length || r < 0) return undefined;
      }
      const target = { id: rows[r]!.key, col: cols[c]! };
      if (ed.editable(target.id, target.col)) return target;
      if (this.g.skipReadOnlyOnTab === false) return target;
    }
  }
  private announce(id: string, col: string): void {
    this.ed.announcement = `Row ${this.label(id)}, column ${this.header(col)}`;
    this.ed.bump();
  }
  /** Moves to the next editable cell after a commit. */
  private move(id: string, col: string, dir: 1 | -1): void {
    const to = this.nextEditable(id, col, dir);
    if (!to) {
      this.refocus(id, col);
      return;
    }
    this.announce(to.id, to.col);
    if (this.ed.editable(to.id, to.col)) this.startCell(to.id, to.col);
    else this.refocus(to.id, to.col);
  }
  private afterCommit(
    result: boolean | Promise<boolean>,
    then: () => void,
  ): void {
    if (result instanceof Promise) void result.then((ok) => ok && then());
    else if (result) then();
  }

  /** Handles an edit key. Returns true when the event was consumed. */
  onKeydown(event: KeyboardEvent): boolean {
    const ed = this.ed;
    if (event.isComposing || event.key === 'Process') return false;
    const t = event.target as HTMLElement;
    const hit = this.cellOf(event);
    if (!hit) return false;
    const inEditor = !!t.closest(INPUT) || !!t.closest('[data-custom-editor]');
    const mod = event.ctrlKey || event.metaKey;
    if (inEditor && this.isEditing(hit.id, hit.col))
      return this.editorKey(event, hit);
    if (t.closest(INPUT)) return false;
    if (ed.mode === 'none') {
      return this.historyKey(event, mod);
    }
    const onCell = t === hit.cell;
    const onRow = t === t.closest('.row');
    if (!onCell && !onRow) return false;
    const col = onCell ? hit.col : this.grid.treeField;
    if (event.key === 'Escape') return false;
    if (mod && event.key.toLowerCase() === 's' && ed.mode === 'batch') {
      event.preventDefault();
      this.saveBatch();
      return true;
    }
    if (this.historyKey(event, mod)) return true;
    if (
      event.key === ' ' &&
      onCell &&
      ed.editorOf(ed.leaf(col)?.def ?? {}) === 'checkbox'
    ) {
      if (ed.editable(hit.id, col)) {
        event.preventDefault();
        this.toggleCheckbox(hit.id, col);
        return true;
      }
      return false;
    }
    if (ed.mode === 'row') {
      if (event.key === 'Enter' || event.key === 'F2') {
        event.preventDefault();
        return this.startRow(hit.id);
      }
    }
    const tr = this.triggers();
    const open =
      (event.key === 'F2' && tr.includes('f2')) ||
      (event.key === 'Enter' && !event.shiftKey && tr.includes('enter'));
    if (open) {
      if (this.startCell(hit.id, col)) {
        event.preventDefault();
        return true;
      }
      return false;
    }
    if (
      this.g.startEditOnType &&
      !mod &&
      !event.altKey &&
      event.key.length === 1 &&
      event.key !== ' '
    ) {
      if (this.startCell(hit.id, col, event.key)) {
        event.preventDefault();
        return true;
      }
    }
    return false;
  }
  private historyKey(event: KeyboardEvent, mod: boolean): boolean {
    if (!mod) return false;
    const k = event.key.toLowerCase();
    if (k === 'z' && !event.shiftKey) {
      event.preventDefault();
      this.ed.undo();
      return true;
    }
    if (k === 'y' || (k === 'z' && event.shiftKey)) {
      event.preventDefault();
      this.ed.redo();
      return true;
    }
    return false;
  }
  private editorKey(
    event: KeyboardEvent,
    hit: { id: string; col: string },
  ): boolean {
    const ed = this.ed;
    const rowMode = ed.rows.has(hit.id);
    const t = event.target as HTMLElement;
    if (event.key === 'Escape') {
      event.preventDefault();
      if (rowMode) this.cancelRow(hit.id);
      else this.cancelCell();
      return true;
    }
    if (event.key === 'Enter') {
      if (t instanceof HTMLTextAreaElement) return false;
      event.preventDefault();
      if (rowMode) {
        if (event.ctrlKey || event.metaKey || ed.rows.size)
          this.afterCommit(this.commitRow(hit.id), () => undefined);
        return true;
      }
      const nav = this.g.enterNavigation ?? 'down';
      const res = this.commitCell();
      this.afterCommit(res, () => this.afterEnter(hit.id, hit.col, nav));
      return true;
    }
    if (event.key === 'Tab' && this.g.tabNavigation !== false) {
      if (rowMode) return false;
      event.preventDefault();
      const dir = event.shiftKey ? -1 : 1;
      const res = this.commitCell();
      this.afterCommit(res, () => this.move(hit.id, hit.col, dir));
      return true;
    }
    if (event.key === ' ' && t.closest('[data-checkbox-editor]')) return false;
    if (this.historyKey(event, false)) return true;
    return false;
  }
  private afterEnter(
    id: string,
    col: string,
    nav: 'down' | 'right' | 'stay',
  ): void {
    if (nav === 'stay') {
      this.refocus(id, col);
      return;
    }
    if (nav === 'right') {
      const cols = this.grid.colsUi.cols.leaves().map((l) => l.id);
      const next = cols[cols.indexOf(col) + 1];
      this.refocus(id, next ?? col);
      if (next) this.announce(id, next);
      return;
    }
    const rows = this.grid.getRows().filter((r) => r.kind === 'node');
    const at = rows.findIndex((r) => r.key === id);
    const next = rows[at + 1];
    if (next) {
      this.refocus(next.key, col);
      this.announce(next.key, col);
    } else this.refocus(id, col);
  }

  // ------------------------------------------------------------ rendering

  /** Attributes that describe the editing state of one cell. */
  cellState(id: string, col: string, def: TreeColumnDef) {
    const ed = this.ed;
    const active = ed.mode !== 'none';
    const issue = ed.issues.get(ck(id, col));
    const dirty = ed.isCellDirty(id, col) && this.g.dirtyIndicator !== 'none';
    return {
      readonly: active && !ed.editable(id, col) ? 'true' : undefined,
      invalid: issue && issue.severity === 'error' ? 'true' : undefined,
      editing: this.isEditing(id, col) ? '' : undefined,
      dirty: dirty ? 'true' : undefined,
      pending: ed.pending.has(ck(id, col)) ? 'true' : undefined,
      batch:
        dirty && ed.mode === 'batch' && this.g.highlightPending !== false
          ? ''
          : undefined,
      title:
        issue && this.g.errorDisplay === 'tooltip' ? issue.message : undefined,
      editable: active && !!def && ed.editable(id, col) ? '' : undefined,
    };
  }

  /** The content of a cell while it is edited, shown pending, or invalid. */
  cellExtras(id: string, col: string): TemplateResult | typeof nothing {
    const ed = this.ed;
    const key = ck(id, col);
    const issue = ed.issues.get(key);
    const parts: TemplateResult[] = [];
    if (ed.pending.has(key))
      parts.push(
        html`<span
          class="edit-pending"
          role="status"
          aria-label="Validating"
        ></span>`,
      );
    if (issue && this.g.errorDisplay !== 'none')
      parts.push(
        html`<span
          class="edit-error"
          data-severity=${issue.severity}
          data-kind=${issue.kind}
          role=${issue.severity === 'error' ? 'alert' : 'status'}
          >${issue.message}</span
        >`,
      );
    if (ed.isCellDirty(id, col) && this.g.dirtyIndicator !== 'none')
      parts.push(html`<span class="sr-only">modified</span>`);
    return parts.length ? html`${parts}` : nothing;
  }

  renderEditor(
    node: TreeNode,
    col: string,
    def: TreeColumnDef,
  ): TemplateResult {
    const id = node.id;
    const kind = this.editorKind(col);
    const par = this.params(def);
    const label = `${this.header(col)}: ${this.label(id)}`;
    const raw = this.draft(id, col);
    const onInput = (e: Event) => this.onInput(id, col, e);
    const invalid = this.ed.issues.get(ck(id, col))?.severity === 'error';
    switch (kind) {
      case 'number': {
        const num = typeof raw === 'number' ? raw : Number(raw);
        return html`<input
          class="editor"
          data-editor
          type="text"
          inputmode="decimal"
          role="spinbutton"
          aria-label=${label}
          aria-invalid=${invalid ? 'true' : nothing}
          aria-valuemin=${par.min ?? nothing}
          aria-valuemax=${par.max ?? nothing}
          aria-valuenow=${Number.isFinite(num) ? num : nothing}
          .value=${raw === null || raw === undefined ? '' : treeStr(raw)}
          @input=${onInput}
        />`;
      }
      case 'date': {
        const v =
          raw instanceof Date
            ? raw.toISOString().slice(0, 10)
            : raw === null || raw === undefined
              ? ''
              : treeStr(raw).slice(0, 10);
        return html`<input
          class="editor"
          data-editor
          type="date"
          aria-label=${label}
          aria-invalid=${invalid ? 'true' : nothing}
          .value=${v}
          @input=${onInput}
          @change=${onInput}
        />`;
      }
      case 'select': {
        const opts = this.options(node, par);
        const known = opts.some((o) => treeStr(o.value) === treeStr(raw));
        return html`<select
          class="editor"
          data-editor
          aria-label=${label}
          aria-invalid=${invalid ? 'true' : nothing}
          ?disabled=${opts.length === 0}
          @change=${onInput}
        >
          ${
            !known
              ? html`<option value="" selected>
                  ${opts.length ? '' : 'No options'}
                </option>`
              : nothing
          }
          ${opts.map(
            (o) =>
              html`<option
                value=${treeStr(o.value)}
                ?selected=${treeStr(o.value) === treeStr(raw)}
              >
                ${o.label}
              </option>`,
          )}
        </select>`;
      }
      case 'custom': {
        const slot = (
          def as { editorSlot?: (c: TreeEditorContext) => TemplateResult }
        ).editorSlot!;
        const ctx: TreeEditorContext = {
          value: raw,
          node,
          column: def,
          row: node.row,
          setValue: (v) => {
            this.ed.drafts.set(ck(id, col), v);
            this.ed.fire('value-change', {
              ...this.base(id, col),
              oldValue: raw,
              newValue: v,
            });
            this.ed.bump();
          },
          commit: () => {
            if (this.ed.rows.has(id)) void this.commitRow(id);
            else void this.commitCell();
          },
          cancel: () => {
            if (this.ed.rows.has(id)) this.cancelRow(id);
            else this.cancelCell();
          },
          focus: () => this.cellEl(id, col)?.focus(),
        };
        return html`<span class="custom-editor" data-custom-editor
          >${slot(ctx)}</span
        >`;
      }
      default:
        return html`<input
          class="editor"
          data-editor
          type="text"
          aria-label=${label}
          aria-invalid=${invalid ? 'true' : nothing}
          .value=${raw === null || raw === undefined ? '' : treeStr(raw)}
          @input=${onInput}
        />`;
    }
  }

  /** The always-visible checkbox of a checkbox-typed editable column. */
  renderCheckbox(id: string, col: string): TemplateResult {
    const value = !!this.ed.valueAt(id, col);
    const can = this.ed.editable(id, col);
    return html`<span
      class="chk-editor"
      data-checkbox-editor
      role="checkbox"
      aria-checked=${String(value)}
      aria-readonly=${can ? nothing : 'true'}
      aria-label=${`${this.header(col)}: ${this.label(id)}`}
      >${value ? '✓' : ''}</span
    >`;
  }

  /** Save and cancel buttons of a row that is being edited. */
  renderRowActions(id: string): TemplateResult | typeof nothing {
    if (!this.ed.rows.has(id) || !this.g.rowEditActions) return nothing;
    const name = this.label(id);
    return html`<span class="row-actions">
      <button type="button" data-row-action="save" aria-label=${`Save ${name}`}>
        Save
      </button>
      <button
        type="button"
        data-row-action="cancel"
        aria-label=${`Cancel editing ${name}`}
      >
        Cancel
      </button>
    </span>`;
  }

  renderBar(): TemplateResult | typeof nothing {
    const ed = this.ed;
    const parts: TemplateResult[] = [];
    if (this.g.batchToolbar && ed.mode === 'batch') {
      const n = ed.changes.size;
      parts.push(
        html`<div
          @click=${(e: MouseEvent) => this.onClick(e)}
          class="batch-bar"
          part="batch-bar"
          role="toolbar"
          aria-label="Pending changes"
        >
          <button type="button" data-batch="save" ?disabled=${n === 0}>
            Save all
          </button>
          <button type="button" data-batch="discard" ?disabled=${n === 0}>
            Discard all
          </button>
          <span class="batch-count" role="status" aria-live="polite"
            >${n} pending ${n === 1 ? 'change' : 'changes'}</span
          >
        </div>`,
      );
    }
    if (this.g.validationSummary) {
      const list = [...ed.issues.values()];
      if (list.length)
        parts.push(
          html`<ul
            @click=${(e: MouseEvent) => this.onClick(e)}
            class="validation-summary"
            part="validation-summary"
            aria-label="Validation issues"
          >
            ${list.map(
              (i) =>
                html`<li data-severity=${i.severity}>
                  <button type="button" data-issue-link=${i.id}>
                    ${i.path.join(' / ')}${i.field ? ` · ${i.field}` : ''}
                  </button>
                  <span>${i.message}</span>
                </li>`,
            )}
          </ul>`,
        );
    }
    parts.push(
      html`<div class="sr-only" role="status" aria-live="polite">
        ${ed.announcement}
      </div>`,
    );
    return html`${parts}`;
  }

  rowExtras(id: string): {
    dirty: string | undefined;
    ancestor: string | undefined;
  } {
    const ed = this.ed;
    if (this.g.dirtyIndicator === 'none' || this.g.trackChanges === false)
      return { dirty: undefined, ancestor: undefined };
    const dirty = ed.getDirtyNodes().includes(id);
    const open = this.grid.isExpanded(id);
    const ancestor =
      !open && this.g.dirtyPropagation !== false && ed.dirtyAncestors().has(id);
    return {
      dirty: dirty ? 'true' : undefined,
      ancestor: ancestor ? 'true' : undefined,
    };
  }
  /** Marks the node of an expanded row; helper for display of children. */
  childCount(node: TreeNode): number {
    return nodeState(node).children.length;
  }
}
