import { formatValueText } from './spinner-a11y.js';
import type { SpinnerControllerState } from './spinner-controller-types.js';
import type { ResolvedSpinnerControllerOptions } from './spinner-controller-options.js';
import { sanitizeSpinnerValue } from './spinner-reliability-diagnostics.js';
import { fractionOf } from './spinner-shared.js';

/** Runtime flags the controller tracks next to its options. */
export interface SpinnerControllerFlags {
  destroyed: boolean;
  canceled: boolean;
  stalled: boolean;
  slowHintShown: boolean;
  motionMatches: boolean;
  announcement: string;
}

/** Derives the controller state snapshot from its options and runtime flags. */
export function buildSpinnerControllerState(options: ResolvedSpinnerControllerOptions, flags: SpinnerControllerFlags): SpinnerControllerState {
  const { destroyed, canceled, stalled, slowHintShown, motionMatches, announcement } = flags;
  const min = Number.isFinite(options.min) ? options.min : 0;
  const max = Number.isFinite(options.max) ? Math.max(min, options.max) : 100;
  const value = sanitizeSpinnerValue(options.value, min, max);
  const fraction = options.determinate ? fractionOf(value, min, max) : 0;
  const percent = Math.round(fraction * 100);
  const template = options.valueTextTemplate?.trim();
  const valueText = options.determinate
    ? template
      ? formatValueText(template, value, min, max)
      : `${percent}%`
    : template || '';
  const resolvedRole: 'progressbar' | 'status' | 'none' | undefined =
    options.decorative
      ? undefined
      : options.role === 'auto'
        ? options.determinate
          ? 'progressbar'
          : 'status'
        : options.role;
  return {
    spinning: options.spinning && !destroyed,
    determinate: options.determinate,
    value,
    min,
    max,
    fraction,
    percent,
    label: options.label,
    valueText,
    role: resolvedRole,
    mode: options.mode,
    decorative: options.decorative,
    cancelable: options.cancelable,
    canceled,
    reducedMotion: options.respectReducedMotion && motionMatches,
    stalled,
    slowHintShown: slowHintShown && options.spinning,
    slowHintText:
      slowHintShown && options.spinning ? options.slowHintLabel : '',
    announcement,
    destroyed,
  };
}
