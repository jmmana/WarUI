/** Allowed characters and letter case, applied to typed and pasted text. */

/** Keeps only the characters that match `allowed` (a regular expression source). */
export function filterCharacters(text: string, allowed: string): string {
  let pattern: RegExp;
  try {
    pattern = new RegExp(`^(?:${allowed})$`, 'u');
  } catch {
    return text;
  }
  return Array.from(text)
    .filter((char) => pattern.test(char))
    .join('');
}

export function transformCase(
  text: string,
  mode: 'none' | 'upper' | 'lower',
): string {
  if (mode === 'upper') return text.toLocaleUpperCase();
  return mode === 'lower' ? text.toLocaleLowerCase() : text;
}
