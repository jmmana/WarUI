import { limitsOf, magnet, round, toStep } from './bar-chart-edit-rules.js';
import type { WarBarChartEditContext } from './bar-chart-edit-types.js';
import type { Target } from './bar-chart-edit.js';

import type { EditController } from './bar-chart-edit.js';

/** Applies bounds, targets, step and precision to a raw value. */
export function computeConstrainedValue(
  c: EditController,
  target: Target,
  raw: number,
  snap = true,
): number {
  const options = c.options;
  const context = c.context(target, raw);
  let value = raw;
  if (snap) {
    const { geometry } = c.host;
    const targets = [
      ...(options.snapTargets ?? []),
      ...(options.snapToGridlines ? geometry.ticks : []),
    ];
    const hit = magnet(
      value,
      targets,
      geometry.scale,
      options.snapThreshold ?? 8,
    );
    if (hit !== undefined) {
      value = hit;
      c.host.emit('snapped', { ...context, value });
    } else value = toStep(value, options.step);
  }
  const { min, max } = limitsOf(options, context.datum, context.series);
  const clamped = Math.min(max, Math.max(min, value));
  if (clamped !== value)
    c.host.emit('value-clamped', { ...context, value: clamped });
  return round(clamped, options.precision);
}

/** Starts a draft edit of one bar. */
export function openDraft(
  c: EditController,
  category: string,
  series?: string | number,
): boolean {
  const target = { category, series: c.seriesIndex(series) };
  if (!canEditTarget(c, target)) return false;
  const previous = c.valueOf(target);
  c.draft = { ...target, value: previous, previous };
  c.message = '';
  c.host.emit('edit-start', c.context(target, previous));
  c.host.requestUpdate();
  return true;
}

/** Moves the draft to a new value. */
export function updateDraft(
  c: EditController,
  value: number,
  snap = true,
): void {
  if (!c.draft) return;
  c.draft.value = computeConstrainedValue(c, c.draft, value, snap);
  c.host.emit('edit-move', c.context(c.draft, c.draft.value));
  c.host.requestUpdate();
}

/** Discards the draft and announces it. */
export function closeDraft(c: EditController): void {
  if (!c.draft) return;
  c.host.emit('edit-cancel', c.context(c.draft, c.draft.previous));
  c.draft = undefined;
  c.typing = false;
  c.expand = undefined;
  c.say('cancel');
  c.host.requestUpdate();
}

/** Tells whether a bar can be edited. */
export function canEditTarget(c: EditController, target: Target): boolean {
  const datum = c.rows()[c.rowOf(target.category)];
  return (
    c.enabled &&
    datum !== undefined &&
    typeof c.host.seriesKeys[target.series] !== 'function' &&
    c.host.seriesEditable[target.series] !== false &&
    c.options.editable?.(datum, c.host.seriesNames[target.series]!) !== false
  );
}

/** Creates the context passed to edit callbacks. */
export function createEditContext(
  c: EditController,
  target: Target,
  value: number,
): WarBarChartEditContext {
  return {
    category: target.category,
    series: c.host.seriesNames[target.series]!,
    datum: c.rows()[c.rowOf(target.category)],
    value,
    previous: c.valueOf(target),
  };
}
