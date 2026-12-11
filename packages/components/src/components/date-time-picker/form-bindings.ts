/** Framework-agnostic form bindings: field meta plus thin React, Angular and Vue adapters. */

export interface FieldElement {
  value: unknown;
  disabled?: boolean;
  validity?: Partial<
    Record<
      'valueMissing' | 'rangeUnderflow' | 'rangeOverflow' | 'badInput',
      boolean
    >
  >;
  validationMessage?: string;
  addEventListener(type: string, listener: (event: Event) => void): void;
  removeEventListener(type: string, listener: (event: Event) => void): void;
}

export interface FieldMeta {
  touched: boolean;
  dirty: boolean;
  valid: boolean;
  /** Angular-style error keys: required, min, max, badInput. */
  errors: Record<string, true>;
  message: string;
}

export interface FieldBinding {
  meta(): FieldMeta;
  subscribe(listener: (meta: FieldMeta) => void): () => void;
  setValue(value: unknown): void;
  markTouched(): void;
  reset(value?: unknown): void;
  destroy(): void;
}

const KEYS = {
  valueMissing: 'required',
  rangeUnderflow: 'min',
  rangeOverflow: 'max',
  badInput: 'badInput',
} as const;

/** Tracks touched, dirty and validity of a picker element and notifies on every change. */
export function createFieldBinding(el: FieldElement): FieldBinding {
  let initial = el.value;
  let touched = false;
  let dirty = false;
  let invalidReason: string | undefined;
  const listeners = new Set<(meta: FieldMeta) => void>();
  const same = (a: unknown, b: unknown): boolean =>
    a instanceof Date && b instanceof Date
      ? a.getTime() === b.getTime()
      : JSON.stringify(a) === JSON.stringify(b);
  const meta = (): FieldMeta => {
    const errors: Record<string, true> = {};
    for (const [flag, key] of Object.entries(KEYS))
      if (el.validity?.[flag as keyof typeof KEYS]) errors[key] = true;
    if (invalidReason !== undefined && Object.keys(errors).length === 0)
      errors['badInput'] = true;
    return {
      touched,
      dirty,
      valid: Object.keys(errors).length === 0,
      errors,
      message: el.validationMessage ?? invalidReason ?? '',
    };
  };
  const emit = (): void => {
    const snapshot = meta();
    for (const l of [...listeners]) l(snapshot);
  };
  const onChange = (): void => {
    dirty = !same(el.value, initial);
    invalidReason = undefined;
    emit();
  };
  const onInvalid = (event: Event): void => {
    invalidReason = (event as CustomEvent<{ reason?: string }>).detail?.reason;
    emit();
  };
  const onBlur = (): void => {
    touched = true;
    emit();
  };
  el.addEventListener('war-value-change', onChange);
  el.addEventListener('war-invalid', onInvalid);
  el.addEventListener('focusout', onBlur);
  return {
    meta,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setValue(value) {
      el.value = value;
      onChange();
    },
    markTouched: onBlur,
    reset(value = initial) {
      initial = value;
      el.value = value;
      touched = dirty = false;
      invalidReason = undefined;
      emit();
    },
    destroy() {
      el.removeEventListener('war-value-change', onChange);
      el.removeEventListener('war-invalid', onInvalid);
      el.removeEventListener('focusout', onBlur);
      listeners.clear();
    },
  };
}

/** React Hook Form `Controller` render arguments for a picker element. */
export function warDatePickerController(el: FieldElement) {
  const binding = createFieldBinding(el);
  return {
    binding,
    field: {
      get value() {
        return el.value;
      },
      onChange: (value: unknown) => binding.setValue(value),
      onBlur: () => binding.markTouched(),
      ref: (node: unknown) => node,
    },
    fieldState: () => {
      const m = binding.meta();
      return {
        isTouched: m.touched,
        isDirty: m.dirty,
        invalid: !m.valid,
        error: m.valid
          ? undefined
          : { type: Object.keys(m.errors)[0], message: m.message },
      };
    },
  };
}

/** The ControlValueAccessor and Validator pair Angular's forms call. */
export function warDatePickerAccessor(el: FieldElement) {
  const binding = createFieldBinding(el);
  let onChange: (value: unknown) => void = () => undefined;
  let onTouched: () => void = () => undefined;
  binding.subscribe(() => undefined);
  el.addEventListener('war-value-change', () => onChange(el.value));
  el.addEventListener('focusout', () => onTouched());
  return {
    binding,
    writeValue: (value: unknown) => {
      el.value = value ?? undefined;
    },
    registerOnChange: (fn: (value: unknown) => void) => {
      onChange = fn;
    },
    registerOnTouched: (fn: () => void) => {
      onTouched = fn;
    },
    setDisabledState: (disabled: boolean) => {
      el.disabled = disabled;
    },
    validate: (): Record<string, true> | null => {
      const { errors, valid } = binding.meta();
      return valid ? null : errors;
    },
  };
}

/** VeeValidate `useField`-shaped state for a picker element. */
export function useWarDateField(el: FieldElement) {
  const binding = createFieldBinding(el);
  return {
    binding,
    get value() {
      return el.value;
    },
    get meta() {
      const { touched, dirty, valid } = binding.meta();
      return { touched, dirty, valid };
    },
    get errorMessage(): string | undefined {
      const m = binding.meta();
      return m.valid ? undefined : m.message || Object.keys(m.errors)[0];
    },
    handleChange: (value: unknown) => binding.setValue(value),
    handleBlur: () => binding.markTouched(),
    resetField: (value?: unknown) => binding.reset(value),
  };
}
