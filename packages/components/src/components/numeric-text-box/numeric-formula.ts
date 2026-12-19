import { displayValue, editText, limitValue, parseText, separators, type NumericHooks } from './numeric-format.js';
import type { WarNumericChangeDetail } from './numeric-types.js';
import type { NumericTextBoxHost } from './numeric-host.js';
import type { WarNumericTextBox } from './war-numeric-text-box.js';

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

/** Executes watchFormula for WarNumericTextBox. */
export function watchFormula(host: NumericTextBoxHost): void {
  const key = `${host.formula}|${host.linkedFields}`;
  if (key === host.formulaKey) return;
  host.unformula?.();
  host.formulaKey = key;
  if (!host.formula) return;
  const root = host.getRootNode() as Document | ShadowRoot;
  const ids = host.linkedFields
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
  const sources = ids
    .map((id) => root.getElementById?.(id))
    .filter((node): node is HTMLElement => !!node);
  const run = () => {
    void host.loadFeatures().then(() => {
      const variables: Record<string, number> = {};
      for (const node of sources) {
        const other = (node as unknown as Partial<WarNumericTextBox>).value;
        variables[node.id.replace(/\W/g, '_')] =
          typeof other === 'number' ? other : 0;
      }
      const result = host.expression?.(host.formula, variables) ?? null;
      if (result !== host.value) {
        host.value = result;
        host.emit<WarNumericChangeDetail>('change', { value: result });
      }
    });
  };
  for (const node of sources) node.addEventListener('war-change', run);
  host.unformula = () =>
    sources.forEach((node) => node.removeEventListener('war-change', run));
  run();
}

/** Executes watchPair for WarNumericTextBox. */
export function watchPair(host: NumericTextBoxHost): void {
  const root = host.getRootNode() as Document | ShadowRoot;
  const other = host.pairWith
    ? (root.getElementById?.(host.pairWith) ?? null)
    : null;
  if (other === host.paired) return;
  host.unpair?.();
  host.paired = other;
  if (!other) return;
  const follow = () =>
    host.setValue(Number((other as HTMLInputElement).value));
  other.addEventListener('input', follow);
  host.unpair = () => other.removeEventListener('input', follow);
  host.pushPair();
}

/** Executes pushPair for WarNumericTextBox. */
export function pushPair(host: NumericTextBoxHost): void {
  const other = host.paired as HTMLInputElement | null;
  if (other && host.value !== null && Number(other.value) !== host.value)
    other.value = String(host.value);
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

/** Executes convertedText for WarNumericTextBox. */
export function convertedText(host: NumericTextBoxHost): string {
  const converted = host.convertedValue;
  if (converted === null) return '';
  try {
    return (
      new Intl.NumberFormat(host.activeLocale, {
        ...(host.format === 'currency'
          ? { style: 'currency', currency: host.convertTo }
          : { maximumFractionDigits: 6 }),
      }).format(converted) +
      (host.format === 'currency' ? '' : ` ${host.convertTo}`)
    );
  } catch {
    return `${converted} ${host.convertTo}`;
  }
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
  return parseText(host, host.hooks(), input);
}

/** Executes editText for WarNumericTextBox. */
export function handleEditText(host: NumericTextBoxHost, value: number | null): string {
  return editText(host, value);
}

/** Executes display for WarNumericTextBox. */
export function display(host: NumericTextBoxHost, value: number | null): string {
  return displayValue(host, host.hooks(), value);
}
