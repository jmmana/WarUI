import { type PropertyDeclarations } from 'lit';
import { WarElement } from '../../base/war-element.js';
import type { ChartExportFeature, WarChartFeature } from './chart-features.js';
import { chartStyles } from './chart-styles.js';
import { field, toNumber } from './chart-fields.js';
import type { ChartBox } from './chart-element-types.js';
import { ChartElementBaseDataProperties } from './chart-element-base-data-properties.js';
import { ChartElementBaseViewProperties } from './chart-element-base-view-properties.js';

export type { ChartBox } from './chart-element-types.js';
export { seriesColor } from './chart-element-constants.js';

export { field, toNumber } from './chart-fields.js';

export abstract class WarChartElement extends ChartElementBaseViewProperties {
  static override properties: PropertyDeclarations = {
    ...ChartElementBaseDataProperties.properties,
    ...ChartElementBaseViewProperties.properties,
  };

  static override styles = [WarElement.styles, chartStyles];

  private readonly features = new Map<
    WarChartFeature,
    Promise<ChartExportFeature>
  >();
}
