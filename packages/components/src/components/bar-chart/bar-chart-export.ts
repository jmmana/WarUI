/** Client-side export of `war-bar-chart`: PNG, download, print and asset embedding (rasterising, saving and asset embedding load on demand). */
import type { WarBarChartExport } from './bar-chart-types.js';
export {
  toCsv,
  toJsonText,
  formatSvgText as toSvgText,
} from './bar-chart-serialize.js';
export {
  createPng as toPng,
  createDownload as download,
  openSvgPrint as printSvg,
} from './bar-chart-export-save.js';
export {
  getFamilies as familiesIn,
  applyAssets as embedAssets,
  applyAssets,
} from './bar-chart-export-assets.js';

export function fileName(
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
