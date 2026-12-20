import type { TreeTemplateContext } from './tree-intl.js';
import type { TemplateResult } from 'lit';
import type { TreeNode } from './tree-model.js';

export interface TreeToggleContext extends Partial<TreeTemplateContext> {
  readonly row: unknown;
  readonly level: number;
  readonly expanded: boolean;
  readonly loading: boolean;
  readonly error: boolean;
  toggle(): void;
}

export type TreeToggleIcon =
  string | ((context: TreeToggleContext) => TemplateResult | string | Node);

export interface TreeBulkResult {
  truncated?: boolean;
  cancelled?: boolean;
  loaded: number;
  failed: number;
}

export interface TreeStorageAdapter {
  load(): unknown;
  save(state: unknown): unknown;
}


/** Properties the expansion controller adds to the element. */
export interface TreeExpansionProps {
  expandTrigger?: 'icon' | 'rowClick' | 'rowDoubleClick';
  subtreeToggleModifier?: 'alt' | 'shift' | 'ctrl' | 'meta';
  treeKeyBindings?: Record<string, string | string[]>;
  indentGuides?: boolean;
  indentGuideHighlight?: boolean;
  connectorLines?: boolean;
  connectorStyle?: 'solid' | 'dashed';
  toggleIcons?: {
    expanded?: TreeToggleIcon;
    collapsed?: TreeToggleIcon;
    loading?: TreeToggleIcon;
  };
  toggleTemplate?: (context: TreeToggleContext) => TemplateResult | string;
  toggleRotate?: boolean;
  treeColumnFallback?: 'firstVisible' | 'none';
  leafToggleSpacer?: boolean;
  levelClassPrefix?: string;
  loadingRowTemplate?: (node: TreeNode) => TemplateResult | string;
  errorRowTemplate?: (node: TreeNode, retry: () => void) => TemplateResult;
  skeletonRows?: number;
  autoRetry?: boolean | { maxAttempts?: number; backoffMs?: number };
  expansionPersistence?: {
    key: string;
    storage?: 'local' | 'session';
    adapter?: TreeStorageAdapter;
    restoreLazy?: boolean;
  };
  expandAnimation?: {
    duration?: number;
    easing?: string;
    maxAnimatedRows?: number;
  };
  respectReducedMotion?: boolean;
  focusMode?: 'row' | 'cell';
}


export const DEFAULT_KEYS: Record<string, string[]> = {
  expandSubtree: ['Shift+ArrowRight', '*'],
  collapseSubtree: ['Shift+ArrowLeft'],
};

export const INTERACTIVE =
  'a, button, input, select, textarea, label, [contenteditable], [data-interactive]';
