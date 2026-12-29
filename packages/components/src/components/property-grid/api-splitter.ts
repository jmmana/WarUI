/** The name column as a ratio or in pixels, between its limits (F03). */
import type { Core } from './api-core.js';
import type { WarPropertyApiState } from './api-types.js';

const getWidth = (core: Core): number =>
  core.scroller()?.parentElement?.clientWidth ?? 0;

/** Between the limits, which are in the unit of the value. */
function getBounded(
  { options }: Core,
  value: number,
  unit: 'ratio' | 'px',
): number {
  if (unit !== (options.splitterUnit ?? 'ratio')) return value;
  const { minSplitterWidth = 0, maxSplitterWidth = Infinity } = options;
  return Math.min(maxSplitterWidth, Math.max(minSplitterWidth, value));
}

/** The width now, in the unit asked for. */
export function getSplitter(
  core: Core,
): Pick<WarPropertyApiState, 'splitterWidth' | 'splitterUnit'> {
  const percent = core.grid.nameWidth;
  const width = getWidth(core);
  return core.options.splitterUnit === 'px' && width
    ? {
        splitterWidth: Math.round((percent * width) / 100),
        splitterUnit: 'px',
      }
    : { splitterWidth: percent, splitterUnit: 'ratio' };
}

/**
 * The percent for a saved width; nothing while pixels cannot be measured, as
 * in a hidden tab.
 */
export function getPercent(
  core: Core,
  {
    splitterWidth,
    splitterUnit = 'ratio',
  }: Pick<WarPropertyApiState, 'splitterWidth' | 'splitterUnit'>,
): number | undefined {
  if (!Number.isFinite(splitterWidth)) return undefined;
  const value = getBounded(core, splitterWidth!, splitterUnit);
  const width = getWidth(core);
  if (splitterUnit === 'ratio') {
    const wanted = core.options.splitterUnit === 'px' && width;
    return wanted
      ? (getBounded(core, (value * width) / 100, 'px') * 100) / width
      : value;
  }
  if (!width) return undefined;
  const percent = (value * 100) / width;
  return core.options.splitterUnit === 'px'
    ? percent
    : getBounded(core, percent, 'ratio');
}

/** Puts a width the user dragged past a limit back on it. */
export function applyLimits(core: Core): void {
  const percent = getPercent(core, getSplitter(core));
  if (percent === undefined) return;
  if (Math.abs(percent - core.grid.nameWidth) >= 1)
    core.grid.nameWidth = Math.round(percent);
}
