import type { WarCurrencyInputMoney } from './money.js';
import type { WarCurrencyInput } from './war-currency-input.js';

export interface WarCurrencyFormBinding {
  /** The money object of the field, or null when empty. */
  value: WarCurrencyInputMoney | null;
  readonly dirty: boolean;
  readonly touched: boolean;
  /** Puts the initial money back and clears dirty and touched. */
  reset(): void;
  dispose(): void;
}

/**
 * The few calls every form library needs, in one place: a value in and out as
 * a money object, change and blur callbacks, and dirty and touched state.
 * `register`, `Controller`, `FormControl` and `useField` recipes call this.
 */
export function bindCurrencyForm(
  field: WarCurrencyInput,
  handlers: {
    onChange?: (money: WarCurrencyInputMoney | null) => void;
    onBlur?: () => void;
  } = {},
): WarCurrencyFormBinding {
  const initial = field.money;
  let touched = false;
  const same = (
    a: WarCurrencyInputMoney | null,
    b: WarCurrencyInputMoney | null,
  ): boolean => a?.amount === b?.amount && a?.currency === b?.currency;
  const change = (): void => handlers.onChange?.(field.money);
  const blur = (): void => {
    touched = true;
    handlers.onBlur?.();
  };
  field.addEventListener('war-change', change);
  field.addEventListener('war-currency-change', change);
  field.addEventListener('focusout', blur);
  return {
    get value() {
      return field.money;
    },
    set value(next) {
      field.money = next;
    },
    get dirty() {
      return !same(field.money, initial);
    },
    get touched() {
      return touched;
    },
    reset() {
      field.money = initial;
      touched = false;
    },
    dispose() {
      field.removeEventListener('war-change', change);
      field.removeEventListener('war-currency-change', change);
      field.removeEventListener('focusout', blur);
    },
  };
}
