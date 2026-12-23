import type { WarTreeGrid } from './war-tree-grid.js';
import { TreeApiState } from './tree-api-state.js';
import { devWarn } from '../../base/dev-warn.js';
import type { TreeApiProps, ApiNode } from './tree-api-types.js';

/** Wiring, node views and the api-call flag of the imperative handle. */
export abstract class TreeApiBase {
  constructor(
    protected readonly grid: WarTreeGrid,
    protected readonly state: TreeApiState,
  ) {}


  /** False after the grid left the document; calls then warn and do nothing. */
  protected live(method: string): boolean {
    if (this.grid.isConnected) return true;
    devWarn(
      'war-tree-grid',
      `api.${method}() called after the grid was destroyed; ignored`,
      true,
    );
    return false;
  }


  protected get g(): WarTreeGrid & TreeApiProps {
    return this.grid;
  }

  /** A frozen view of a node. */
  view(node: {
    id: string;
    row: unknown;
    level: number;
    parent?: { id: string };
  }): ApiNode {
    const visible = this.grid.getRows().findIndex((r) => r.key === node.id);
    return Object.freeze({
      key: node.id,
      data: node.row,
      level: node.level,
      isLeaf: this.grid.isLeafNode(node.id),
      visibleIndex: visible,
      parentKey: node.parent?.id,
    });
  }


  // ----------------------------------------------------------------- events
  protected wrappers = new Map<string, Map<unknown, EventListener>>();

  protected fromApi = 0;

  apiCall<T>(fn: () => T): T {
    this.fromApi++;
    try {
      return fn();
    } finally {
      queueMicrotask(() => void this.fromApi--);
    }
  }

  get inApiCall(): boolean {
    return this.fromApi > 0;
  }


  // ------------------------------------------------------ scroll and focus
  protected scrollToken = 0;

  /** Smooth scrolling is dropped when the user prefers reduced motion. */
  protected behavior(
    asked: 'instant' | 'smooth' | undefined,
  ): 'instant' | 'smooth' {
    const motion = this.grid.a11y.effectiveScrollBehavior();
    return (asked ?? (motion === 'smooth' ? 'smooth' : 'instant')) ===
      'smooth' && motion === 'smooth'
      ? 'smooth'
      : 'instant';
  }
}
