/** How two tasks depend on each other: finish/start of the first to start/finish of the second. */
export type GanttLinkType = 'FS' | 'SS' | 'FF' | 'SF';

export type GanttTaskType = 'task' | 'milestone' | 'summary';

/** A task as the application gives it. Dates are `YYYY-MM-DD`; `end` is the last day worked. */
export interface GanttTask {
  id: string;
  name: string;
  start?: string | Date;
  end?: string | Date;
  /** Working days; used when there is no `end`. 0 makes a milestone. */
  duration?: number;
  type?: GanttTaskType;
  parentId?: string | null;
  children?: readonly GanttTask[];
  /** Percent done, 0 to 100. A summary without it shows the weighted value of its tasks. */
  progress?: number;
  baselineStart?: string | Date;
  baselineEnd?: string | Date;
  category?: string;
  /** Bar colour; wins over the colour of the category. */
  color?: string;
  assignees?: readonly string[];
  /** `false` keeps a summary collapsed the first time it is shown. */
  expanded?: boolean;
  readonly?: boolean;
  [field: string]: unknown;
}

export interface GanttDependency {
  id?: string;
  /** Id of the predecessor. */
  from: string;
  /** Id of the successor. */
  to: string;
  /** Default `FS`. */
  type?: GanttLinkType;
  /** Working days of delay; negative values are lead time. */
  lag?: number;
}

/** Start day and exclusive end day, in days since 1970-01-01. */
export interface GanttSpan {
  start: number;
  end: number;
}
