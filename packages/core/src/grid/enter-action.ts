export type EnterAction = 'edit' | 'move' | 'none';
export type EnterDirection = 'down' | 'up' | 'right' | 'left';
export type EnterBoundary = 'stay' | 'wrap' | 'exit';

export interface EnterState {
  readonly editing: boolean;
  readonly writable: boolean;
  readonly composing?: boolean;
  readonly nestedControl?: boolean;
  /** Result of validating the editor value. */
  readonly valid?: boolean;
  readonly row: number;
  readonly col: number;
  readonly rows: number;
  readonly cols: number;
}

export interface EnterOptions {
  readonly action?: EnterAction;
  readonly direction?: EnterDirection;
  readonly boundary?: EnterBoundary;
}

export interface EnterResult {
  readonly type:
    'open-editor' | 'commit' | 'keep-editor' | 'move' | 'exit' | 'ignore';
  readonly row: number;
  readonly col: number;
}

const step: Record<EnterDirection, [number, number]> = {
  down: [1, 0],
  up: [-1, 0],
  right: [0, 1],
  left: [0, -1],
};

/** Decides what Enter does for the current interaction state. */
export function resolveEnter(
  state: EnterState,
  options: EnterOptions = {},
): EnterResult {
  const at = { row: state.row, col: state.col };
  if (state.composing || state.nestedControl) return { type: 'ignore', ...at };
  const action = options.action ?? 'edit';
  if (state.editing) {
    if (state.valid === false) return { type: 'keep-editor', ...at };
    return { type: 'commit', ...moveFrom(state, options) };
  }
  if (action === 'edit' && state.writable)
    return { type: 'open-editor', ...at };
  if (action === 'none') return { type: 'ignore', ...at };
  const to = moveFrom(state, options);
  if (
    to.row === state.row &&
    to.col === state.col &&
    (options.boundary ?? 'stay') === 'exit'
  )
    return { type: 'exit', ...at };
  return { type: 'move', ...to };
}

function moveFrom(
  state: EnterState,
  options: EnterOptions,
): { row: number; col: number } {
  const [dr, dc] = step[options.direction ?? 'down'];
  let row = state.row + dr;
  let col = state.col + dc;
  const outside = row < 0 || row >= state.rows || col < 0 || col >= state.cols;
  if (!outside) return { row, col };
  if ((options.boundary ?? 'stay') === 'wrap') {
    row = (row + state.rows) % state.rows;
    col = (col + state.cols) % state.cols;
    return { row, col };
  }
  return { row: state.row, col: state.col };
}
