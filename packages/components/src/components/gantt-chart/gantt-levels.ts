/** The zoom ladder, from the widest view to the closest. */
import {
  DAY_WIDTH,
  type GanttScale,
} from '@warlockcode/warui-core/gantt/scale';
import { devWarn } from '../../base/dev-warn.js';
import type { WarGanttZoomLevel } from './gantt-option-types.js';

export type GanttTierUnit =
  'year' | 'quarter' | 'month' | 'week' | 'day' | '6h' | 'hour';

export interface GanttLevel {
  id: WarGanttZoomLevel;
  scale: GanttScale;
  dayWidth: number;
  upper: GanttTierUnit;
  lower: GanttTierUnit;
}

const createLevel = (
  id: WarGanttZoomLevel,
  scale: GanttScale,
  dayWidth: number,
): GanttLevel => {
  const [upper, lower] = id.split('/') as [GanttTierUnit, GanttTierUnit];
  return { id, scale, dayWidth, upper, lower };
};

export const ZOOM_LEVELS: readonly GanttLevel[] = [
  createLevel('year/quarter', 'quarter', DAY_WIDTH.quarter),
  createLevel('year/month', 'month', DAY_WIDTH.month),
  createLevel('month/week', 'week', DAY_WIDTH.week),
  createLevel('week/day', 'day', DAY_WIDTH.day),
  createLevel('day/6h', 'day', 128),
  createLevel('day/hour', 'day', 576),
];

const getLevelIndex = (id: string): number =>
  ZOOM_LEVELS.findIndex((item) => item.id === id);

/** The level whose day width is closest to the one shown. */
export function getClosestLevel(scale: GanttScale, zoom: number): GanttLevel {
  const width = (DAY_WIDTH[scale] ?? DAY_WIDTH.day) * (zoom || 1);
  const gap = (item: GanttLevel) => Math.abs(Math.log(item.dayWidth / width));
  return ZOOM_LEVELS.reduce((best, item) =>
    gap(item) < gap(best) ? item : best,
  );
}

/** First and last positions allowed; a minimum past the maximum is ignored. */
export function computeLevelLimits(min: string, max: string): [number, number] {
  const first = Math.max(0, getLevelIndex(min));
  const found = getLevelIndex(max);
  const last = found < 0 ? ZOOM_LEVELS.length - 1 : found;
  if (first <= last) return [first, last];
  devWarn('war-gantt-chart', `minZoomLevel "${min}" is past "${max}".`);
  return [0, ZOOM_LEVELS.length - 1];
}
