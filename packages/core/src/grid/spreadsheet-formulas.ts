export type GridFormulaEscapeStrategy = 'prefixQuote' | 'prefixSpace' | 'strip';

export interface GridFormulaOptions {
  readonly sanitizeFormulas?: boolean;
  readonly formulaTriggerChars?: string;
  readonly formulaEscapeStrategy?: GridFormulaEscapeStrategy;
}

const defaultTriggerChars = '=+-@\t\r';

export function protectSpreadsheetValue(
  value: unknown,
  options: GridFormulaOptions,
): unknown {
  if (typeof value !== 'string' || options.sanitizeFormulas === false)
    return value;
  const triggers = options.formulaTriggerChars ?? defaultTriggerChars;
  let triggerIndex = 0;
  while (triggerIndex < value.length) {
    const character = value.charAt(triggerIndex);
    if (triggers.includes(character)) break;
    if (!/\s/u.test(character)) return value;
    triggerIndex++;
  }
  if (triggerIndex >= value.length) return value;

  switch (options.formulaEscapeStrategy) {
    case 'prefixSpace':
      return ` ${value}`;
    case 'strip': {
      let start = triggerIndex;
      while (
        start < value.length &&
        (triggers.includes(value.charAt(start)) ||
          /\s/u.test(value.charAt(start)))
      ) {
        start++;
      }
      return value.slice(start);
    }
    default:
      return `'${value}`;
  }
}
