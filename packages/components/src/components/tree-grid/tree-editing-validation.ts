import { same, write, ck } from './tree-editing-support.js';
import type { TreeValidatorContext, TreeValidatorResult, TreeValidationIssue, TreeValidator, TreeAsyncValidator } from './tree-editing-types.js';
import { nodeState } from './tree-model.js';
import { TreeEditingHistory } from './tree-editing-history.js';

/** Writing cells and validating values, synchronously and asynchronously. */
export abstract class TreeEditingValidation extends TreeEditingHistory {
  // ------------------------------------------------------------ cell data

  /** Writes a value (or a pending batch value) and tracks it. */
  writeCell(
    id: string,
    col: string,
    value: unknown,
    options: { history?: boolean; persist?: boolean } = {},
  ): boolean {
    const node = this.node(id);
    if (!node) return false;
    const old = this.valueAt(id, col);
    if (same(old, value)) return false;
    const apply = (v: unknown, from: unknown): void => {
      this.track(id, col, from, v);
      if (this.mode === 'batch') this.notifyDirty();
      else {
        write(node.row, this.fieldOf(col), v);
        this.grid.applyTransaction({ update: [node.row] });
        this.notifyDirty();
      }
    };
    apply(value, old);
    if (options.history !== false)
      this.push({
        undo: () => apply(old, value),
        redo: () => apply(value, old),
      });
    if (options.persist !== false && this.mode !== 'batch')
      this.persist(
        'update',
        id,
        [{ id, field: this.fieldOf(col), oldValue: old, newValue: value }],
        () => apply(old, value),
        () => apply(value, old),
      );
    return true;
  }


  // ----------------------------------------------------------- validation

  protected ctx(
    id: string,
    col: string,
    signal: AbortSignal,
  ): TreeValidatorContext {
    const node = this.node(id)!;
    const leaf = this.leaf(col)!;
    return {
      node,
      row: node.row,
      column: leaf.def,
      field: this.fieldOf(col),
      signal,
    };
  }

  protected asIssue(
    r: TreeValidatorResult,
  ): { message: string; severity: 'error' | 'warning' } | undefined {
    if (r === undefined || r === null || r === true) return undefined;
    if (r === false) return { message: 'Invalid value', severity: 'error' };
    if (typeof r === 'string')
      return r ? { message: r, severity: 'error' } : undefined;
    return { message: r.message, severity: r.severity ?? 'error' };
  }

  protected setIssue(
    key: string,
    issue: TreeValidationIssue | undefined,
    value?: unknown,
  ): void {
    const had = this.issues.get(key);
    if (issue) this.issues.set(key, issue);
    else this.issues.delete(key);
    if (issue && (!had || had.message !== issue.message))
      this.fire('validation-fail', { ...issue, value });
    else if (!issue && had)
      this.fire('validation-pass', {
        id: had.id,
        field: had.field,
        path: had.path,
        scope: had.scope,
      });
  }

  /** Runs the synchronous validators; the first failure wins. */
  validateSync(
    id: string,
    col: string,
    value: unknown,
  ): TreeValidationIssue | undefined {
    const leaf = this.leaf(col);
    if (!leaf) return undefined;
    const list =
      (leaf.def as { validators?: readonly TreeValidator[] }).validators ?? [];
    const signal = new AbortController().signal;
    for (const v of list) {
      let r: TreeValidatorResult;
      try {
        r = v(value, this.ctx(id, col, signal));
      } catch (error) {
        r = String(error);
      }
      const i = this.asIssue(r);
      if (i)
        return {
          id,
          path: this.pathOf(id),
          field: this.fieldOf(col),
          message: i.message,
          severity: i.severity,
          kind: 'invalid',
          scope: 'cell',
        };
    }
    return undefined;
  }

  hasAsync(col: string): boolean {
    const a = (this.leaf(col)?.def as { asyncValidators?: readonly unknown[] })
      ?.asyncValidators;
    return !!a && a.length > 0;
  }

  /** Runs async validators; a newer run aborts the earlier one. */
  async validateAsync(
    id: string,
    col: string,
    value: unknown,
  ): Promise<TreeValidationIssue | undefined> {
    const key = ck(id, col);
    this.tokens.get(key)?.abort.abort();
    const abort = new AbortController();
    const n = (this.tokens.get(key)?.n ?? 0) + 1;
    this.tokens.set(key, { n, abort });
    const stale = () => this.tokens.get(key)?.n !== n || abort.signal.aborted;
    this.pending.add(key);
    this.fire('validation-pending', {
      id,
      field: this.fieldOf(col),
      pending: true,
    });
    this.bump();
    const wait = this.g.asyncValidationDebounce ?? 0;
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    const done = (): void => {
      if (this.tokens.get(key)?.n === n) {
        this.pending.delete(key);
        this.tokens.delete(key);
        this.bump();
      }
    };
    if (stale()) return undefined;
    const list =
      (
        this.leaf(col)?.def as {
          asyncValidators?: readonly TreeAsyncValidator[];
        }
      )?.asyncValidators ?? [];
    const run = await this.runAsyncValidators(
      list,
      { id, col, value, abort },
      stale,
    );
    if (run.isStale) return undefined;
    const found = run.found;
    done();
    this.setIssue(key, found, value);
    return found;
  }


  /** Runs the async validators in order and returns the first issue found. */
  protected async runAsyncValidators(
    list: readonly TreeAsyncValidator[],
    at: { id: string; col: string; value: unknown; abort: AbortController },
    stale: () => boolean,
  ): Promise<{ found: TreeValidationIssue | undefined; isStale: boolean }> {
    const { id, col, value, abort } = at;
    let found: TreeValidationIssue | undefined;
    for (const v of list) {
      try {
        const r = this.asIssue(await v(value, this.ctx(id, col, abort.signal)));
        if (stale()) return { found, isStale: true };
        if (r) {
          found = {
            id,
            path: this.pathOf(id),
            field: this.fieldOf(col),
            message: r.message,
            severity: r.severity,
            kind: 'invalid',
            scope: 'cell',
          };
          break;
        }
      } catch {
        if (stale()) return { found, isStale: true };
        found = {
          id,
          path: this.pathOf(id),
          field: this.fieldOf(col),
          message: 'Could not validate',
          severity: 'error',
          kind: 'unavailable',
          scope: 'cell',
        };
        break;
      }
    }
    return { found, isStale: false };
  }

  /** Validates a value without committing: sync first, then async. */
  validateValue(
    id: string,
    col: string,
    value: unknown,
  ):
    TreeValidationIssue | undefined | Promise<TreeValidationIssue | undefined> {
    const key = ck(id, col);
    const sync = this.validateSync(id, col, value);
    if (sync) {
      this.tokens.get(key)?.abort.abort();
      this.tokens.delete(key);
      this.pending.delete(key);
      this.setIssue(key, sync, value);
      return sync;
    }
    if (this.hasAsync(col)) return this.validateAsync(id, col, value);
    this.setIssue(key, undefined, value);
    return undefined;
  }

  getValidationErrors(): TreeValidationIssue[] {
    return [...this.issues.values()].map((i) => ({ ...i }));
  }

  blocking(issue: TreeValidationIssue | undefined): boolean {
    return (
      !!issue &&
      issue.severity === 'error' &&
      this.g.blockCommitOnError !== false
    );
  }

  /** Row-level and tree validators for one node. */
  revalidateNode(id: string): TreeValidationIssue[] {
    const node = this.node(id);
    if (!node) return [];
    const key = `row\u0000${id}`;
    const list = [
      ...(this.g.rowValidators ?? []),
      ...(this.g.treeValidators ?? []),
    ];
    let found: TreeValidationIssue | undefined;
    const kids = nodeState(node).children;
    for (const v of list) {
      let r: TreeValidatorResult;
      try {
        r = v(node, { parent: node.parent, children: [...kids] });
      } catch (e) {
        r = String(e);
      }
      const i = this.asIssue(r);
      if (i) {
        found = {
          id,
          path: this.pathOf(id),
          message: i.message,
          severity: i.severity,
          kind: 'invalid',
          scope: 'row',
        };
        break;
      }
    }
    this.setIssue(key, found);
    this.bump();
    return found ? [found] : [];
  }

  revalidateAfterEdit(id: string): void {
    if (!this.g.rowValidators?.length && !this.g.treeValidators?.length) return;
    this.revalidateNode(id);
    if (this.g.revalidateAncestors)
      for (let n = this.node(id)?.parent; n; n = n.parent)
        this.revalidateNode(n.id);
  }
}
