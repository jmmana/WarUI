import type { TemplateResult } from 'lit';

export interface KanbanColumn {
  readonly id: string;
  readonly title: string;
  readonly flex?: number;
  readonly width?: number;
  readonly minWidth?: number;
  readonly maxWidth?: number;
  readonly headerTemplate?: KanbanColumnTemplate;
  readonly footerTemplate?: KanbanColumnTemplate;
}

export interface KanbanColumnContext {
  readonly column: KanbanColumn;
  readonly cardCount: number;
  readonly isCollapsed: boolean;
}

export type KanbanColumnTemplate = (
  context: KanbanColumnContext,
) => TemplateResult | HTMLElement | null;

export interface KanbanCard {
  readonly id: string;
  readonly title: string;
  readonly [field: string]: unknown;
}

export interface KanbanBoardContext {
  readonly totals: {
    readonly totalCards: number;
    readonly perColumn: ReadonlyMap<string, number>;
  };
}

export type BoardTemplate = (
  context: KanbanBoardContext,
) => TemplateResult | HTMLElement | null;

export type KanbanHeightMode = 'auto' | 'fixed' | 'fill-parent';

export type KanbanWidthMode = 'fixed' | 'fluid';
