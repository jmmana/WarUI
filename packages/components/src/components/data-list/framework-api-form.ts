export interface WarDataListApiTarget {
  scrollToKey(key: unknown, align?: 'start' | 'center' | 'end'): void;
  focusKey(key: unknown): void;
  selectAll(): void;
  clearSelection(): void;
  refresh(): void;
  getState(): unknown;
}


/** The imperative surface exposed through refs in every adapter (F11). */
export function createListApi(target: WarDataListApiTarget) {
  return {
    scrollToItem(key: unknown, align: 'start' | 'center' | 'end' = 'start') {
      target.scrollToKey(key, align);
      target.focusKey(key);
    },
    focusItem: (key: unknown) => target.focusKey(key),
    selectAll: () => target.selectAll(),
    clearSelection: () => target.clearSelection(),
    refresh: () => target.refresh(),
    getState: () => target.getState(),
  };
}


export interface WarDataListFormRules {
  required?: boolean;
  minSelected?: number;
  maxSelected?: number;
}


export interface WarDataListFormValidity {
  valid: boolean;
  flags: {
    valueMissing: boolean;
    rangeUnderflow: boolean;
    rangeOverflow: boolean;
  };
  message: string;
}


export function validateSelection(
  count: number,
  rules: WarDataListFormRules,
): WarDataListFormValidity {
  const valueMissing = !!rules.required && count === 0;
  const rangeUnderflow =
    rules.minSelected !== undefined && count > 0 && count < rules.minSelected;
  const rangeOverflow =
    rules.maxSelected !== undefined && count > rules.maxSelected;
  const message = valueMissing
    ? 'Select at least one item.'
    : rangeUnderflow
      ? `Select at least ${rules.minSelected} items.`
      : rangeOverflow
        ? `Select at most ${rules.maxSelected} items.`
        : '';
  return {
    valid: !message,
    flags: { valueMissing, rangeUnderflow, rangeOverflow },
    message,
  };
}


/** Form-field state: value, validity, dirty, touched, disabled, reset (F13). */
export function createFormField(
  rules: WarDataListFormRules = {},
  initial: readonly unknown[] = [],
) {
  let value: readonly unknown[] = initial;
  let touched = false;
  let disabled = false;
  const snapshot = () => ({
    value,
    touched,
    disabled,
    dirty:
      value.length !== initial.length || value.some((v, i) => v !== initial[i]),
    ...validateSelection(value.length, rules),
  });
  return {
    snapshot,
    setValue(next: readonly unknown[]) {
      if (!disabled) value = next;
    },
    blur() {
      touched = true;
    },
    setDisabled(next: boolean) {
      disabled = next;
    },
    reset() {
      value = initial;
      touched = false;
    },
    formValue: () => value.map(String).join(','),
  };
}
