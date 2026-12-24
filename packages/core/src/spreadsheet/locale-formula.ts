/**
 * Formulas are stored with `,` between arguments and `.` for decimals. These
 * turn them into what a locale with a decimal comma types, and back.
 */
const literalRe = /("(?:[^"]|"")*"?|'(?:[^']|'')*'?)/;

/** Whether a locale writes decimals with a comma. */
export function usesDecimalComma(locale: string): boolean {
  try {
    return new Intl.NumberFormat(locale).format(1.5).includes(',');
  } catch {
    return false;
  }
}

/** Applies a rewrite outside string literals and quoted sheet names. */
function outsideLiterals(
  formula: string,
  rewrite: (code: string) => string,
): string {
  return formula
    .split(literalRe)
    .map((part, i) => (i % 2 ? part : rewrite(part)))
    .join('');
}

/** Stored formula to what the locale shows. */
export function toLocalFormula(formula: string, locale: string): string {
  if (!usesDecimalComma(locale)) return formula;
  return outsideLiterals(formula, (code) =>
    code.replaceAll(',', ';').replace(/(\d)\.(?=\d)/g, '$1,'),
  );
}

/** What was typed in the locale to the stored formula. */
export function toStoredFormula(formula: string, locale: string): string {
  if (!usesDecimalComma(locale)) return formula;
  return outsideLiterals(formula, (code) =>
    code.replace(/(\d),(?=\d)/g, '$1.').replaceAll(';', ','),
  );
}
