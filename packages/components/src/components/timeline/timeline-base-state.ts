import { type WarTimelineItem, type WarTimelineIssue, type WarTimelineEvent } from './timeline-core.js';
import { issues, items, eventLog } from './timeline-data.js';
import { getTimelineHost } from './timeline-host.js';
import { canUndo, canRedo } from './timeline-editing.js';
import { WarElement } from '../../base/war-element.js';

let ids = 0;

/** Holds the runtime state fields and read-only accessors of the timeline. */
export class TimelineStateBase extends WarElement {
  protected themed: string[] = [];

  protected readonly uid = `war-timeline-${++ids}`;

  protected items_: WarTimelineItem[] = [];

  protected issues_: WarTimelineIssue[] = [];

  protected log_: { type: string; detail: unknown }[] = [];

  protected past: WarTimelineEvent[][] = [];

  protected future: WarTimelineEvent[][] = [];

  protected cache = new Map<string, WarTimelineEvent[]>();

  protected fired = new Set<string>();

  protected reminderTimer: ReturnType<typeof setInterval> | undefined;

  protected renders = 0;

  protected renderTime = 0;

  protected drag:
    | {
        id: string;
        mode: 'move' | 'resize' | 'create' | 'range' | 'pan';
        x: number;
        y: number;
        from: number;
        delta: number;
        pointer: number;
      }
    | undefined;

  protected lastLocale = '';

  protected lastWindow = '';

  /** Events rejected or flagged while reading the data. */
  get issues(): readonly WarTimelineIssue[] { return issues(getTimelineHost(this)); }

  /** Normalised, filtered and ordered events. */
  get items(): readonly WarTimelineItem[] { return items(getTimelineHost(this)); }

  /** Interactions recorded since creation (kept in memory only). */
  get eventLog(): readonly { type: string; detail: unknown }[] { return eventLog(getTimelineHost(this)); }

  get canUndo(): boolean { return canUndo(getTimelineHost(this)); }

  get canRedo(): boolean { return canRedo(getTimelineHost(this)); }
}
