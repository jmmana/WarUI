/** Whether a text value could be run as a formula by a spreadsheet app. */
export function isInjectionRisk(text: string): boolean {
  return /^[=+\-@\t\r]/.test(text);
}

/** Neutralizes risky text cells by prefixing an apostrophe; real formula cells are only touched in values mode. */
export function sanitizeCell(
  value: string,
  options: {
    isFormulaCell?: boolean;
    sanitize?: boolean;
    valuesMode?: boolean;
  } = {},
): string {
  const sanitize = options.sanitize ?? true;
  if (!sanitize) return value;
  if (options.isFormulaCell && !options.valuesMode) return value;
  return isInjectionRisk(value) ? `'${value}` : value;
}

/** Paste from an external source arrives as text unless the source is trusted. */
export function pasteAsText(
  value: string,
  source: string,
  trusted: readonly string[],
): { text: string; asFormula: boolean } {
  const asFormula = value.startsWith('=') && trusted.includes(source);
  return { text: value, asFormula };
}
