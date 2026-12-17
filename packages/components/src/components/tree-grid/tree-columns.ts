/**
 * Column engine of war-tree-grid (A03): definitions, types, widths, order,
 * pinning, groups, visibility, state and row heights. Pure TypeScript; the
 * element draws what this class computes.
 */
import type { TreeColumnState } from './tree-columns-state-types.js';
import { TreeColumnsEdit } from './tree-columns-edit.js';

export class TreeColumns extends TreeColumnsEdit {

  // ----------------------------------------------------------------- state

  getState(): TreeColumnState {
    const leaves = this.leaves(true);
    return {
      version: this.stateVersion,
      columns: leaves.map((l) => ({
        id: l.id,
        ...(this.sizes.has(l.id) ? { width: this.sizes.get(l.id)! } : {}),
        hidden: this.hiddenUser.has(l.id),
        pinned: this.pinOf(l.id),
      })),
      order: [...this.order],
      collapsedGroups: [...this.collapsed],
    };
  }

  applyState(input: unknown): { ignored: string[] } {
    let state = input as TreeColumnState;
    const from = (state as { version?: number }).version ?? 0;
    if (from !== this.stateVersion && this.onStateMigrate)
      state = this.onStateMigrate(input, from);
    const ignored: string[] = [];
    this.sizes.clear();
    this.hiddenUser.clear();
    this.pins = new Map();
    for (const c of state.columns ?? []) {
      if (!this.byId.has(c.id)) {
        ignored.push(c.id);
        continue;
      }
      if (c.width !== undefined) this.sizes.set(c.id, c.width);
      if (c.hidden) this.hiddenUser.add(c.id);
      if (c.pinned !== undefined) this.pins.set(c.id, c.pinned);
    }
    this.order = [
      ...(state.order ?? []).filter((id) => this.byId.has(id)),
      ...this.order.filter((id) => !(state.order ?? []).includes(id)),
    ];
    this.collapsed = new Set(
      (state.collapsedGroups ?? []).filter((id) => this.byId.has(id)),
    );
    if (ignored.length)
      this.host.warn(`column state has unknown ids: ${ignored.join(', ')}.`);
    this.host.changed();
    return { ignored };
  }

  reset(): void {
    this.sizes.clear();
    this.hiddenUser.clear();
    this.autoHidden.clear();
    this.pins = new Map();
    this.shown.clear();
    this.collapsed = new Set(
      [...this.byId].filter(([, d]) => d.collapsed).map(([id]) => id),
    );
    this.order = [];
    this.setDefs(this.defs);
    this.host.changed();
  }

  /** One `column-state-change` per burst of changes. */
  stateChanged(): void {
    clearTimeout(this.stateTimer);
    this.stateTimer = setTimeout(
      () => this.host.emit('column-state-change', this.getState()),
      60,
    );
  }

  dispose(): void {
    clearTimeout(this.stateTimer);
  }
}

/** Prefix sums of row heights: exact offsets and a binary search by offset. */
export class TreeRowHeights {
  private prefix: number[] = [0];
  constructor(heights: readonly number[] = []) {
    this.reset(heights);
  }
  reset(heights: readonly number[]): void {
    const p = new Array<number>(heights.length + 1);
    p[0] = 0;
    for (let i = 0; i < heights.length; i++) p[i + 1] = p[i]! + heights[i]!;
    this.prefix = p;
  }
  get count(): number {
    return this.prefix.length - 1;
  }
  get total(): number {
    return this.prefix[this.prefix.length - 1]!;
  }
  offset(index: number): number {
    return this.prefix[Math.max(0, Math.min(index, this.count))]!;
  }
  heightOf(index: number): number {
    return this.prefix[index + 1]! - this.prefix[index]!;
  }
  /** The row that contains a vertical offset. */
  indexAt(y: number): number {
    let lo = 0;
    let hi = this.count - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.prefix[mid]! <= y) lo = mid;
      else hi = mid - 1;
    }
    return Math.max(0, lo);
  }
}

export type { TreeColumnTypeName, TreePinSide, TreePinInput, TreeCellContext, TreeHeaderContext, TreeFooterContext, TreeColumnDef, TreeColumnType } from './tree-columns-types.js';

export type { TreeDensity } from './tree-columns-registry.js';

export { registerTreeColumnType, resetTreeColumnTypes, treeDensityPresets, registerTreeDensity, treeDensity } from './tree-columns-registry.js';

export type { TreeLeaf, TreeGroupCell, TreeColumnsHost, TreeColumnState } from './tree-columns-state-types.js';
