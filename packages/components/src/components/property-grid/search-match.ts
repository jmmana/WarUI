/** Matching as the locale compares: case, accents and dotted letters. */
import type { WarPropertySearchOptions } from './property-grid-types.js';

/** `text` without what the sensitivity ignores. */
export function formatFolded(
  text: string,
  locale: string,
  { sensitivity, caseSensitive }: WarPropertySearchOptions = {},
): string {
  const asked = sensitivity ?? (caseSensitive ? 'case' : 'base');
  const whole = text.normalize('NFD');
  const plain =
    asked === 'base' || asked === 'case' ? whole.replace(/\p{M}/gu, '') : whole;
  return asked === 'base' || asked === 'accent'
    ? plain.toLocaleLowerCase(locale)
    : plain;
}
