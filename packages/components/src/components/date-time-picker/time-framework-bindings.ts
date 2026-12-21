import { parseTimeMinutes, TimePickerState } from './time-picker-state.js';

// ---- F03-F06 adapter contracts ---------------------------------------------------

/** React: a controlled prop wins, otherwise internal state; onChange always fires. */
export function getReactValue(
  props: { value?: string | null; defaultValue?: string | null },
  internal: string | null,
): string | null {
  return props.value !== undefined
    ? props.value
    : (internal ?? props.defaultValue ?? null);
}

/** Vue v-model: update:modelValue payload with the modifiers applied. */
export function getVueModelUpdate(
  value: string | null,
  modifiers: { lazy?: boolean; number?: boolean; trim?: boolean } = {},
): string | number | null {
  if (value === null) return null;
  return modifiers.number ? (parseTimeMinutes(value) ?? null) : value;
}

export interface TimeControlValueAccessor {
  writeValue(value: string | null): void;
  registerOnChange(fn: (v: string | null) => void): void;
  registerOnTouched(fn: () => void): void;
  setDisabledState(disabled: boolean): void;
  validate(
    value: string | null,
    o: { required?: boolean; min?: string; max?: string },
  ): Record<string, boolean> | null;
}

/** Creates an Angular-style control value accessor around a time picker state. */
export function createControlValueAccessor(
  state: TimePickerState,
): TimeControlValueAccessor {
  let change: (v: string | null) => void = () => undefined;
  state.subscribe(() => undefined);
  return {
    writeValue: (v) => state.update({ value: v }),
    registerOnChange: (fn) => {
      change = fn;
      state.update({ onChange: (v) => change(v) });
    },
    registerOnTouched: () => undefined,
    setDisabledState: (d) => state.update({ disabled: d }),
    validate: (v, o): Record<string, boolean> | null => {
      const m = parseTimeMinutes(v);
      if (o.required && v === null) return { required: true };
      if (m !== undefined && o.min && m < (parseTimeMinutes(o.min) ?? 0))
        return { min: true };
      if (m !== undefined && o.max && m > (parseTimeMinutes(o.max) ?? 1439))
        return { max: true };
      return null;
    },
  };
}

/** Svelte bind:value: a store-like object. */
export function createBindableValue(state: TimePickerState): {
  subscribe(run: (v: string | null) => void): () => void;
  set(v: string | null): void;
} {
  return {
    subscribe: (run) => {
      run(state.value());
      return state.subscribe((s) => run(s.value));
    },
    set: (v) => void state.setValue(v),
  };
}


// ---- F07: parity ------------------------------------------------------------------

export const timeEventMap: Readonly<
  Record<
    string,
    Readonly<Record<'element' | 'react' | 'vue' | 'angular' | 'svelte', string>>
  >
> = {
  change: {
    element: 'war-change',
    react: 'onChange',
    vue: 'update:modelValue',
    angular: 'valueChange',
    svelte: 'onchange',
  },
  open: {
    element: 'war-open',
    react: 'onOpenChange(true)',
    vue: 'open',
    angular: 'opened',
    svelte: 'onopenchange',
  },
  close: {
    element: 'war-close',
    react: 'onOpenChange(false)',
    vue: 'close',
    angular: 'closed',
    svelte: 'onopenchange',
  },
};

/** Returns the feature parity rows across the framework bindings. */
export function getParityRows(): {
  event: string;
  adapter: string;
  name: string;
}[] {
  return Object.entries(timeEventMap).flatMap(([event, names]) =>
    Object.entries(names).map(([adapter, name]) => ({ event, adapter, name })),
  );
}


// ---- F10: form participation -------------------------------------------------------

/** Returns the validity flags of a time value for the given constraints. */
export function getValidity(
  value: string | null,
  o: { required?: boolean; min?: string; max?: string; step?: number },
): {
  valid: boolean;
  valueMissing: boolean;
  rangeUnderflow: boolean;
  rangeOverflow: boolean;
  stepMismatch: boolean;
} {
  const m = parseTimeMinutes(value);
  const lo = parseTimeMinutes(o.min);
  const hi = parseTimeMinutes(o.max);
  const flags = {
    valueMissing: !!o.required && m === undefined,
    rangeUnderflow: m !== undefined && lo !== undefined && m < lo,
    rangeOverflow: m !== undefined && hi !== undefined && m > hi,
    stepMismatch:
      m !== undefined &&
      !!o.step &&
      o.step > 1 &&
      (m - (lo ?? 0)) % o.step !== 0,
  };
  return { ...flags, valid: !Object.values(flags).some(Boolean) };
}
