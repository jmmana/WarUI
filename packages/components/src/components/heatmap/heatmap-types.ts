import type { WarChartState } from '../chart-kit/chart-types.js';
import type { TileLoader } from './heatmap-tiles.js';

/** Loads one tile of a tiled heatmap. */
export type WarHeatmapTileLoader = TileLoader;

export type WarHeatmapVariant =
  | 'matrix'
  | 'calendar'
  | 'weekhour'
  | 'month'
  | 'correlation'
  | 'density'
  | 'bins';

export type WarHeatmapScale = 'linear' | 'log' | 'power';

export type WarHeatmapPalette = 'primary' | 'heat' | 'success' | 'cool';

export type WarHeatmapShape = 'rect' | 'circle' | 'diamond' | 'hexagon';

export type WarHeatmapLine = 'none' | 'label' | 'total';

export interface WarHeatmapRule {
  min?: number;
  max?: number;
  color?: string;
  outline?: boolean;
  label?: string;
}

export interface WarHeatmapNote {
  row: string;
  column: string;
  text: string;
}

export interface WarHeatmapGroup {
  label: string;
  members: string[];
}

export interface WarHeatmapCellContext {
  row: string;
  column: string;
  value: number | null;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WarHeatmapView extends WarChartState {
  zoom: number;
  scrollX: number;
  scrollY: number;
  range: [number, number] | null;
  collapsed: string[];
  rowOrder: string[];
}
