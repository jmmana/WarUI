import { TreeNode } from './tree-model.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import type { TreeServerProps, TreePagedSource } from './tree-server-types.js';

/** State, source access and cleanup of the server data controller. */
export abstract class TreeServerBase {
  protected seq = 0;

  loading = false;

  loadError: unknown;

  requests: { kind: string; start: number; end: number }[] = [];

  protected abort: AbortController | undefined;

  protected blocks = new Map<number, TreeNode[]>();

  protected pendingBlocks = new Set<number>();

  protected blockTimer: ReturnType<typeof setTimeout> | undefined;

  protected infiniteTotal: number | undefined;

  protected lastKey = '';

  protected nodeCache = new Map<string, TreeNode>();

  protected inflightMore = new Set<string>();

  protected frames: number[] = [];

  protected renderStart = 0;

  protected firstRender = 0;

  protected worker: Worker | undefined;

  protected taskSeq = 0;

  protected workerWarned = false;


  constructor(protected readonly grid: WarTreeGrid) {}

  protected get g(): WarTreeGrid & TreeServerProps {
    return this.grid;
  }

  protected fire(name: string, detail: unknown): void {
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable: false });
  }

  protected get source(): TreePagedSource | undefined {
    return this.grid.dataSource as TreePagedSource | undefined;
  }

  get serverPaged(): boolean {
    return this.g.rowModelType === 'serverPaged' && !!this.source?.getRoots;
  }

  get infinite(): boolean {
    return this.g.rowModelType === 'infinite' && !!this.source?.getBlock;
  }

  dispose(): void {
    clearTimeout(this.blockTimer);
    this.abort?.abort();
    this.worker?.terminate();
  }


  // --------------------------------------------------------------- infinite

  protected blockSize(): number {
    return Math.max(1, this.g.blockSize ?? 100);
  }
}
