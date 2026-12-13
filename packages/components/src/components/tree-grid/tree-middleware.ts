/**
 * Action middleware of war-tree-grid (A13-F20). Middleware run in
 * registration order after the before-event guards and may inspect, mutate,
 * delay or block an action by not calling next. An optional undo/redo stack
 * records expansion, selection, sort and cell edits; a batch is one step.
 */
import { devWarn } from '../../base/dev-warn.js';
import type { WarTreeGrid } from './war-tree-grid.js';

export type GridActionType =
  | 'expand'
  | 'collapse'
  | 'select'
  | 'sort'
  | 'edit-start'
  | 'edit'
  | 'transaction';

export interface GridAction {
  type: GridActionType;
  payload: unknown;
  source: string;
}
export interface MiddlewareContext {
  getState: WarTreeGrid['getState'];
  /** Blocks the action with a reason that is announced. */
  block(reason?: string): false;
}
export type Middleware = (
  action: GridAction,
  next: (action?: GridAction) => boolean | Promise<boolean>,
  ctx: MiddlewareContext,
) => boolean | void | Promise<boolean | void>;

const KIND: Record<string, GridActionType> = {
  expand: 'expand',
  collapse: 'collapse',
  select: 'select',
  sortChange: 'sort',
  editStart: 'edit-start',
  editCommit: 'edit',
};

interface Step {
  before: ReturnType<WarTreeGrid['getState']>;
  after?: ReturnType<WarTreeGrid['getState']>;
  edits: {
    id: string;
    col: string;
    detail: { oldValue?: unknown; newValue?: unknown };
  }[];
}

export class TreeMiddleware {
  readonly list: Middleware[] = [];
  private depth = 0;
  private undoStack: Step[] = [];
  private redoStack: Step[] = [];
  private replaying = false;
  private batchStep: Step | undefined;
  lastBlocked: { type: string; reason?: string } | undefined;

  constructor(private readonly grid: WarTreeGrid) {}

  private get limit(): number {
    const u = (
      this.grid as unknown as { actionUndo?: boolean | { limit?: number } }
    ).actionUndo;
    return typeof u === 'object' && u?.limit ? u.limit : 100;
  }
  get undoEnabled(): boolean {
    return !!(this.grid as unknown as { actionUndo?: unknown }).actionUndo;
  }

  use(fn: Middleware): () => void {
    this.list.push(fn);
    return () => {
      const i = this.list.indexOf(fn);
      if (i >= 0) this.list.splice(i, 1);
    };
  }

  private snapshot() {
    return this.grid.getState(['expansion', 'selection', 'sort']);
  }

  /** Runs the pipeline for a guarded action; resolves to whether it may proceed. */
  run(kind: string, payload: unknown): boolean | Promise<boolean> {
    const type = KIND[kind];
    if (!type || this.replaying) return true;
    const track = this.undoEnabled && type !== 'edit-start';
    if (!this.list.length && !track) return true;
    if (this.depth >= 4) {
      devWarn(
        'war-tree-grid',
        'middleware re-entrancy limit reached; action blocked',
        true,
      );
      return false;
    }
    const before = track ? this.snapshot() : undefined;
    const reason: { text?: string } = {};
    const ctx: MiddlewareContext = {
      getState: (s) => this.grid.getState(s),
      block: (r) => {
        reason.text = r;
        return false;
      },
    };
    let action: GridAction = {
      type,
      payload,
      source: this.grid.api.inApiCall ? 'api' : 'user',
    };
    const chain = (i: number, a: GridAction): boolean | Promise<boolean> => {
      action = a;
      const mw = this.list[i];
      if (!mw) return true;
      let called = false;
      let result: boolean | Promise<boolean> = true;
      const next = (na?: GridAction): boolean | Promise<boolean> => {
        called = true;
        result = chain(i + 1, na ?? a);
        return result;
      };
      this.depth++;
      let out: boolean | void | Promise<boolean | void>;
      try {
        out = mw(a, next, ctx);
      } finally {
        this.depth--;
      }
      if (out instanceof Promise) {
        const timer = new Promise<boolean>((resolve) =>
          setTimeout(() => {
            if (!called) {
              devWarn(
                'war-tree-grid',
                `middleware did not call next for "${a.type}" within 2000 ms`,
                true,
              );
              resolve(false);
            }
          }, 2000),
        );
        return Promise.race([
          out.then(async (v) => (called ? await result : v === true)),
          timer,
        ]);
      }
      if (!called) {
        if (out !== false && reason.text === undefined)
          devWarn(
            'war-tree-grid',
            `middleware did not call next for "${a.type}"; action blocked`,
            true,
          );
        return false;
      }
      return result;
    };
    const done = (ok: boolean): boolean => {
      if (!ok) {
        this.lastBlocked = {
          type,
          ...(reason.text ? { reason: reason.text } : {}),
        };
        this.grid.a11y.say(
          reason.text ?? `${type} blocked`,
          'blocked',
          'assertive',
        );
        return false;
      }
      if (track && before) this.record(before, action);
      return true;
    };
    const res = chain(0, action);
    return res instanceof Promise ? res.then(done) : done(res);
  }

  /** Synchronous pipeline run for actions without a guard (transactions). */
  runSync(
    type: GridActionType,
    payload: unknown,
    take: (p: unknown) => void,
  ): boolean {
    if (!this.list.length) return true;
    let action: GridAction = { type, payload, source: 'api' };
    const ctx: MiddlewareContext = {
      getState: (s) => this.grid.getState(s),
      block: () => false,
    };
    const chain = (i: number, a: GridAction): boolean => {
      action = a;
      const mw = this.list[i];
      if (!mw) return true;
      let called = false;
      let res = true;
      const next = (na?: GridAction): boolean => {
        called = true;
        res = chain(i + 1, na ?? a);
        return res;
      };
      void mw(a, next, ctx);
      return called && res;
    };
    const ok = chain(0, action);
    if (ok) take(action.payload);
    else this.grid.a11y.say(`${type} blocked`, 'blocked', 'assertive');
    return ok;
  }

  private record(before: Step['before'], action: GridAction): void {
    const edits: Step['edits'] = [];
    if (action.type === 'edit') {
      const d = action.payload as {
        rowId?: string;
        id?: string;
        field?: string;
        columnId?: string;
        colId?: string;
        oldValue?: unknown;
        newValue?: unknown;
      };
      const id = d.rowId ?? d.id;
      const col = d.colId ?? d.columnId ?? d.field;
      if (id && col) edits.push({ id, col, detail: d });
    }
    const st = this.grid.apiState;
    if (st.batching) {
      if (!this.batchStep) this.batchStep = { before, edits: [] };
      this.batchStep.edits.push(...edits);
      return;
    }
    this.push({ before, edits });
  }
  /** Called when the outermost batch ends: the batch becomes one undo step. */
  batchEnded(rolledBack: boolean): void {
    const s = this.batchStep;
    this.batchStep = undefined;
    if (s && !rolledBack) this.push(s);
  }
  private push(step: Step): void {
    if (this.replaying) return;
    this.undoStack.push(step);
    if (this.undoStack.length > this.limit) this.undoStack.shift();
    this.redoStack = [];
  }

  canUndo(): boolean {
    return this.undoStack.length > 0;
  }
  canRedo(): boolean {
    return this.redoStack.length > 0;
  }
  private apply(snap: Step['before']): void {
    this.replaying = true;
    this.grid.apiState.rollingBack = true;
    try {
      this.grid.collapseAll();
      this.grid.api.deselectAll();
      this.grid.viewState.setState(snap, {
        silent: true,
        slices: ['expansion', 'selection', 'sort'],
      });
    } finally {
      void this.grid.updateComplete.then(() => {
        this.replaying = false;
        this.grid.apiState.rollingBack = false;
      });
    }
  }
  undo(): boolean {
    const step = this.undoStack.pop();
    if (!step) return false;
    step.after = this.snapshot();
    for (const e of [...step.edits].reverse())
      this.grid.edit.writeCell(e.id, e.col, e.detail.oldValue);
    this.apply(step.before);
    this.redoStack.push(step);
    this.grid.a11y.say('Undone', 'undo');
    return true;
  }
  redo(): boolean {
    const step = this.redoStack.pop();
    if (!step) return false;
    for (const e of step.edits)
      this.grid.edit.writeCell(e.id, e.col, e.detail.newValue);
    if (step.after) this.apply(step.after);
    this.undoStack.push(step);
    this.grid.a11y.say('Redone', 'redo');
    return true;
  }
}
