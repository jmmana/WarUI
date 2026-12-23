import type { TreeNode } from './tree-model.js';
import type { TreeColumnDef } from './tree-columns.js';

export interface Params {
  min?: number;
  max?: number;
  step?: number;
  options?: readonly unknown[] | ((node: TreeNode) => readonly unknown[]);
  valueType?: 'iso' | 'date';
  outOfRange?: 'clamp' | 'reject';
  locale?: string;
  toggleOnClick?: boolean;
}

export interface EditorEnv {
  id: string;
  col: string;
  node: TreeNode;
  def: TreeColumnDef;
  label: string;
  raw: unknown;
  invalid: boolean;
  onInput: (e: Event) => void;
  par: Params;
}


export type Parse = { value: unknown } | { error: string };


export const INPUT = 'input,select,textarea,[data-editor]';
