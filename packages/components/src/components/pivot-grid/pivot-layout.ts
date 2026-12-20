/** The field layout model shared by the field list and the grouping bar. No DOM. */

export type WarPivotGridArea = 'rows' | 'columns' | 'values' | 'filters';
export type WarPivotGridLayoutSource =
  'drag' | 'keyboard' | 'api' | 'preset' | 'undo';

export interface WarPivotGridValueItem {
  id: string;
  field: string;
  summaryType?: string;
  caption?: string;
  format?: unknown;
}

export interface WarPivotGridLayoutState {
  version: number;
  rows: string[];
  columns: string[];
  filters: string[];
  values: WarPivotGridValueItem[];
}

export interface WarPivotGridLayoutResult {
  ok: boolean;
  errors: string[];
  /** Settles when a `waitUntil` hold ends; resolves to whether it applied. */
  committed?: Promise<boolean>;
}

export interface WarPivotGridFieldInfo {
  field: string;
  area: WarPivotGridArea | undefined;
  areaIndex: number;
  id: string;
}

export const PIVOT_LAYOUT_VERSION = 1;
export const PIVOT_AREAS: readonly WarPivotGridArea[] = [
  'rows',
  'columns',
  'values',
  'filters',
];

export interface LayoutHost {
  /** Fields known to the schema, with their rules. */
  fieldRule(field: string): {
    exists: boolean;
    allowedAreas?: readonly string[];
    allowRemove?: boolean;
  };
  updateMode(): 'immediate' | 'deferred';
  areaLimits(): Partial<Record<WarPivotGridArea, number>>;
  allowDuplicateValueFields(): boolean;
  historyLimit(): number;
  /** Fires an event; returns the event so the model can read `defaultPrevented`. */
  fire(
    name: string,
    detail: Record<string, unknown>,
    cancelable?: boolean,
  ): CustomEvent & { holds?: Promise<unknown>[] };
  /** A cancelable drop validation; returns a message to reject. */
  validateDrop(info: {
    field: string;
    area: WarPivotGridArea;
    index: number;
    source: WarPivotGridLayoutSource;
  }): string | undefined;
  /** The applied layout changed: recompute, persist, announce. */
  applied(
    layout: WarPivotGridLayoutState,
    source: WarPivotGridLayoutSource,
  ): void;
  warn(message: string): void;
}

export const emptyLayout = (): WarPivotGridLayoutState => ({
  version: PIVOT_LAYOUT_VERSION,
  rows: [],
  columns: [],
  filters: [],
  values: [],
});

const clone = (l: WarPivotGridLayoutState): WarPivotGridLayoutState => ({
  version: l.version,
  rows: [...l.rows],
  columns: [...l.columns],
  filters: [...l.filters],
  values: l.values.map((v) => ({ ...v })),
});
const same = (a: WarPivotGridLayoutState, b: WarPivotGridLayoutState) =>
  JSON.stringify(a) === JSON.stringify(b);

export class PivotLayoutModel {
  applied: WarPivotGridLayoutState = emptyLayout();
  pending: WarPivotGridLayoutState | undefined;
  private undoStack: WarPivotGridLayoutState[] = [];
  private redoStack: WarPivotGridLayoutState[] = [];
  private batch: WarPivotGridLayoutState | undefined;
  private batchDepth = 0;
  private batchSource: WarPivotGridLayoutSource = 'api';
  private batchErrors: string[] = [];

  constructor(private readonly host: LayoutHost) {}

  /** The layout the surfaces show: staged changes when there are any. */
  get working(): WarPivotGridLayoutState {
    return this.pending ?? this.applied;
  }

  getLayout(): WarPivotGridLayoutState {
    return clone(this.working);
  }

  hasPending(): boolean {
    return !!this.pending;
  }

  fieldInfo(id: string): WarPivotGridFieldInfo | undefined {
    const w = this.working;
    for (const area of ['rows', 'columns', 'filters'] as const) {
      const i = w[area].indexOf(id);
      if (i >= 0) return { id, field: id, area, areaIndex: i };
    }
    const i = w.values.findIndex((v) => v.id === id);
    const item = w.values[i];
    return item
      ? { id, field: item.field, area: 'values', areaIndex: i }
      : undefined;
  }

  /** Every field of an area as ids, top first. */
  areaIds(area: WarPivotGridArea): string[] {
    const w = this.working;
    return area === 'values' ? w.values.map((v) => v.id) : [...w[area]];
  }

  // ------------------------------------------------------------ mutations

  private run(
    source: WarPivotGridLayoutSource,
    edit: (draft: WarPivotGridLayoutState) => string[],
  ): WarPivotGridLayoutResult {
    const draft = this.batch ?? clone(this.working);
    const errors = edit(draft);
    if (errors.length) {
      if (this.batch) this.batchErrors.push(...errors);
      for (const e of errors) this.host.warn(e);
      return { ok: false, errors };
    }
    if (this.batch) {
      this.batchSource = source;
      return { ok: true, errors: [] };
    }
    return this.stage(draft, source);
  }

  private validate(draft: WarPivotGridLayoutState): string[] {
    const errors: string[] = [];
    const limits = this.host.areaLimits();
    const check = (field: string, area: WarPivotGridArea) => {
      const rule = this.host.fieldRule(field);
      if (!rule.exists) errors.push(`Unknown field "${field}"`);
      else if (rule.allowedAreas && !rule.allowedAreas.includes(area))
        errors.push(`"${field}" is not allowed in ${area}`);
    };
    for (const a of ['rows', 'columns', 'filters'] as const)
      for (const f of draft[a]) check(f, a);
    for (const v of draft.values) check(v.field, 'values');
    for (const area of PIVOT_AREAS) {
      const max = limits[area];
      const n = area === 'values' ? draft.values.length : draft[area].length;
      if (max !== undefined && n > max)
        errors.push(
          `${area} accepts at most ${max} field${max === 1 ? '' : 's'}`,
        );
    }
    const seen = new Set<string>();
    for (const f of [...draft.rows, ...draft.columns, ...draft.filters]) {
      if (seen.has(f)) errors.push(`"${f}" is in more than one zone`);
      seen.add(f);
    }
    return errors;
  }

  private stage(
    draft: WarPivotGridLayoutState,
    source: WarPivotGridLayoutSource,
  ): WarPivotGridLayoutResult {
    const errors = this.validate(draft);
    if (errors.length) {
      for (const e of errors) this.host.warn(e);
      return { ok: false, errors };
    }
    if (this.host.updateMode() === 'deferred') {
      this.pending = same(draft, this.applied) ? undefined : draft;
      this.host.fire('pending-layout-change', {
        pending: !!this.pending,
        layout: clone(draft),
      });
      this.pendingSource = source;
      return { ok: true, errors: [] };
    }
    return this.commit(draft, source);
  }
  private pendingSource: WarPivotGridLayoutSource = 'api';

  private commit(
    draft: WarPivotGridLayoutState,
    source: WarPivotGridLayoutSource,
    record = true,
  ): WarPivotGridLayoutResult {
    if (same(draft, this.applied)) {
      this.pending = undefined;
      return { ok: true, errors: [] };
    }
    const event = this.host.fire(
      'layout-changing',
      { source, oldLayout: clone(this.applied), newLayout: clone(draft) },
      true,
    );
    if (event.defaultPrevented)
      return { ok: false, errors: ['The layout change was canceled'] };
    const finish = (): void => {
      if (record) {
        this.undoStack.push(clone(this.applied));
        const limit = this.host.historyLimit();
        while (this.undoStack.length > limit) this.undoStack.shift();
        this.redoStack = [];
      }
      this.applied = clone(draft);
      this.pending = undefined;
      this.host.fire('layout-changed', { source, layout: clone(this.applied) });
      this.host.fire('layout-history-change', {
        canUndo: this.canUndo(),
        canRedo: this.canRedo(),
      });
      this.host.applied(this.applied, source);
    };
    const holds = event.holds ?? [];
    if (holds.length) {
      const committed = Promise.all(holds).then(
        () => (finish(), true),
        () => false,
      );
      return { ok: true, errors: [], committed };
    }
    finish();
    return { ok: true, errors: [] };
  }

  /** Groups several operations into one change. */
  beginLayoutUpdate(): void {
    if (this.batchDepth === 0) {
      this.batch = clone(this.working);
      this.batchErrors = [];
    }
    this.batchDepth += 1;
  }

  endLayoutUpdate(): WarPivotGridLayoutResult {
    this.batchDepth = Math.max(0, this.batchDepth - 1);
    if (this.batchDepth > 0 || !this.batch) return { ok: true, errors: [] };
    const draft = this.batch;
    this.batch = undefined;
    const errors = [...this.batchErrors];
    const res = this.stage(draft, this.batchSource);
    return {
      ...res,
      ok: res.ok && !errors.length,
      errors: [...errors, ...res.errors],
    };
  }

  private locate(
    draft: WarPivotGridLayoutState,
    id: string,
  ): { area: WarPivotGridArea; index: number } | undefined {
    for (const a of ['rows', 'columns', 'filters'] as const) {
      const i = draft[a].indexOf(id);
      if (i >= 0) return { area: a, index: i };
    }
    const i = draft.values.findIndex((v) => v.id === id);
    return i >= 0 ? { area: 'values', index: i } : undefined;
  }

  private uniqueValueId(draft: WarPivotGridLayoutState, field: string): string {
    let n = 1;
    let id = field;
    while (draft.values.some((v) => v.id === id)) id = `${field}#${(n += 1)}`;
    return id;
  }

  /** Moves a field to `area` at `index`; a schema field name adds it. */
  moveField(
    id: string,
    area: WarPivotGridArea,
    index = Number.MAX_SAFE_INTEGER,
    source: WarPivotGridLayoutSource = 'api',
  ): WarPivotGridLayoutResult {
    return this.run(source, (draft) => {
      const at = this.locate(draft, id);
      const field =
        at?.area === 'values' ? (draft.values[at.index]?.field ?? id) : id;
      const message = this.host.validateDrop({ field, area, index, source });
      if (message) return [message];
      const rule = this.host.fieldRule(field);
      if (!rule.exists) return [`Unknown field "${field}"`];
      if (rule.allowedAreas && !rule.allowedAreas.includes(area))
        return [`"${field}" is not allowed in ${area}`];
      let item: WarPivotGridValueItem | undefined;
      if (at) {
        if (at.area === 'values') item = draft.values.splice(at.index, 1)[0];
        else draft[at.area].splice(at.index, 1);
      }
      if (area === 'values') {
        if (
          !item &&
          !this.host.allowDuplicateValueFields() &&
          draft.values.some((v) => v.field === field)
        )
          return [`"${field}" is already a value field`];
        const value: WarPivotGridValueItem = item ?? {
          id: this.uniqueValueId(draft, field),
          field,
        };
        draft.values.splice(Math.min(index, draft.values.length), 0, value);
      } else {
        const list = draft[area];
        list.splice(Math.min(index, list.length), 0, field);
      }
      return [];
    });
  }

  removeField(
    id: string,
    source: WarPivotGridLayoutSource = 'api',
  ): WarPivotGridLayoutResult {
    return this.run(source, (draft) => {
      const at = this.locate(draft, id);
      if (!at) return [`"${id}" is not in the layout`];
      const field =
        at.area === 'values' ? (draft.values[at.index]?.field ?? id) : id;
      if (this.host.fieldRule(field).allowRemove === false)
        return [`"${field}" cannot be removed`];
      if (at.area === 'values') draft.values.splice(at.index, 1);
      else draft[at.area].splice(at.index, 1);
      return [];
    });
  }

  addField(
    config: { field: string; summaryType?: string; caption?: string },
    area: WarPivotGridArea,
    index = Number.MAX_SAFE_INTEGER,
    source: WarPivotGridLayoutSource = 'api',
  ): WarPivotGridLayoutResult {
    if (area !== 'values')
      return this.moveField(config.field, area, index, source);
    return this.run(source, (draft) => {
      const rule = this.host.fieldRule(config.field);
      if (!rule.exists) return [`Unknown field "${config.field}"`];
      if (rule.allowedAreas && !rule.allowedAreas.includes('values'))
        return [`"${config.field}" is not allowed in values`];
      if (
        !this.host.allowDuplicateValueFields() &&
        draft.values.some((v) => v.field === config.field)
      )
        return [`"${config.field}" is already a value field`];
      const message = this.host.validateDrop({
        field: config.field,
        area,
        index,
        source,
      });
      if (message) return [message];
      const item: WarPivotGridValueItem = {
        id: this.uniqueValueId(draft, config.field),
        field: config.field,
        ...(config.summaryType ? { summaryType: config.summaryType } : {}),
        ...(config.caption ? { caption: config.caption } : {}),
      };
      draft.values.splice(Math.min(index, draft.values.length), 0, item);
      return [];
    });
  }

  updateValue(
    id: string,
    patch: Partial<Omit<WarPivotGridValueItem, 'id' | 'field'>>,
    source: WarPivotGridLayoutSource = 'api',
  ): WarPivotGridLayoutResult {
    return this.run(source, (draft) => {
      const item = draft.values.find((v) => v.id === id);
      if (!item) return [`"${id}" is not a value field`];
      Object.assign(item, patch);
      return [];
    });
  }

  /** Replaces the layout; `strict` rejects it whole when a rule is broken. */
  setLayout(
    layout: Partial<WarPivotGridLayoutState>,
    options: { source?: WarPivotGridLayoutSource; strict?: boolean } = {},
  ): WarPivotGridLayoutResult {
    const source = options.source ?? 'api';
    const draft = emptyLayout();
    const errors: string[] = [];
    const usable = (f: string, area: WarPivotGridArea): boolean => {
      const rule = this.host.fieldRule(f);
      if (!rule.exists) {
        errors.push(`Unknown field "${f}"`);
        return false;
      }
      if (rule.allowedAreas && !rule.allowedAreas.includes(area)) {
        errors.push(`"${f}" is not allowed in ${area}`);
        return false;
      }
      return true;
    };
    const seen = new Set<string>();
    for (const a of ['rows', 'columns', 'filters'] as const)
      for (const f of layout[a] ?? [])
        if (usable(f, a) && !seen.has(f)) {
          seen.add(f);
          draft[a].push(f);
        }
    for (const v of layout.values ?? [])
      if (usable(v.field, 'values')) {
        const id = this.uniqueValueId(draft, v.field);
        draft.values.push({ ...v, id });
      }
    if (options.strict && errors.length) {
      for (const e of errors) this.host.warn(e);
      return { ok: false, errors };
    }
    for (const e of errors) this.host.warn(e);
    const res = this.stage(draft, source);
    return { ...res, errors: [...errors, ...res.errors] };
  }

  // -------------------------------------------------------- pending, history

  applyPending(): WarPivotGridLayoutResult {
    if (!this.pending) return { ok: true, errors: [] };
    return this.commit(this.pending, this.pendingSource);
  }

  discardPending(): void {
    if (!this.pending) return;
    this.pending = undefined;
    this.host.fire('pending-layout-change', {
      pending: false,
      layout: clone(this.applied),
    });
  }

  canUndo(): boolean {
    return this.undoStack.length > 0;
  }
  canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  undo(): WarPivotGridLayoutResult {
    const prev = this.undoStack.at(-1);
    if (!prev) return { ok: false, errors: ['Nothing to undo'] };
    const current = clone(this.applied);
    const res = this.commit(prev, 'undo', false);
    if (res.ok && !res.committed) {
      this.undoStack.pop();
      this.redoStack.push(current);
      this.host.fire('layout-history-change', {
        canUndo: this.canUndo(),
        canRedo: this.canRedo(),
      });
    }
    return res;
  }

  redo(): WarPivotGridLayoutResult {
    const next = this.redoStack.at(-1);
    if (!next) return { ok: false, errors: ['Nothing to redo'] };
    const current = clone(this.applied);
    const res = this.commit(next, 'undo', false);
    if (res.ok && !res.committed) {
      this.redoStack.pop();
      this.undoStack.push(current);
      this.host.fire('layout-history-change', {
        canUndo: this.canUndo(),
        canRedo: this.canRedo(),
      });
    }
    return res;
  }

  /** Replaces the applied layout silently (initial state, restore). */
  seed(layout: WarPivotGridLayoutState): void {
    this.applied = clone(layout);
    this.pending = undefined;
  }
}
