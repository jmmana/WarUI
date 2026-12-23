import type { TreeExpandSource, TreeNode, TreeRow } from './tree-model.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { devWarn } from '../../base/dev-warn.js';
import { DEFAULT_KEYS } from './tree-expansion-types.js';

/** State, lookups and cleanup of the expansion controller. */
export abstract class TreeExpansionBase {
  protected abstract scheduleSave(): void;
  protected abstract restorePendingLazy(): void;
  abstract focusRow(key: string, field?: string): void;
  abstract toggle(id: string, source: TreeExpandSource): void;
  protected focusId: string | undefined;

  protected focusChain: string[] = [];

  focusField: string | undefined;

  protected rows: TreeRow[] = [];

  protected previousKeys = new Set<string>();

  protected enter = new Set<string>();

  protected animateNext = false;

  protected enterTimer: ReturnType<typeof setTimeout> | undefined;

  protected saveTimer: ReturnType<typeof setTimeout> | undefined;

  protected persistWarned = false;

  protected persistStarted = false;

  protected pendingLazy = new Set<string>();

  protected revealToken = 0;

  protected revealReject: ((e: unknown) => void) | undefined;

  protected highlighted: string | undefined;

  protected bulk: { cancelled: boolean; inflight: Set<string> } | undefined;

  protected listeners: [string, EventListener][] = [];

  hadFocus = false;


  constructor(protected readonly grid: WarTreeGrid) {
    Object.assign(grid, {
      expandTrigger: 'icon',
      subtreeToggleModifier: 'alt',
      treeColumnFallback: 'firstVisible',
      leafToggleSpacer: true,
      levelClassPrefix: 'war-tree-level-',
      respectReducedMotion: true,
      focusMode: 'row',
      connectorStyle: 'solid',
      skeletonRows: 0,
    });
    const on = (name: string, fn: EventListener) => {
      grid.addEventListener(name, fn);
      this.listeners.push([name, fn]);
    };
    on('war-expansion-state-change', () => this.scheduleSave());
    on('war-row-expand', () => (this.animateNext = true));
    on('war-children-loaded', () => this.restorePendingLazy());
    on('war-expansion-state-change', (e) => {
      const d = (e as CustomEvent<{ reason: string }>).detail;
      if (['expandAll', 'subtree', 'expand'].includes(d.reason))
        this.animateNext = true;
    });
  }


  dispose(): void {
    clearTimeout(this.saveTimer);
    clearTimeout(this.enterTimer);
    if (this.bulk) this.bulk.cancelled = true;
    for (const [name, fn] of this.listeners)
      this.grid.removeEventListener(name, fn);
    this.listeners = [];
  }


  /** The column that draws indentation and the toggle. */
  treeField(
    shown: readonly string[],
    all: readonly string[],
    wanted?: string,
  ): string {
    if (!wanted || !all.includes(wanted)) return shown[0] ?? '';
    if (shown.includes(wanted)) return wanted;
    if (this.grid.treeColumnFallback === 'none') {
      if (!this.warnedHidden) {
        this.warnedHidden = true;
        devWarn(
          'war-tree-grid',
          `tree column "${wanted}" is hidden; no tree is drawn.`,
          true,
        );
      }
      return '';
    }
    return shown[0] ?? '';
  }

  protected warnedHidden = false;


  // ----------------------------------------------------------- pointer

  protected rowOf(event: Event): HTMLElement | null {
    return (
      (event.target as HTMLElement).closest?.<HTMLElement>('.row[data-key]') ??
      null
    );
  }


  // ---------------------------------------------------------- keyboard

  protected bound(action: string): string[] {
    const custom = this.grid.treeKeyBindings?.[action];
    if (custom !== undefined) return Array.isArray(custom) ? custom : [custom];
    return DEFAULT_KEYS[action] ?? [];
  }


  // --------------------------------------------------------- bulk / subtree

  protected parentsOf(start: TreeNode | undefined, maxDepth: number): string[] {
    const model = this.grid.model;
    const ids: string[] = [];
    const base = start?.level ?? 0;
    const visit = (n: TreeNode): boolean => {
      // A start node counts as depth 0 (a whole-tree call as depth 1).
      if (
        n.level - base < maxDepth + (start ? 1 : 0) &&
        !model.isLeafNode(n) &&
        !model.isLazy(n)
      )
        ids.push(n.id);
      return true;
    };
    if (start) model.walkSubtree(start, visit);
    else model.forEachNode((n) => void visit(n));
    return ids;
  }


  reducedMotion(): boolean {
    return (
      this.grid.respectReducedMotion !== false &&
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }
}
