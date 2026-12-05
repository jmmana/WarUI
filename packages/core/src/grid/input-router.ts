import type { GridApi } from './create-grid.js';
import type { GridEnvironment, GridEventTarget } from './grid-environment.js';

/** Attribute a renderer puts on the grid root so delegated input can be scoped to its instance. */
export const INSTANCE_ATTRIBUTE = 'data-war-grid-instance';

/** An element or other event target that input is routed through. */
export type InputTarget = GridEventTarget &
  Partial<Pick<Element, 'releasePointerCapture' | 'hasPointerCapture'>>;

export interface InputRoutingOptions<TRow extends object> {
  /** Where keyboard and pointer input is observed. Handlers are bound only while this is set. */
  readonly inputTarget?: InputTarget | undefined;
  /** Called after the target is replaced (including set to or from undefined). */
  readonly onInputTargetChange?: (
    next: InputTarget | undefined,
    previous: InputTarget | undefined,
  ) => void;
  /** Must match the grid's `getRowId`. Defaults to the row position. */
  readonly getRowId?: (
    row: TRow,
    index: number,
  ) => string | number | bigint | boolean;
}

export interface InputRouter {
  getInputTarget(): InputTarget | undefined;
  /** Rebinds to a new target (or unbinds with undefined). The focused cell is unaffected. */
  setInputTarget(target: InputTarget | undefined): void;
  isBound(): boolean;
  isPointerActive(): boolean;
  dispose(): void;
}

interface RoutedEvent {
  readonly key?: string;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
  readonly altKey?: boolean;
  readonly isComposing?: boolean;
  readonly defaultPrevented?: boolean;
  readonly pointerId?: number;
  composedPath?(): readonly unknown[];
  preventDefault?(): void;
}

const ownerOf = (event: RoutedEvent): string | undefined => {
  const path = event.composedPath?.() ?? [];
  for (const node of path) {
    const value = (node as Element | undefined)?.getAttribute?.(
      INSTANCE_ATTRIBUTE,
    );
    if (value) return value;
  }
  return undefined;
};

/**
 * Routes grid input through an explicit event target. Handlers exist only while
 * a target is set, ignore events that belong to another grid instance, and are
 * released on dispose so a later dispatch invokes nothing.
 */
export function createInputRouter<TRow extends object>(
  grid: GridApi<TRow>,
  environment: GridEnvironment,
  options: InputRoutingOptions<TRow> = {},
): InputRouter {
  let target: InputTarget | undefined;
  let releases: (() => void)[] = [];
  let pointer: number | undefined;
  let disposed = false;

  const own = (event: RoutedEvent): boolean => {
    const owner = ownerOf(event);
    return owner === undefined || owner === grid.getInstanceId();
  };

  const move = (rowDelta: number, columnDelta: number) => {
    const current = grid.getFocusedCell() ?? grid.focusGrid();
    if (!current) return;
    const rows = grid.getVisibleRows();
    const positions = new Map<TRow, number>();
    grid.getState().rows.forEach((row, index) => {
      if (!positions.has(row)) positions.set(row, index);
    });
    const idOf = (row: TRow) => {
      const position = positions.get(row) ?? -1;
      return String(
        options.getRowId ? options.getRowId(row, position) : position,
      );
    };
    const ids = rows.map((row) => idOf(row));
    const columns = grid
      .getColumns()
      .filter((column) => column.hidden !== true)
      .map((column) => column.id);
    const row = ids.indexOf(current.rowId);
    const column = columns.indexOf(current.columnId);
    if (row < 0 || column < 0) return;
    const nextRow = Math.min(ids.length - 1, Math.max(0, row + rowDelta));
    const nextColumn = Math.min(
      columns.length - 1,
      Math.max(0, column + columnDelta),
    );
    const rowId = ids[nextRow];
    const columnId = columns[nextColumn];
    if (rowId !== undefined && columnId !== undefined)
      grid.focusCell(rowId, columnId);
  };

  const onKeyDown = (event: RoutedEvent) => {
    if (disposed || event.defaultPrevented || !own(event)) return;
    if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing)
      return;
    const deltas: Record<string, readonly [number, number]> = {
      ArrowDown: [1, 0],
      ArrowUp: [-1, 0],
      ArrowRight: [0, 1],
      ArrowLeft: [0, -1],
    };
    const delta = event.key === undefined ? undefined : deltas[event.key];
    if (!delta) return;
    event.preventDefault?.();
    move(delta[0], delta[1]);
  };
  const onPointerDown = (event: RoutedEvent) => {
    if (!disposed && own(event)) pointer = event.pointerId ?? -1;
  };
  const onPointerEnd = () => {
    pointer = undefined;
  };

  const unbind = () => {
    for (const release of releases) release();
    releases = [];
  };
  const bind = (next: InputTarget) => {
    releases = [
      environment.acquireListener<RoutedEvent>(next, 'keydown', onKeyDown),
      environment.acquireListener<RoutedEvent>(
        next,
        'pointerdown',
        onPointerDown,
      ),
      environment.acquireListener(next, 'pointerup', onPointerEnd),
      environment.acquireListener(next, 'pointercancel', onPointerEnd),
    ];
  };

  const set = (next: InputTarget | undefined) => {
    if (disposed || next === target) return;
    const previous = target;
    // A pointer sequence that started on the old target ends cleanly: release capture, drop state.
    if (previous && pointer !== undefined && pointer >= 0) {
      try {
        if (previous.hasPointerCapture?.(pointer))
          previous.releasePointerCapture?.(pointer);
      } catch {
        // Capture may already be gone.
      }
    }
    pointer = undefined;
    unbind();
    target = next;
    if (next) bind(next);
    options.onInputTargetChange?.(next, previous);
  };

  if (options.inputTarget) {
    target = options.inputTarget;
    bind(target);
  }

  return {
    getInputTarget: () => target,
    setInputTarget: set,
    isBound: () => releases.length > 0,
    isPointerActive: () => pointer !== undefined,
    dispose() {
      if (disposed) return;
      unbind();
      target = undefined;
      pointer = undefined;
      disposed = true;
    },
  };
}
