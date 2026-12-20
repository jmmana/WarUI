import { type WarPivotGridLayoutSource, type WarPivotGridLayoutState, type WarPivotGridLayoutResult, clone, type WarPivotGridArea, PIVOT_AREAS, same } from './pivot-layout-types.js';
import { PivotLayoutStateBase } from './pivot-layout-base-state.js';


/** Staging, validation and commit of layout changes. */
export class PivotLayoutCommitBase extends PivotLayoutStateBase {
  // ------------------------------------------------------------ mutations

  protected run(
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


  protected validate(draft: WarPivotGridLayoutState): string[] {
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


  protected stage(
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

  protected pendingSource: WarPivotGridLayoutSource = 'api';


  protected commit(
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


  protected locate(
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


  protected uniqueValueId(draft: WarPivotGridLayoutState, field: string): string {
    let n = 1;
    let id = field;
    while (draft.values.some((v) => v.id === id)) id = `${field}#${(n += 1)}`;
    return id;
  }
}
