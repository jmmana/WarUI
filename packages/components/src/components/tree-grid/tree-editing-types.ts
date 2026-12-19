import type { TreeNode } from './tree-model.js';
import type { TreeColumnDef } from './tree-columns.js';

export type TreeEditMode = 'none' | 'cell' | 'row' | 'batch';

export type TreeEditorType =
  'text' | 'number' | 'date' | 'select' | 'checkbox' | 'custom';


export interface TreeEditorContext {
  value: unknown;
  node: TreeNode;
  column: TreeColumnDef;
  row: unknown;
  setValue(value: unknown): void;
  commit(): void;
  cancel(): void;
  focus(): void;
}


export interface TreeEditPath {
  id: string;
  path: string[];
  field?: string;
  oldValue?: unknown;
  newValue?: unknown;
  mode: TreeEditMode;
}


export interface TreeValidationIssue {
  id: string;
  path: string[];
  field?: string;
  message: string;
  severity: 'error' | 'warning';
  kind: 'invalid' | 'unavailable';
  scope: 'cell' | 'row';
}


export interface TreeValidatorContext {
  node: TreeNode;
  row: unknown;
  column: TreeColumnDef;
  field: string;
  signal: AbortSignal;
}

export type TreeValidatorResult =
  | string
  | boolean
  | null
  | undefined
  | { message: string; severity?: 'error' | 'warning' };

export type TreeValidator = (
  value: unknown,
  context: TreeValidatorContext,
) => TreeValidatorResult;

export type TreeAsyncValidator = (
  value: unknown,
  context: TreeValidatorContext,
) => Promise<TreeValidatorResult>;

export type TreeStructureValidator = (
  node: TreeNode,
  context: { parent: TreeNode | undefined; children: TreeNode[] },
) => TreeValidatorResult;


export interface TreeChange {
  id: string;
  field: string;
  oldValue: unknown;
  newValue: unknown;
}

export interface TreeChangeSet {
  added: { id: string; parentId: string | null }[];
  updated: (TreeChange & { parentId: string | null })[];
  deleted: { id: string; parentId: string | null }[];
}


export interface TreeUndoRedoOptions {
  enabled?: boolean;
  limit?: number;
}

export interface TreeClipboardOptions {
  copy?: boolean;
  paste?: boolean;
  includeDescendants?: boolean;
  indentFormat?: 'spaces' | 'tabs';
  includeHeaders?: boolean;
  formats?: readonly ('text' | 'json' | 'tsv')[];
  pasteMode?: 'children' | 'siblings' | 'overwrite';
  parseHierarchy?: boolean;
  indentDetection?: boolean;
}


export interface TreeEditingProps {
  editMode?: TreeEditMode;
  editTriggers?: readonly ('click' | 'dblclick' | 'f2' | 'enter')[];
  commitOnBlur?: boolean;
  startEditOnType?: boolean;
  enterNavigation?: 'down' | 'right' | 'stay';
  tabNavigation?: boolean;
  skipReadOnlyOnTab?: boolean;
  wrapTab?: boolean;
  rowEditActions?: boolean;
  commitOnRowBlur?: boolean;
  allowMultipleRowEdits?: boolean;
  validationMode?: 'commit' | 'input';
  errorDisplay?: 'inline' | 'tooltip' | 'none';
  blockCommitOnError?: boolean;
  asyncValidationDebounce?: number;
  commitWhilePending?: boolean;
  rowValidators?: readonly TreeStructureValidator[];
  treeValidators?: readonly TreeStructureValidator[];
  revalidateAncestors?: boolean;
  validationSummary?: boolean;
  trackChanges?: boolean;
  dirtyIndicator?: 'cell' | 'row' | 'none';
  dirtyPropagation?: boolean;
  highlightPending?: boolean;
  batchToolbar?: boolean;
  undoRedo?: TreeUndoRedoOptions;
  newNodeFactory?: (parent: TreeNode | undefined) => Record<string, unknown>;
  childInsertPosition?: 'first' | 'last';
  autoExpandOnAdd?: boolean;
  editOnAdd?: boolean;
  allowRootInsert?: boolean;
  confirmDelete?:
    boolean | ((message: string, ids: string[]) => boolean | Promise<boolean>);
  deleteFocusTarget?: 'next' | 'previous' | 'parent';
  deleteReporting?: 'all' | 'root';
  isCellEditable?: (node: TreeNode, column: TreeColumnDef) => boolean;
  canAddChild?: (node: TreeNode) => boolean;
  canAddSibling?: (node: TreeNode) => boolean;
  canDelete?: (node: TreeNode) => boolean;
  permissionInheritance?: boolean;
  readOnlyField?: string;
  clipboard?: TreeClipboardOptions;
  pasteInvalidPolicy?: 'abort' | 'skip';
  persistMode?: 'manual' | 'auto';
  optimisticUpdates?: boolean;
  saveOperation?: (operation: TreeSaveOperation) => Promise<unknown>;
}


export interface TreeSaveOperation {
  opId: number;
  type: 'update' | 'add' | 'delete';
  id: string;
  parentId: string | null;
  changes?: TreeChange[];
  data?: unknown;
}


export interface Entry {
  undo(): void;
  redo(): void;
}
