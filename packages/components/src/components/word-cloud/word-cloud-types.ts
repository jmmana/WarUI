import { field } from '../chart-kit/chart-element.js';

export type WarWordCloudPalette =
  'default' | 'categorical' | 'sequential' | 'sentiment' | 'monochrome';

export type WarWordCloudHoverEffect = 'highlight' | 'scale' | 'none';

export type WarWordCloudVariant =
  'default' | 'bordered' | 'borderless' | 'elevated';

export type WarWordCloudLayoutMode = 'unified' | 'clustered';

export interface WarWordCloudWord {
  text: string;
  value: number;
  category?: string;
  delta?: number;
  href?: string;
  [field: string]: unknown;
}

export interface WarWordCloudStats {
  tokens: number;
  unique: number;
  shown: number;
  hidden: number;
  placed: number;
  unplaced: number;
  total: number;
}

export interface WarWordCloudLayoutItem {
  key: string;
  text: string;
  x: number;
  y: number;
  size: number;
  angle: number;
  placed: boolean;
}

export interface WarWordCloudDiagnostic {
  kind: 'no-label' | 'small-text' | 'unplaced';
  message: string;
}
