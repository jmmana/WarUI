import { displayValue, editText, limitValue, parseText, separators, type NumericHooks } from './numeric-format.js';
import type { NumericTextBoxHost } from './numeric-host.js';

/** Executes guard for WarNumericTextBox. */
export function guard<T>(host: NumericTextBoxHost, run: () => T, fallback: T): T {
  try {
    return run();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (host.errorState !== message && host.errorQueued !== message) {
      host.errorQueued = message;
      queueMicrotask(() => {
        host.errorState = message;
        host.emit('error', { message });
      });
    }
    return fallback;
  }
}

/** Computes convertedValue for WarNumericTextBox. */
export function convertedValue(host: NumericTextBoxHost): number | null {
  const from = host.format === 'unit' ? host.unit : host.currency;
  const rates = host.rates;
  const a = rates?.[from];
  const b = rates?.[host.convertTo];
  if (host.value === null || !a || !b) return null;
  return Number(((host.value / a) * b).toPrecision(12));
}

/** Executes separators for WarNumericTextBox. */
export function handleSeparators(host: NumericTextBoxHost): { decimal: string; group: string } {
  return separators(host);
}

/** Executes limit for WarNumericTextBox. */
export function limit(host: NumericTextBoxHost, value: number): number {
  return limitValue(host, value);
}

/** Executes hooks for WarNumericTextBox. */
export function hooks(host: NumericTextBoxHost): NumericHooks {
  return {
    guard: (run, fallback) => host.guard(run, fallback),
    expression: host.expression,
  };
}

/** Executes parse for WarNumericTextBox. */
export function parse(host: NumericTextBoxHost, input: string): number | null {
  return parseText(host, hooks(host), input);
}

/** Executes editText for WarNumericTextBox. */
export function handleEditText(host: NumericTextBoxHost, value: number | null): string {
  return editText(host, value);
}

/** Executes display for WarNumericTextBox. */
export function formatDisplayValue(host: NumericTextBoxHost, value: number | null): string {
  return displayValue(host, hooks(host), value);
}

export {
  syncFormula as watchFormula,
  syncPair as watchPair,
  applyPairValue as pushPair,
  formatConverted as convertedText,
} from './features/assist.js';
