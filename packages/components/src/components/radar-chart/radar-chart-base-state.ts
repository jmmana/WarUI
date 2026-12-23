import { WarChartElement } from '../chart-kit/chart-element.js';
import type { WarRadarChartIndicator } from './radar-chart-types.js';

/** Private state shared by every part of the radar chart. */
export abstract class RadarChartBaseState extends WarChartElement {
  private axes: WarRadarChartIndicator[] = [];

  private warnings: string[] = [];

  private reported = '';

  private readonly edits: { key: string; value: number }[] = [];

  private readonly changed = new Map<string, number>();

  private centre: [number, number, number] = [0, 0, 1];

  private dragging = '';

  private plot: [number, number] = [0, 0];
}
