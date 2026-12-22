/** Runs the custom `validators` of the group. */
import type { WarCheckboxGroup, WarCheckboxGroupValidator } from '../war-checkbox-group.js';

/** Runs each validator; returns their messages and reports the ones that throw. */
export async function getValidatorErrors(
  validators: readonly unknown[],
  group: WarCheckboxGroup,
  onError: (error: unknown) => void,
): Promise<string[]> {
  const errors: string[] = [];
  for (const candidate of validators) {
    if (typeof candidate !== 'function') continue;
    const validator = candidate as WarCheckboxGroupValidator;
    try {
      const result = await validator(group.selectedValues, group);
      if (typeof result === 'string' && result) errors.push(result);
    } catch (error) {
      onError(error);
    }
  }
  return errors;
}
