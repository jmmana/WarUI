import type { TreeColumnDef } from './tree-columns.js';
import type { TreeQueryColumn, TreeMatchCount } from './tree-query-types.js';
import { TREE_OPERATORS } from './tree-query-support.js';
import type { TreeNode } from './tree-model.js';
import { TreeQueryBase } from './tree-query-base.js';

/** Column lookups, normalization and announcements of the query controller. */
export abstract class TreeQueryColumns extends TreeQueryBase {
  columnDef(id: string): TreeColumnDef & TreeQueryColumn {
    const all = this.grid.colsUi.cols.leaves(true);
    return all.find((l) => l.id === id)?.def ?? {};
  }

  knownColumn(id: string): boolean {
    const all = this.grid.colsUi.cols.leaves(true);
    return !all.length || all.some((l) => l.id === id);
  }

  isSortable(def: TreeColumnDef & TreeQueryColumn): boolean {
    return def.sortable ?? this.g.sortable === true;
  }

  isFilterable(def: TreeColumnDef & TreeQueryColumn): boolean {
    return def.filterable !== false;
  }

  filterTypeOf(def: TreeColumnDef & TreeQueryColumn): string {
    if (def.filterType) return def.filterType;
    const base = this.grid.colsUi.cols.resolved(def).baseType ?? 'text';
    return base === 'currency' ? 'number' : base;
  }

  operatorsOf(def: TreeColumnDef & TreeQueryColumn): readonly string[] {
    return (
      def.filterOperators ??
      TREE_OPERATORS[this.filterTypeOf(def)] ??
      TREE_OPERATORS['text']!
    );
  }

  defaultOperator(def: TreeColumnDef & TreeQueryColumn): string {
    const ops = this.operatorsOf(def);
    const wanted = this.g.defaultFilterOperator;
    if (wanted && ops.includes(wanted)) return wanted;
    const t = this.filterTypeOf(def);
    const natural =
      t === 'text' ? 'contains' : t === 'enum' ? 'equals' : 'equals';
    return ops.includes(natural) ? natural : ops[0]!;
  }

  protected norm(text: string): string {
    let t = text;
    // Plain ASCII has nothing to strip; skip the per-character work.
    if (!this.g.diacriticSensitive && /[^\x00-\x7f]/.test(t)) {
      let out = '';
      for (const ch of t) out += ch.normalize('NFD')[0];
      t = out;
    }
    return this.g.caseSensitive ? t : t.toLowerCase();
  }

  protected isLeaf(node: TreeNode): boolean {
    return this.grid.model.isLeafNode(node);
  }

  // ------------------------------------------------------- announcements

  protected formatCount(count: TreeMatchCount): string {
    const f = this.g.matchCountFormatter;
    const detail = {
      matches: count.matches,
      visibleRows: count.visibleRows,
      groups: count.groups,
    };
    if (f) {
      try {
        return f(detail);
      } catch {
        /* fall through to the default text */
      }
    }
    return `${count.matches} ${count.matches === 1 ? 'match' : 'matches'}, ${count.visibleRows} rows shown`;
  }

  protected announce(text: string, sortOnly: boolean): void {
    if (this.g.announceMatches === false && !sortOnly) return;
    if (!sortOnly && !this.filterActive())
      text = this.formatCount(this.getMatchCount());
    this.announcement = text;
    this.grid.requestUpdate();
  }
}
