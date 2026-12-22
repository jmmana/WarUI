const SAFE_CSS_VALUE = /^[^;{}<>"'\\]{1,200}$/;

/** Allows only simple selectors when a selector is written into generated CSS. */
export const CHIP_SAFE_SELECTOR = /^[a-zA-Z0-9\s:.,#\[\]="'_-]{1,120}$/;

/** Returns the trimmed CSS value when it is safe to write into a stylesheet, otherwise undefined. */
export function parseChipCssValue(
  value: string | undefined,
): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  return trimmed && SAFE_CSS_VALUE.test(trimmed) ? trimmed : undefined;
}
