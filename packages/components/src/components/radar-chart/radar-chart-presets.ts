import { linePath } from '../sparkline/sparkline-core.js';
import { type WarRadarChartPreset } from './radar-chart-types.js';

export const closed = (points: [number, number][]) => `${linePath(points)}Z`;

export const presets = new Map<string, WarRadarChartPreset>([
  ['skills', { min: 0, max: 5, rings: 5, grid: 'polygon' }],
  ['percent', { min: 0, max: 100, rings: 4, unit: '%' }],
  ['wheel', { min: 0, max: 10, rings: 10, grid: 'circle', variant: 'bars' }],
]);
