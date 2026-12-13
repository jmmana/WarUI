import type { WarAccordionItem } from './war-accordion-item.js';

export type WarAccordionDragHandle = 'header' | 'handle';
export type WarAccordionReorderSource = 'pointer' | 'keyboard' | 'api';
export interface WarAccordionReorderDetail {
  itemId: string;
  fromIndex: number;
  toIndex: number;
  order: string[];
  source: WarAccordionReorderSource;
}
/** Templates use {title}, {position} and {total}. */
export interface WarAccordionReorderAnnouncements {
  grab: string;
  move: string;
  drop: string;
  cancel: string;
}
export interface DragState {
  item: WarAccordionItem;
  startX: number;
  startY: number;
  started: boolean;
  touchReady: boolean;
  timer?: ReturnType<typeof setTimeout>;
}
