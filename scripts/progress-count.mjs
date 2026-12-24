// Which example files count as developed for scripts/progress.mjs.

/**
 * True when the source of an example declares a non-empty `openCriteria`.
 * The key has to be written out with its array (`openCriteria: [...]`) or with a name that holds it.
 */
export function hasOpenCriteria(source) {
  return /^\s*openCriteria\s*:(?!\s*(\[\s*\]|readonly\b))/m.test(source);
}

export const countsAsDeveloped = (name, source) =>
  name.endsWith('.ts') &&
  !name.endsWith('-DEMO.ts') &&
  !hasOpenCriteria(source);
