/** Keeps the ticks of a value axis `minTickSpacing` pixels apart. */
import type { Domain } from '../line-chart-core-types.js';
import { getNiceStep } from '../line-chart-scale-math.js';
import type { WarLineChartYAxis } from '../line-chart-types.js';
import { getSteps } from './value-axis-steps.js';

/** The next nice step of a linear axis until the ticks are far enough apart. */
function applyWiderStep(
  domain: Domain,
  axis: WarLineChartYAxis,
  plotHeight: number,
): void {
  const spacing = axis.minTickSpacing!;
  const isNice = axis.nice !== false;
  const { min, max } = domain;
  for (let i = 0; i < 12; i++) {
    if ((plotHeight * domain.step) / (domain.max - domain.min) >= spacing)
      return;
    domain.step = getNiceStep(domain.step * 1.01);
    if (isNice) {
      domain.min = axis.min ?? Math.floor(min / domain.step) * domain.step;
      domain.max = axis.max ?? Math.ceil(max / domain.step) * domain.step;
    }
    domain.ticks = getSteps(domain.min, domain.max, domain.step);
  }
}

/** Leaves out the ticks too close to the one before, on the scales and lists a step cannot widen. */
function applyThinnedTicks(
  domain: Domain,
  plotHeight: number,
  spacing: number,
) {
  const map = domain.map ?? ((v: number) => v);
  const unit = plotHeight / (map(domain.max) - map(domain.min));
  let last: number | undefined;
  domain.ticks = domain.ticks.filter((tick) => {
    const at = map(tick) * unit;
    if (last !== undefined && at - last < spacing) return false;
    last = at;
    return true;
  });
}

/** Applies `minTickSpacing`; explicit `tickValues` stay as given. */
export function applyTickSpacing(
  domain: Domain,
  axis: WarLineChartYAxis,
  plotHeight: number,
): void {
  const spacing = axis.minTickSpacing;
  if (!spacing || axis.tickValues) return;
  const isStepped =
    (axis.type ?? 'linear') === 'linear' && axis.tickInterval === undefined;
  if (isStepped) applyWiderStep(domain, axis, plotHeight);
  else applyThinnedTicks(domain, plotHeight, spacing);
}
