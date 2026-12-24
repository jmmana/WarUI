/** React Hook Form props for a Controller around WarMultiSelect (A15-F21). */
import { multiSelectRhfProps } from './ms-validation.js';

interface ChangeEventLike {
  detail?: { value?: unknown; reason?: string };
}

/** Same items in the same order. */
function isSameValue(a: unknown, b: unknown): boolean {
  return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
}

/**
 * `multiSelectRhfProps` plus `ref` (so a failed submit can focus the field),
 * `invalid`, and a change handler that keeps the user's change: a controlled
 * wrapper puts the old value back until the next render.
 */
export function getMultiSelectRhfProps(
  field: Parameters<typeof multiSelectRhfProps>[0] & { ref?: (element: never) => void },
  fieldState?: { invalid?: boolean },
) {
  const props = multiSelectRhfProps(field);
  return {
    ...props,
    ...(field.ref ? { ref: field.ref } : {}),
    ...(fieldState ? { invalid: !!fieldState.invalid } : {}),
    onChange: (event: ChangeEventLike) => {
      const next = event.detail?.value ?? [];
      if (event.detail?.reason === 'api' && isSameValue(next, field.value)) return;
      props.onChange(event);
    },
  };
}
