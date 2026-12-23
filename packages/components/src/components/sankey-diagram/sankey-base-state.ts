import { WarChartElement } from '../chart-kit/chart-element.js';
import type { WarSankeyDiagramLink, WarSankeyDiagramNode, WarSankeyDiagramIssue, WarSankeyDiagramUsage } from './sankey-types.js';
import type { SankeyLayout } from './sankey-layout.js';

/** Private state shared by every part of the sankey diagram. */
export abstract class SankeyBaseState extends WarChartElement {
  private links: WarSankeyDiagramLink[] = [];

  private names = new Map<string, WarSankeyDiagramNode>();

  private issueList: WarSankeyDiagramIssue[] = [];

  private reported = '';

  private layout: SankeyLayout | undefined;

  private shown: WarSankeyDiagramLink[] = [];

  private baseline: unknown[] | undefined;

  private usage: WarSankeyDiagramUsage = {
    selections: 0,
    linkClicks: 0,
    edits: 0,
    searches: 0,
  };

  private compareCache:
    { data: unknown[]; totals: Map<string, number> } | undefined;

  private traceLinks = new Set<string>();

  private geometry = { left: 10, top: 10, length: 300, breadth: 200 };
}
