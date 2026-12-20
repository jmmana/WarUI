import type { WarTreeGrid } from './war-tree-grid.js';

export type GridActionType =
  | 'expand'
  | 'collapse'
  | 'select'
  | 'sort'
  | 'edit-start'
  | 'edit'
  | 'transaction';


export interface GridAction {
  type: GridActionType;
  payload: unknown;
  source: string;
}

export interface MiddlewareContext {
  getState: WarTreeGrid['getState'];
  /** Blocks the action with a reason that is announced. */
  block(reason?: string): false;
}

export type Middleware = (
  action: GridAction,
  next: (action?: GridAction) => boolean | Promise<boolean>,
  ctx: MiddlewareContext,
) => boolean | void | Promise<boolean | void>;


export const KIND: Record<string, GridActionType> = {
  expand: 'expand',
  collapse: 'collapse',
  select: 'select',
  sortChange: 'sort',
  editStart: 'edit-start',
  editCommit: 'edit',
};


export interface ChainState {
  called: boolean;
  result: boolean | Promise<boolean>;
}


export interface Step {
  before: ReturnType<WarTreeGrid['getState']>;
  after?: ReturnType<WarTreeGrid['getState']>;
  edits: {
    id: string;
    col: string;
    detail: { oldValue?: unknown; newValue?: unknown };
  }[];
}
