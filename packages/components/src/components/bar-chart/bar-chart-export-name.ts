// The file name of an export; apart so the chart does not load the export code with it.
import type { WarBarChartExport } from './bar-chart-types.js';

/** Formats the file name of an export from the `fileName` template. */
export function formatFileName(
  options: WarBarChartExport,
  label: string,
  extension: string,
  now = new Date(),
): string {
  const template = options.fileName ?? '{title}-{date}';
  const name = template
    .replace('{title}', label)
    .replace('{date}', now.toISOString().slice(0, 10))
    .replace(/[^\p{L}\p{N}._-]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  return `${name || 'chart'}.${extension}`;
}

export { formatFileName as fileName };
