import type {
  GanttDependency,
  GanttTask,
} from '@warlockcode/warui-core/gantt/types';

export type {
  GanttDependency as WarGanttDependency,
  GanttLinkType as WarGanttLinkType,
  GanttTask as WarGanttTask,
} from '@warlockcode/warui-core/gantt/types';
export type { GanttScale as WarGanttScale } from '@warlockcode/warui-core/gantt/scale';
export type * from './gantt-option-types.js';
export type * from './gantt-a11y-types.js';
export type * from './gantt-view-types.js';

/** `split` shows the table and the timeline; `text` is a plain table of every task. */
export type WarGanttView = 'split' | 'table' | 'timeline' | 'text';

/** A dependency under the names `source` and `target`, as `links` takes it. */
export interface WarGanttLink extends Pick<
  GanttDependency,
  'id' | 'type' | 'lag' | 'lagUnit'
> {
  /** Id of the predecessor. */
  source: string;
  /** Id of the successor. */
  target: string;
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
