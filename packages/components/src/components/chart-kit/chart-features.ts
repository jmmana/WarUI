/**
 * Pieces of the shared chart base that are not needed by every page: the
 * heavy export code, the token export and the test helpers. The export code is
 * imported on first use, so a chart that only draws never pays for it.
 */
export interface ChartExportFeature {
  toPng: (svgText: string, scale?: number) => Promise<Blob>;
  download: (blob: Blob, name: string) => void;
  fileName: (
    options: { fileName?: string },
    title: string,
    kind: string,
  ) => string;
  printSvg: (svgText: string, title: string) => void;
}

/** Names of the features that load on demand. */
export type WarChartFeature = 'export';

/** How each feature is imported; replaceable so a failure can be shown. */
export const chartFeatureLoaders: Record<
  WarChartFeature,
  () => Promise<ChartExportFeature>
> = {
  export: () => import('../bar-chart/bar-chart-export.js'),
};

const tokenNames = [
  'primary',
  'success',
  'warning',
  'danger',
  'info',
  'secondary',
  'surface',
  'on-surface',
  'border',
];

/** Every token the chart reads, one `--name: value;` line each. */
export function exportTokens(element: HTMLElement): string {
  const style = element.ownerDocument.defaultView?.getComputedStyle(element);
  const names = [
    ...tokenNames.map((name) => `--war-color-${name}`),
    ...Array.from({ length: 12 }, (_, i) => `--war-chart-color-${i + 1}`),
    '--war-chart-background',
    '--war-chart-label-color',
    '--war-chart-label-size',
    '--war-chart-track-color',
    '--war-chart-font-size',
    '--war-chart-line-height',
  ];
  return names
    .map((name) => `${name}: ${style?.getPropertyValue(name).trim() ?? ''};`)
    .join('\n');
}
