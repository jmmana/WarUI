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
