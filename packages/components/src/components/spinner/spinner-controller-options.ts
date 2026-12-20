import { clamp } from '../../base/variants.js';
import { DEFAULT_ANNOUNCE_INTERVAL_MS, parseRoleMode } from './spinner-a11y.js';
import type { SpinnerControllerOptions } from './spinner-controller-types.js';
import type { WarSpinnerStallDetail } from './spinner-reliability-clock.js';
import { normalizeSpinnerMode } from './spinner-reliability-diagnostics.js';

/** Resolved controller options, every defaultable field filled in. */
export type ResolvedSpinnerControllerOptions = Required<
  Pick<
    SpinnerControllerOptions,
    | 'spinning'
    | 'determinate'
    | 'value'
    | 'min'
    | 'max'
    | 'label'
    | 'cancelLabel'
    | 'cancelable'
    | 'decorative'
    | 'role'
    | 'mode'
    | 'respectReducedMotion'
    | 'announce'
    | 'announceIntervalMs'
    | 'completionText'
    | 'slowHintLabel'
  >
> & {
  valueTextTemplate?: string;
  stallTimeoutMs?: number;
  showElapsedAfterMs?: number;
  onStall?: (detail: WarSpinnerStallDetail) => void;
  onCancel?: (detail: { elapsed: number }) => void;
};

/** Fills the defaults of the controller options. */
export function resolveSpinnerControllerOptions(initial: SpinnerControllerOptions): ResolvedSpinnerControllerOptions {
  return {
    spinning: initial.spinning ?? true,
    determinate: initial.determinate ?? false,
    value: initial.value ?? 0,
    min: initial.min ?? 0,
    max: initial.max ?? 100,
    label: initial.label ?? 'Loading',
    cancelLabel: initial.cancelLabel ?? 'Cancel',
    cancelable: initial.cancelable ?? false,
    decorative: initial.decorative ?? false,
    role: parseRoleMode(initial.role),
    mode: normalizeSpinnerMode(initial.mode),
    valueTextTemplate: initial.valueTextTemplate,
    respectReducedMotion: initial.respectReducedMotion ?? true,
    announce: initial.announce ?? false,
    announceIntervalMs: clamp(
      initial.announceIntervalMs,
      0,
      600000,
      DEFAULT_ANNOUNCE_INTERVAL_MS,
    ),
    completionText: initial.completionText ?? 'Complete',
    stallTimeoutMs: initial.stallTimeoutMs,
    showElapsedAfterMs: initial.showElapsedAfterMs,
    slowHintLabel: initial.slowHintLabel ?? 'Still working…',
    onStall: initial.onStall,
    onCancel: initial.onCancel,
  };
}
