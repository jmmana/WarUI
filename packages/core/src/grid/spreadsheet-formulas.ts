export type GridFormulaEscapeStrategy = 'prefixQuote' | 'prefixSpace' | 'strip';

export type GridFormulaGuardMode = 'prefix' | 'typed-text' | 'off';
export interface GridGuardedCell {
  readonly row: object;
  readonly columnId: string;
  readonly value: string;
  readonly format: 'csv' | 'xlsx';
}

export interface GridFormulaOptions {
  readonly formulaGuard?: GridFormulaGuardMode;
  readonly allowFormulaColumns?: readonly string[];
  readonly onExportCellGuarded?: (event: GridGuardedCell) => void;
  readonly sanitizeFormulas?: boolean;
  readonly formulaTriggerChars?: string;
  readonly formulaEscapeStrategy?: GridFormulaEscapeStrategy;
}

const defaultTriggerChars = '=+-@\t\r';

export function protectSpreadsheetValue(
  value: unknown,
  options: GridFormulaOptions,
  context?: Omit<GridGuardedCell, 'value'>,
  format: 'csv' | 'xlsx' = context?.format ?? 'csv',
): unknown {
  if (
    typeof value !== 'string' ||
    options.sanitizeFormulas === false ||
    options.formulaGuard === 'off'
  )
    return value;
  const triggers = options.formulaTriggerChars ?? defaultTriggerChars;
  const isTrigger = (character: string) => {
    const normalized = character.normalize('NFKC');
    return normalized.length === 1 && triggers.includes(normalized);
  };
  let triggerIndex = 0;
  while (triggerIndex < value.length) {
    const character = value.charAt(triggerIndex);
    if (isTrigger(character)) break;
    if (!/\s/u.test(character)) return value;
    triggerIndex++;
  }
  if (triggerIndex >= value.length) return value;

  if (context) options.onExportCellGuarded?.({ ...context, value });
  if (
    format === 'xlsx' &&
    (options.formulaGuard ??
      (options.formulaEscapeStrategy ? 'prefix' : 'typed-text')) ===
      'typed-text'
  )
    return value;

  switch (options.formulaEscapeStrategy) {
    case 'prefixSpace':
      return ` ${value}`;
    case 'strip': {
      let start = triggerIndex;
      while (
        start < value.length &&
        (isTrigger(value.charAt(start)) || /\s/u.test(value.charAt(start)))
      ) {
        start++;
      }
      return value.slice(start);
    }
    default:
      return `'${value}`;
  }
}
