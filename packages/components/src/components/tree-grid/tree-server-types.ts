import type { TemplateResult } from 'lit';
import { TreeNode } from './tree-model.js';

export interface TreeServerParams {
  startRow: number;
  endRow: number;
  sortModel: readonly unknown[];
  filterModel: unknown;
  signal: AbortSignal;
  parent?: unknown;
  parentId?: string;
  infiniteSource?: 'roots' | 'flat';
  expandedIds?: string[];
}

export interface TreeServerResult {
  rows: readonly unknown[];
  totalCount?: number;
}

export interface TreePagedSource {
  getRoots?(params: TreeServerParams): Promise<TreeServerResult>;
  getChildren?(params: TreeServerParams): Promise<TreeServerResult>;
  getBlock?(params: TreeServerParams): Promise<TreeServerResult>;
  getNodePath?(id: string): Promise<readonly string[]>;
}

export interface TreeWorkerOptions {
  enabled?: boolean;
  url?: string | URL;
  transferMode?: 'structured' | 'transferable';
  fallbackToMainThread?: boolean;
}

export interface TreePerfMetrics {
  nodes: number;
  domNodes: number;
  firstRenderMs: number;
  frameP50: number;
  frameP95: number;
  frames: number;
  heapBytes: number | undefined;
  heapBytesPerNode: number | undefined;
  flattenMs: number;
}

export interface TreeBenchmarkBudget {
  firstRenderMs: number;
  frameP95: number;
  bytesPerNode: number;
  domNodes: number;
}


export interface TreeServerProps {
  rowModelType?: 'client' | 'serverPaged' | 'infinite';
  totalRootCount?: number;
  loadingRowRenderer?: () => TemplateResult;
  childLoadMode?: 'button' | 'auto';
  blockSize?: number;
  maxBlocksInCache?: number;
  infiniteSource?: 'roots' | 'flat';
  infiniteDebounceMs?: number;
  worker?: TreeWorkerOptions;
  perfOverlay?: boolean;
  benchmarkPreset?: string;
}


export const TREE_BUDGETS: TreeBenchmarkBudget = {
  firstRenderMs: 300,
  frameP95: 16.7,
  bytesPerNode: 250,
  domNodes: 3000,
};

export const TREE_BENCHMARK_PRESETS: Record<
  string,
  { roots: number; kids: number; columns: number }
> = {
  '100k flat': { roots: 100000, kids: 0, columns: 2 },
  '100k deep': { roots: 100, kids: 1000, columns: 2 },
  '1M lazy': { roots: 1000, kids: 0, columns: 2 },
  '50 cols x 100k': { roots: 100000, kids: 0, columns: 50 },
};


export const PLACEHOLDER = new TreeNode('#placeholder', undefined);
