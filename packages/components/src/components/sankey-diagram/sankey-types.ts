import { field } from '../chart-kit/chart-element.js';

export type WarSankeyDiagramLinkColor =
  'source' | 'target' | 'gradient' | 'neutral';

export type WarSankeyDiagramOrientation = 'horizontal' | 'vertical';

export type WarSankeyDiagramLabels = 'outside' | 'inside' | 'none';

export type WarSankeyDiagramPercent = 'none' | 'node' | 'total';

export interface WarSankeyDiagramNode {
  id: string;
  name?: string;
  color?: string;
  group?: string;
  target?: number;
  [field: string]: unknown;
}

export interface WarSankeyDiagramLink {
  id: string;
  source: string;
  target: string;
  value: number;
  raw: unknown;
}

export interface WarSankeyDiagramMetric {
  key: string;
  label: string;
  incoming: number;
  outgoing: number;
  net: number;
  /** Share of the incoming flow that continues, from 0 to 100. */
  conversion: number | undefined;
  loss: number;
}

export interface WarSankeyDiagramIssue {
  kind: 'invalid-value' | 'self-link' | 'missing-end' | 'cycle';
  message: string;
}

export interface WarSankeyDiagramUsage {
  selections: number;
  linkClicks: number;
  edits: number;
  searches: number;
}
