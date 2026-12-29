import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/** Gives a form the chosen keys, and says when one is missing. */
export function syncTreeForm(
  internals: ElementInternals | undefined,
  state: {
    name: string;
    disabled: boolean;
    required: boolean;
    keys: Iterable<string>;
    missing: string;
    anchor: HTMLElement | null;
  },
): void {
  const keys = [...state.keys];
  let value: FormData | null = null;
  if (state.name && !state.disabled && typeof FormData !== 'undefined') {
    value = new FormData();
    for (const key of keys) value.append(state.name, key);
  }
  setInternalsFormValue(internals, value);
  const isMissing = state.required && !keys.length && !state.disabled;
  setInternalsValidity(
    internals,
    isMissing ? { valueMissing: true } : {},
    isMissing ? state.missing : '',
    state.anchor ?? undefined,
  );
}
