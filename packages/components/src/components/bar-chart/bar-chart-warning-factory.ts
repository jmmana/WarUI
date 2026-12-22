import type { WarWarning } from './bar-chart-warnings.js';

export const DOCS = 'https://ui.warlockcode.com/components/bar-chart/warnings#';

/** Creates one warning object with its docs link. */
export const createWarning = (
  code: string,
  message: string,
  details: Record<string, unknown>,
  severity: 'warn' | 'error' = 'warn',
): WarWarning => ({
  code,
  message,
  component: 'war-bar-chart',
  details,
  docsUrl: DOCS + code,
  severity,
});
