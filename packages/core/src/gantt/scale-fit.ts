/** The scale and zoom that fit a project, needed once one is asked for. */
import { DAY_WIDTH, GANTT_SCALES, type GanttScale } from './scale.js';

/** The finest scale and the zoom that show `days` days in `width` pixels. */
export function fitScale(
  days: number,
  width: number,
): { scale: GanttScale; zoom: number } {
  const perDay = width / Math.max(1, days);
  const scale =
    GANTT_SCALES.find((item) => perDay >= DAY_WIDTH[item] * 0.6) ?? 'quarter';
  return { scale, zoom: clampZoom(perDay / DAY_WIDTH[scale]) };
}

/** Keeps a zoom factor in its range. */
export function clampZoom(zoom: number): number {
  return Math.max(0.2, Math.min(4, Number(zoom) || 1));
}
