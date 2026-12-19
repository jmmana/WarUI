import type { TreeSelectOptions, TreeSelectionResult, TreeSelectionSource, TreeCheckState } from './tree-selection-types.js';
import { type TreeNode, nodeState } from './tree-model.js';
import { TreeSelectionCommit } from './tree-selection-commit.js';

/** Selecting rows, subtrees and the header state. */
export abstract class TreeSelectionRows extends TreeSelectionCommit {
  selectRows(
    keys: readonly string[],
    options: TreeSelectOptions = {},
  ): TreeSelectionResult {
    return this.apply(keys, true, options);
  }



  deselectRows(
    keys: readonly string[],
    options: TreeSelectOptions = {},
  ): TreeSelectionResult {
    return this.apply(keys, false, options);
  }



  toggleRow(key: string, options: TreeSelectOptions = {}): TreeSelectionResult {
    return this.apply([key], !this.isSelected(key), options);
  }



  setSelection(
    keys: readonly string[],
    options: TreeSelectOptions = {},
  ): TreeSelectionResult {
    const model = this.grid.model;
    const unknown = keys.filter((k) => !model.getNode(String(k))).map(String);
    const nodes = keys
      .map((k) => model.getNode(String(k)))
      .filter((n): n is TreeNode => !!n);
    const cascade = options.cascade ?? this.down;
    const changed = this.run(
      (s) => {
        s.inc.clear();
        s.exc.clear();
        s.all = false;
        for (const n of this.mode === 'single' ? nodes.slice(0, 1) : nodes)
          this.setChecked(s, n, true, cascade);
      },
      options.source ?? 'api',
      options.emit !== false,
    );
    return { changed: changed === true, unknown, skipped: [] };
  }



  clearSelection(source: TreeSelectionSource = 'api'): boolean {
    return (
      this.run((s) => {
        s.inc.clear();
        s.exc.clear();
        s.all = false;
      }, source) === true
    );
  }



  selectSubtree(
    id: string,
    options: TreeSelectOptions = {},
  ): TreeSelectionResult {
    const node = this.grid.model.getNode(id);
    if (!node) return { changed: false, unknown: [id], skipped: [] };
    const ids: string[] = [];
    this.grid.model.walkSubtree(node, (n) => {
      ids.push(n.id);
    });
    return this.apply(ids, true, { ...options, cascade: false });
  }



  isRowSelected(key: string): boolean {
    return this.isSelected(key);
  }



  expandToSelection(): string[] {
    const model = this.grid.model;
    const need = new Set<string>();
    for (const k of this.getSelectedKeys())
      for (const a of model.getAncestors(k))
        if (!model.expanded.has(nodeState(a).id)) need.add(nodeState(a).id);
    return model.setMany('selection', true, [...need], 'reveal');
  }




  /** Selected rows with their ancestors, for the selected-only view. */
  visibleWithContext(): Set<string> {
    const out = new Set<string>();
    for (const k of this.getSelectedKeys()) {
      out.add(k);
      for (const a of this.grid.model.getAncestors(k)) out.add(nodeState(a).id);
    }
    return out;
  }




  // ------------------------------------------------------------ scopes

  protected scopeNodes(scope: 'all' | 'filtered' | 'currentPage'): TreeNode[] {
    const model = this.grid.model;
    const q = this.grid.query;
    if (scope === 'filtered') {
      const v = q.view();
      const ids = v ? [...v.direct] : null;
      const out: TreeNode[] = [];
      if (ids) for (const id of ids) out.push(model.getNode(id)!);
      else model.forEachNode((n) => out.push(n));
      return out.filter((n) => this.selectable(n));
    }
    if (scope === 'currentPage') {
      const roots = q.list(model.roots, undefined);
      const out: TreeNode[] = [];
      for (const r of roots) model.walkSubtree(r, (n) => void out.push(n));
      return out.filter((n) => this.selectable(n));
    }
    const out: TreeNode[] = [];
    model.forEachNode((n) => out.push(n));
    return out.filter((n) => this.selectable(n));
  }



  headerState(scope = this.g.selectAllScope ?? 'all'): TreeCheckState {
    const nodes = this.scopeNodes(scope);
    if (!nodes.length) return 'unchecked';
    let on = 0;
    for (const n of nodes) if (this.isSelected(n.id)) on++;
    return on === nodes.length ? 'checked' : on ? 'indeterminate' : 'unchecked';
  }



  selectAll(
    options: {
      scope?: 'all' | 'filtered' | 'currentPage';
      source?: TreeSelectionSource;
    } = {},
  ): boolean {
    const scope = options.scope ?? this.g.selectAllScope ?? 'all';
    if (this.mode !== 'multiple') return false;
    const r = this.run((s) => {
      if (scope === 'all') {
        s.inc.clear();
        s.exc.clear();
        s.all = true;
      } else
        for (const n of this.scopeNodes(scope))
          this.setChecked(s, n, true, false);
    }, options.source ?? 'api');
    this.fire('select-all-changed', { scope, selected: true });
    return r === true;
  }



  deselectAll(
    options: {
      scope?: 'all' | 'filtered' | 'currentPage';
      source?: TreeSelectionSource;
    } = {},
  ): boolean {
    const scope = options.scope ?? this.g.selectAllScope ?? 'all';
    const r = this.run((s) => {
      if (scope === 'all') {
        s.inc.clear();
        s.exc.clear();
        s.all = false;
      } else
        for (const n of this.scopeNodes(scope))
          this.setChecked(s, n, false, false);
    }, options.source ?? 'api');
    this.fire('select-all-changed', { scope, selected: false });
    return r === true;
  }



  toggleHeader(): void {
    if (this.headerState() === 'checked')
      this.deselectAll({ source: 'header' });
    else this.selectAll({ source: 'header' });
  }
}
