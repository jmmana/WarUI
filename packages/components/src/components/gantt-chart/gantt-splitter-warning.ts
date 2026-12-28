/** The warning about a `splitterPosition` that cannot be used. */
import { devWarn } from '../../base/dev-warn.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const warned = new WeakMap<WarGanttChart, number>();

/** Says once that `splitterPosition` cannot be used as it is. */
export function handleBadPosition(host: WarGanttChart, inner: number): void {
  const at = host.splitterPosition;
  const { gridMinWidth: low = 0, gridMaxWidth: high = Infinity } =
    host.layout ?? {};
  const isPercent = host.splitterUnit !== 'px';
  // Pixels past the chart are out of range too, once it is drawn.
  const frame = isPercent ? null : host.renderRoot.querySelector('.frame');
  const most = Math.min(high, frame?.clientWidth || Infinity);
  const width = isPercent ? (inner * at) / 100 : at;
  const isBad =
    Number.isNaN(at) ||
    at < 0 ||
    (isPercent && at > 100) ||
    (at > 0 && (width < low - 1 || width > most + 1));
  if (!isBad || Object.is(warned.get(host), at)) return;
  warned.set(host, at);
  devWarn(
    'war-gantt-chart',
    `splitterPosition ${at}${host.splitterUnit} is out of range; it was clamped.`,
  );
}
