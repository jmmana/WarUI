import type { WarTimelineEvent } from './timeline-core.js';

export type WarTimelineOrientation = 'vertical' | 'horizontal';

export type WarTimelineCommand =
  | 'next'
  | 'previous'
  | 'first'
  | 'last'
  | 'select'
  | 'delete'
  | 'edit'
  | 'close'
  | 'menu'
  | 'zoom-in'
  | 'zoom-out';

export interface WarTimelineType {
  label?: string;
  color?: string;
}

export interface WarTimelineGroup {
  id: string;
  label?: string;
}

export interface WarTimelineBand {
  from: string;
  to: string;
  label?: string;
  color?: string;
}

export interface WarTimelinePreset {
  label: string;
  days: number;
}

export interface WarTimelineReminder {
  id: string;
  /** Minutes before the start. */
  before?: number;
}

export interface WarTimelineAdapter {
  toModel(row: unknown): WarTimelineEvent;
  fromModel?(event: WarTimelineEvent): unknown;
}

export interface WarTimelineChangeDetail {
  reason: string;
  id: string;
  events: WarTimelineEvent[];
}

export interface WarTimelineSelectDetail {
  id: string;
  selected: string[];
}
