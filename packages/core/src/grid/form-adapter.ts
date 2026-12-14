export interface FormFieldState {
  readonly value: unknown;
  readonly error: string | null;
  readonly dirty: boolean;
}

/** What a form library (any of them) must provide for the grid. */
export interface FormLibrary {
  getField(name: string): FormFieldState;
  setValue(name: string, value: unknown): void | Promise<void>;
  reset(): void;
  submit(): Promise<{ valid: boolean; values: Record<string, unknown> }>;
}

export interface FormAdapter {
  /** Editor contract for one cell, backed by the library's field API. */
  editor(columnField: string): {
    value: unknown;
    error: string | null;
    set(value: unknown): Promise<string | null>;
  };
  isDirty(fields: readonly string[]): boolean;
  submit(): Promise<{ valid: boolean; values: Record<string, unknown> }>;
  reset(): void;
}

export function createFormAdapter(
  library: FormLibrary,
  onFormSubmit?: (values: Record<string, unknown>) => void,
): FormAdapter {
  return {
    editor(field) {
      const state = library.getField(field);
      return {
        value: state.value,
        error: state.error,
        async set(value) {
          await library.setValue(field, value);
          return library.getField(field).error;
        },
      };
    },
    isDirty: (fields) => fields.some((f) => library.getField(f).dirty),
    async submit() {
      const result = await library.submit();
      if (result.valid) onFormSubmit?.(result.values);
      return result;
    },
    reset: () => library.reset(),
  };
}

/** Small in-memory library used by the docs and tests. */
export function createMemoryForm(
  initial: Record<string, unknown>,
  rules: Record<
    string,
    (value: unknown) => string | null | Promise<string | null>
  > = {},
): FormLibrary {
  let values = { ...initial };
  const errors: Record<string, string | null> = {};
  return {
    getField: (n) => ({
      value: values[n],
      error: errors[n] ?? null,
      dirty: values[n] !== initial[n],
    }),
    async setValue(n, v) {
      values = { ...values, [n]: v };
      errors[n] = (await rules[n]?.(v)) ?? null;
    },
    reset() {
      values = { ...initial };
      for (const k of Object.keys(errors)) errors[k] = null;
    },
    async submit() {
      for (const [n, rule] of Object.entries(rules))
        errors[n] = (await rule(values[n])) ?? null;
      return { valid: Object.values(errors).every((e) => !e), values };
    },
  };
}
