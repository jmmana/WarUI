/** What a pointer gesture of the calendar remembers while it lasts. */
import type { EventApi } from './events.js';
import type { EditChange } from './extra-options.js';

/** A cell of the grid and the time it stands for. */
export interface CellInfo {
  readonly element: HTMLElement;
  readonly date: string;
  readonly minutes: number | null;
}

/** A move or resize of an event under way. */
export interface DragState {
  readonly pointerId: number;
  readonly element: HTMLElement;
  readonly event: EventApi;
  readonly kind: EditChange['kind'];
  readonly startX: number;
  readonly startY: number;
  readonly downDate: string;
  dragging: boolean;
  days: number;
  minutes: number;
  target: HTMLElement | null;
  ghost: HTMLElement | null;
  copy: boolean;
}

/** A range being selected. */
export interface SelectState {
  readonly anchor: CellInfo;
  readonly startX: number;
  readonly startY: number;
  moved: boolean;
  current: CellInfo;
}
