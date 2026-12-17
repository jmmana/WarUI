import { field } from '../chart-kit/chart-element.js';

export type WarOrgChartConnectorStyle = 'elbow' | 'straight' | 'curve';

export type WarOrgChartShape = 'card' | 'pill' | 'box';

export type WarOrgChartFilterMode = 'dim' | 'hide';

/** A contact shortcut: `field` of the record becomes a `scheme:` link, or whatever `href` returns. */
export interface WarOrgChartAction {
  id: string;
  label: string;
  field: string;
  scheme?: 'mailto' | 'tel' | 'sms' | 'https';
  href?: (value: string) => string;
}

export interface WarOrgChartLink {
  from: string;
  to: string;
  label?: string;
}

export interface WarOrgChartRule {
  when: (record: unknown) => boolean;
  color: string;
  label?: string;
}

export interface WarOrgChartRelations {
  manager: string | undefined;
  peers: string[];
  reports: string[];
  chain: string[];
}

export interface WarOrgChartStats {
  nodes: number;
  roots: number;
  leaves: number;
  levels: number;
  vacant: number;
  averageSpan: number;
  largestSpan: number;
}

export type WarOrgChartSummaryItem = 'people' | 'vacant' | 'levels' | 'span';

export interface WarOrgChartKeymap {
  parent: string;
  child: string;
  previous: string;
  next: string;
  toggle: string;
  first: string;
}

export interface WarOrgChartTourStep {
  key: string;
  text?: string;
}

export interface WarOrgChartUsage {
  selections: number;
  toggles: number;
  searches: number;
  edits: number;
}

export interface WarOrgChartDiff {
  added: string[];
  removed: string[];
  moved: string[];
}
