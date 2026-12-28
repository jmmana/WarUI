import type {
  GanttDependency,
  GanttLinkType,
  GanttTask,
} from '@warlockcode/warui-core/gantt/types';

export type {
  GanttDependency as WarGanttDependency,
  GanttLinkType as WarGanttLinkType,
  GanttTask as WarGanttTask,
} from '@warlockcode/warui-core/gantt/types';
export type { WorkCalendarOptions as WarGanttCalendar } from '@warlockcode/warui-core/gantt/calendar';
export type { GanttScale as WarGanttScale } from '@warlockcode/warui-core/gantt/scale';
export type * from './gantt-option-types.js';
export type * from './gantt-a11y-types.js';
export type * from './gantt-view-types.js';

/** `split` shows the table and the timeline; `text` is a plain table of every task. */
export type WarGanttView = 'split' | 'table' | 'timeline' | 'text';

/** A dependency under the names `source` and `target`, as `links` takes it. */
export interface WarGanttLink extends Pick<
  GanttDependency,
  'id' | 'type' | 'lag' | 'lagUnit' | 'lagMode' | 'style'
> {
  /** Id of the predecessor. */
  source: string;
  /** Id of the successor. */
  target: string;
}

/** `validateLink`: `true` or nothing accepts; `false` or a reason refuses. */
export type WarGanttLinkRule = (
  source: GanttTask,
  target: GanttTask,
  type: GanttLinkType,
) => boolean | string | void;

/** What `onLinkValidate` is told about one checked link. */
export interface WarGanttLinkValidation {
  link: WarGanttLink;
  valid: boolean;
  /** Why it is refused. */
  reason?: string;
}

/** The keys of the link actions, as `l`, `Escape` or `Alt+ArrowDown`. */
export interface WarGanttLinkKeys {
  /** Starts a link from the focused task. */
  link: string;
  /** Makes it, at the focused task. */
  create: string;
  cancel: string;
  /** Selects the next or the previous link of the focused task. */
  next: string;
  previous: string;
  /** While linking: the link leaves from, or ends at, a start. */
  start: string;
  /** While linking: the link leaves from, or ends at, a finish. */
  finish: string;
}

/** What `updateLink()` can change. */
export type WarGanttLinkChanges = Pick<
  WarGanttLink,
  'type' | 'lag' | 'lagUnit' | 'lagMode' | 'style'
>;

/** A loop of the dependencies: each link starts at the task of its place. */
export interface WarGanttCycle {
  taskIds: string[];
  linkIds: string[];
}

/** What `validateDependencies()` found. */
export interface WarGanttValidation {
  cycles: WarGanttCycle[];
  /** True when there are more than 100 and the list stops there. */
  isTruncated: boolean;
}

/** What `parsePredecessors()` read, and the tokens it could not. */
export interface WarGanttPredecessorText {
  links: WarGanttLink[];
  errors: { token: string; reason: string }[];
}

export interface WarGanttLinkOptions {
  /** Changes the link even where a permission or `readonly` forbids it. */
  force?: boolean;
}

/** A column of the task table. */
export interface WarGanttColumn {
  /** `name`, `wbs`, `start`, `end`, `duration`, `progress`, `assignees`, `predecessors`, `slack` or any task field. */
  field: string;
  /** Header text; built-in fields have their own. */
  header?: string;
  /** Width in pixels. */
  width?: number;
  /** Stays in view while the table scrolls; only leading columns can. */
  frozen?: boolean;
  /** Long text goes on more lines and the row grows. */
  wrapText?: boolean;
  /** Name shared with the columns beside it, when `gridHeaderRows` is 2. */
  group?: string;
  type?: 'text' | 'date' | 'number' | 'percent';
  format?: (value: unknown, task: GanttTask) => string;
}

export type WarGanttChangeReason =
  'move' | 'resize-start' | 'resize-end' | 'progress' | 'rename' | 'field';

/** New dates of one task; `end` is the last day worked. */
export interface WarGanttDates {
  id: string;
  start: string;
  end: string;
}

/** Detail of `war-task-change`. */
export interface WarGanttTaskChangeDetail extends WarGanttDates {
  task: GanttTask;
  progress: number;
  reason: WarGanttChangeReason;
  /** The property changed, when `reason` is `field`. */
  field?: string;
  /** The values before the change. */
  previous: { start: string; end: string; progress: number };
  /** Successors that automatic scheduling moves with this change. */
  scheduled: WarGanttDates[];
  /** The task list as it will be after the change. */
  tasks: GanttTask[];
}

/** Detail of `war-dependency-add` and `war-dependency-remove`. */
export interface WarGanttChain {
  tasks: string[];
  links: string[];
}

export interface WarGanttLinkMetrics {
  renderMs: number;
  /** Connectors drawn and dependencies in all. */
  drawn: number;
  total: number;
}

export interface WarGanttLinkUpdate {
  old: WarGanttLink;
  new: WarGanttLink;
}

export interface WarGanttViolation {
  id: string;
  source: string;
  target: string;
  type: GanttLinkType;
  /** Working days the successor is early by. */
  days: number;
}

export interface WarGanttDependencyDetail {
  dependency: GanttDependency;
  /** The dependencies as they will be after the change. */
  dependencies: GanttDependency[];
}

/** Detail of `war-task-add`, `war-task-delete` and `war-task-move`. */
export interface WarGanttOutlineDetail {
  /** The task list as it will be after the change. */
  tasks: GanttTask[];
  /** The task added (`war-task-add`). */
  task?: GanttTask;
  /** The task moved (`war-task-move`). */
  id?: string;
  parentId?: string | null;
  /** Every task removed, children included (`war-task-delete`). */
  ids?: string[];
  dependencies?: GanttDependency[];
}

/** Detail of `war-history`. */
export interface WarGanttHistoryDetail {
  action: 'undo' | 'redo';
  tasks: GanttTask[];
  dependencies: GanttDependency[];
}
export type * from './gantt-layout-types.js';
