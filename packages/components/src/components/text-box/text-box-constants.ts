export const types = ['text', 'password', 'email', 'url', 'tel', 'search'];

export const messageKeys = {
  valueMissing: 'textBoxValueMissing',
  typeMismatch: 'textBoxTypeMismatch',
  patternMismatch: 'textBoxPatternMismatch',
  tooShort: 'textBoxTooShort',
  tooLong: 'textBoxTooLong',
} as const;

export const warnedLocales = new Set<string>();

export function graphemes(text: string): string[] {
  return Array.from(new Intl.Segmenter().segment(text), (part) => part.segment);
}
