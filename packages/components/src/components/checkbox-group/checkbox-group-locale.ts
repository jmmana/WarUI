/** Lengthens and marks text so clipping and hard-coded strings stand out. */
export function pseudoCheckboxGroupText(text: string): string {
  const padding = '~'.repeat(Math.ceil(text.length * 0.3));
  return `[${text.replace(/[aeiou]/gi, '$&$&')}${padding}]`;
}

/** Shortens a label in the middle without splitting a grapheme. */
export { middleTruncateCheckboxLabel } from './truncate-label.js';
