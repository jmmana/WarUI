/**
 * Size budget of the element, in KB gzip of a minified build that includes lit (CODEV-A19-F09).
 * One source of truth: the CI test measures against it and the docs read it.
 */
export const warCodeViewBundleBudgets: Record<
  string,
  { gzipKb: number; mustNotContain: readonly string[] }
> = {
  'war-code-view': { gzipKb: 40, mustNotContain: ['innerHTML', 'eval('] },
};
