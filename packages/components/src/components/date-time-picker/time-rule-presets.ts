/** Named sets of time constraints. */
import { builtin, registry } from './time-rules.js';
import type { WarDateTimePickerConstraintPreset } from './time-rules.js';

/** Adds an app-wide named constraint preset. */
export function setConstraintPreset(
  name: string,
  preset: WarDateTimePickerConstraintPreset,
): void {
  registry.set(name, preset);
}

/** The built-in presets with their exact resolved values. */
export function getBuiltinConstraintPresets(): Record<
  string,
  WarDateTimePickerConstraintPreset
> {
  return structuredClone(builtin);
}
