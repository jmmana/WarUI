import type { Snap, TreeSelectionSource, TreeSelectOptions, TreeSelectionResult } from './tree-selection-types.js';
import { devWarn } from '../../base/dev-warn.js';
import type { TreeNode } from './tree-model.js';
import { TreeSelectionSummary } from './tree-selection-summary.js';

/** Committing a selection snapshot with limits, guards and events. */
export abstract class TreeSelectionCommit extends TreeSelectionSummary {
  /** Applies a change after the changing event; returns whether it applied. */
  commit(
    next: Snap,
    source: TreeSelectionSource,
    emit = true,
  ): boolean | Promise<boolean> {
    const t0 = performance.now();
    if (this.isSameSnap(next)) return false;
    const prev = this.snap();
    const d = this.diff(prev, next);
    let cancelled = false;
    const detail = {
      source,
      get added() {
        return d.added;
      },
      get removed() {
        return d.removed;
      },
      cancel: () => {
        cancelled = true;
      },
    };
    if (this.exceedsLimit(next, source)) return false;
    if (emit && !this.fire('selection-changing', detail, true)) return false;
    if (cancelled) return false;
    const hook = this.g.beforeSelectionChange;
    const own = hook ? hook(detail) : true;
    const gv = this.grid.apiState.guard('select', detail);
    const verdict =
      gv === true
        ? own
        : gv === false
          ? false
          : Promise.resolve(gv).then((ok) => (ok === false ? false : own));
    const apply = () => this.applySelection(next, source, emit, d, t0);
    if (verdict && typeof (verdict as Promise<boolean>).then === 'function')
      return (verdict as Promise<boolean>).then((ok) =>
        ok === false ? false : apply(),
      );
    if (verdict === false) return false;
    return apply();
  }




  /** Tells whether a snapshot equals the current selection. */
  protected isSameSnap(next: Snap): boolean {
    return (
      next.all === this.all &&
      next.inc.size === this.inc.size &&
      next.exc.size === this.exc.size &&
      [...next.inc].every((k) => this.inc.has(k)) &&
      [...next.exc].every((k) => this.exc.has(k))
    );
  }




  /** Reports and refuses a selection that goes over the maximum. */
  protected exceedsLimit(next: Snap, source: TreeSelectionSource): boolean {
    const max = this.g.maxSelection;
    if (
      max !== undefined &&
      source !== 'restore' &&
      this.resolve(next).size > max &&
      next.inc.size + (next.all ? 1 : 0) > 0
    ) {
      if (this.resolve(next).size > max) {
        this.fire('selection-limit', { max, source });
        return true;
      }
    }
    return false;
  }




  /** Stores a snapshot as the selection and reports the change. */
  protected applySelection(
    next: Snap,
    source: TreeSelectionSource,
    emit: boolean,
    d: { added: string[]; removed: string[] },
    t0: number,
  ): true {
    const summary = () => this.getSelectionSummary();
    this.inc = next.inc;
    this.exc = next.exc;
    this.all = next.all;
    this.version++;
    this.lastMs = performance.now() - t0;
    if (emit) {
      this.fire('selection-changed', {
        source,
        get added() {
          return d.added;
        },
        get removed() {
          return d.removed;
        },
        selectedKeys: undefined,
      });
      if (this.g.selectionSummary)
        this.fire('selection-summary-changed', {
          get summary() {
            return summary();
          },
        });
    }
    this.lastKeys = undefined;
    this.announce(source);
    this.grid.requestUpdate();
    return true;
  }




  protected run(
    fn: (s: Snap) => void,
    source: TreeSelectionSource,
    emit = true,
  ): boolean | Promise<boolean> {
    if (this.mode === 'none') return false;
    this.warnIds();
    const s = this.clone();
    fn(s);
    return this.commit(s, source, emit);
  }




  protected warnIds(): void {
    if (this.warned) return;
    const o = this.grid.model.opt;
    if (!o.getRowId && !o.idField) {
      this.warned = true;
      devWarn(
        'war-tree-grid',
        'selection is stored by row id; set getRowId or idField so it survives data updates (falling back to generated ids).',
        true,
      );
    }
  }



  protected apply(
    keys: readonly string[],
    on: boolean,
    o: TreeSelectOptions,
  ): TreeSelectionResult {
    const model = this.grid.model;
    const unknown: string[] = [];
    const skipped: string[] = [];
    const nodes: TreeNode[] = [];
    for (const k of keys) {
      const n = model.getNode(String(k));
      if (!n) unknown.push(String(k));
      else if (!this.selectable(n) && !o.force) skipped.push(n.id);
      else nodes.push(n);
    }
    const cascade = o.cascade ?? this.down;
    const changed = this.run(
      (s) => {
        if (this.mode === 'single' && on) {
          s.inc.clear();
          s.exc.clear();
          s.all = false;
          nodes.splice(1);
        }
        for (const n of nodes) {
          if (o.force && !this.selectable(n)) {
            s.inc.add(n.id);
            continue;
          }
          this.setChecked(s, n, on, cascade);
        }
      },
      o.source ?? 'api',
      o.emit !== false,
    );
    if (on && o.expandToReveal && nodes[0]) this.ensureVisible(nodes[0].id);
    return { changed: changed === true, unknown, skipped };
  }
}
