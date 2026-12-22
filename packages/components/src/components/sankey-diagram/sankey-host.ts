import type { WarSankeyDiagramIssue } from './sankey-types.js';
import type { WarSankeyDiagramLink } from './sankey-types.js';
import type { WarSankeyDiagramNode } from './sankey-types.js';
import type { WarSankeyDiagramMetric } from './sankey-types.js';
import type { SankeyLayout } from './sankey-layout.js';
import type { WarSankeyDiagramUsage } from './sankey-types.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarSankeyDiagram } from './war-sankey-diagram.js';

/** Every private member the chain classes of the sankey-diagram share. */
export interface SankeyHostInternals {
  issueList: WarSankeyDiagramIssue[];
  formatPercent: (value: number, digits?: number) => string;
  feature: <T>(name: string) => T | undefined;
  shown: WarSankeyDiagramLink[];
  names: Map<string, WarSankeyDiagramNode>;
  parse: (records: unknown[]) => { links: WarSankeyDiagramLink[]; issues: WarSankeyDiagramIssue[]; nodes: Map<string, WarSankeyDiagramNode>; };
  links: WarSankeyDiagramLink[];
  nameOf: (key: string) => string;
  reported: string;
  geometry: { left: number; top: number; length: number; breadth: number; };
  compareCache: { data: unknown[]; totals: Map<string, number>; } | undefined;
  metricOf: (key: string) => WarSankeyDiagramMetric;
  layout: SankeyLayout | undefined;
  usage: WarSankeyDiagramUsage;
  traceLinks: Set<string>;
  baseline: unknown[] | undefined;
  onPan: (event: PointerEvent) => void;
  setGeometry: () => void;
  getLayoutOf: (filtered?: boolean) => SankeyLayout | undefined;
}

/** The element with its private members visible to the base classes. */
export type SankeyHost = Pick<WarSankeyDiagram, keyof WarSankeyDiagram> & SankeyHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getSankeyHost(element: WarElement): SankeyHost {
  return element as unknown as SankeyHost;
}
