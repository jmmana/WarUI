import type { WarChartState } from './chart-types.js';

export type WarHierarchyColorMode =
  'branch' | 'level' | 'category' | 'scale' | 'change';

export type WarHierarchyLabels = 'name' | 'value' | 'percent' | 'all' | 'none';

export interface WarHierarchyNote {
  key: string;
  text: string;
}

export interface WarHierarchyView extends WarChartState {
  root: string;
  collapsed: string[];
  search: string;
  zoom: number;
}
