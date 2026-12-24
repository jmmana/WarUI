import type { KanbanHost } from './kanban-host.js';

/** Where dragged cards will land: before a card, or at the end of a column (and lane). */
export interface DropTarget {
  columnId: string;
  laneId: string | undefined;
  beforeId: string | null;
  /** True when the column limit does not allow the drop. */
  isBlocked?: boolean;
}

export interface EditingState {
  kind: 'card' | 'column' | 'new-card' | 'new-column';
  id: string;
  laneId?: string | undefined;
}

/** Transient view state of one board, shared by the render and the interaction features. */
export interface BoardUi {
  dragIds: readonly string[];
  target: DropTarget | undefined;
  editing: EditingState | undefined;
  /** Card that holds the single tab stop. */
  activeId: string | undefined;
  readonly collapsedLanes: Set<string>;
  readonly pending: Set<string>;
  readonly labels: Set<string>;
  readonly scroll: Map<string, number>;
  readonly heights: Map<string, number>;
  /** Measured height of each virtualized cell. */
  readonly viewports: Map<string, number>;
  /** Space between cards, as the styles set it. */
  gap: number;
  /** Mounted cards of each virtualized cell. */
  readonly ranges: Map<
    string,
    { columnId: string; startIndex: number; endIndex: number }
  >;
  /** Retries asked for each failed column. */
  readonly attempts: Map<string, number>;
}

const states = new WeakMap<KanbanHost, BoardUi>();

/** Returns the transient state of a board, creating it on first use. */
export function getBoardUi(host: KanbanHost): BoardUi {
  let ui = states.get(host);
  if (!ui) {
    ui = {
      dragIds: [],
      target: undefined,
      editing: undefined,
      activeId: undefined,
      collapsedLanes: new Set(),
      pending: new Set(),
      labels: new Set(),
      scroll: new Map(),
      heights: new Map(),
      viewports: new Map(),
      gap: 8,
      ranges: new Map(),
      attempts: new Map(),
    };
    states.set(host, ui);
  }
  return ui;
}
