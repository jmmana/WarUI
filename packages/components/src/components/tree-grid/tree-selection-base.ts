import type { TreeCellRange, TreeCheckState, TreeCellRef, TreeSelectionProps, Snap } from './tree-selection-types.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { type TreeNode, nodeState } from './tree-model.js';

/** State, mode rules and check-state derivation of the selection controller. */
export abstract class TreeSelectionBase {
  protected modKey(e: MouseEvent | KeyboardEvent): boolean {
    return e.ctrlKey || e.metaKey;
  }
  inc = new Set<string>();



  exc = new Set<string>();



  all = false;



  version = 0;



  anchor: string | undefined;



  cursor: string | undefined;



  cells = new Map<string, Set<string>>();



  ranges: TreeCellRange[] = [];



  announcement = '';



  lastMs = 0;



  protected memo = new Map<string, TreeCheckState>();



  protected memoKey = '';



  protected lastRev = -1;



  protected lastUnit = 'row';



  protected lastKeys: string | undefined;



  protected announceTimer: ReturnType<typeof setTimeout> | undefined;



  protected dragging: TreeCellRef | undefined;



  protected warned = false;




  constructor(protected readonly grid: WarTreeGrid) {}




  protected get g(): WarTreeGrid & TreeSelectionProps {
    return this.grid;
  }



  protected fire(name: string, detail: unknown, cancelable = false): boolean {
    return (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable });
  }



  dispose(): void {
    clearTimeout(this.announceTimer);
  }




  get mode(): 'none' | 'single' | 'multiple' {
    const m = this.g.selectionMode;
    return m === 'single' || m === 'multiple' ? m : 'none';
  }



  get unit(): 'row' | 'cell' | 'range' {
    const u = this.g.selectionUnit;
    return u === 'cell' || u === 'range' ? u : 'row';
  }



  get cascading(): boolean {
    const m =
      this.g.cascadeMode ??
      (this.g.checkboxSelection ? 'cascade' : 'independent');
    return m === 'cascade' && this.mode === 'multiple';
  }



  protected get down(): boolean {
    return this.cascading && this.g.cascadeDirection !== 'up';
  }



  protected get up(): boolean {
    return this.cascading && this.g.cascadeDirection !== 'down';
  }




  // ------------------------------------------------------------ states

  selectable(node: TreeNode): boolean {
    const f = this.g.rowSelectableField;
    if (f && (node.row as Record<string, unknown>)[f] === false) return false;
    const p = this.g.isRowSelectable;
    if (!p) return true;
    try {
      return !!p(node);
    } catch {
      return false;
    }
  }




  protected snap(): Snap {
    return { inc: this.inc, exc: this.exc, all: this.all };
  }



  protected clone(): Snap {
    return { inc: new Set(this.inc), exc: new Set(this.exc), all: this.all };
  }




  protected decision(s: Snap, node: TreeNode): boolean {
    if (!this.down) return s.inc.has(node.id) || (s.all && !s.exc.has(node.id));
    for (let n: TreeNode | undefined = node; n; n = nodeState(n).parent) {
      const id = nodeState(n).id;
      if (s.exc.has(id)) return false;
      if (s.inc.has(id)) return true;
    }
    return s.all;
  }




  protected derive(
    s: Snap,
    node: TreeNode,
    memo: Map<string, TreeCheckState> | undefined,
  ): TreeCheckState {
    const id = nodeState(node).id;
    const hit = memo?.get(id);
    if (hit) return hit;
    let out: TreeCheckState;
    if (!this.selectable(node)) out = 'unchecked';
    else {
      const base: TreeCheckState = this.decision(s, node)
        ? 'checked'
        : 'unchecked';
      out = base;
      if (this.up) {
        let kids = nodeState(node).children.filter((k) => this.selectable(k));
        if (this.g.parentStateFromVisible) {
          const vis = this.grid.query.view()?.visible;
          if (vis) kids = kids.filter((k) => vis.has(nodeState(k).id));
        }
        if (kids.length) {
          let checked = 0;
          let some = 0;
          for (const k of kids) {
            const st = this.derive(s, k, memo);
            if (st === 'checked') checked++;
            else if (st === 'indeterminate') some++;
          }
          out =
            checked === kids.length
              ? 'checked'
              : checked || some
                ? 'indeterminate'
                : this.down
                  ? 'unchecked'
                  : base;
        }
      }
    }
    memo?.set(id, out);
    return out;
  }
}
