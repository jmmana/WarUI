import type { WarAccordion } from './war-accordion.js';
import type { WarAccordionItem } from './war-accordion-item.js';
import type { WarAccordionReorder } from './accordion-list-reorder.js';

/** What the reorder classes use of the accordion, protected members included. */
export interface AccordionReorderHost extends Pick<
  WarAccordion,
  | 'ownerDocument'
  | 'addEventListener'
  | 'removeEventListener'
  | 'renderRoot'
  | 'getItems'
  | 'order'
  | 'move'
  | 'moveToSection'
  | 'reorderItem'
  | 'toggleSection'
  | 'dragHandle'
  | 'crossSectionReorder'
  | 'keyboardReorder'
  | 'expandOnDragHover'
  | 'collapsedSections'
> {
  canReorderItems(): boolean;
  isGrouped(): boolean;
  getSiblingIds(section: string | undefined): string[];
  getEntryById(id: string): ReturnType<WarAccordionReorder['getEntryById']>;
  canMoveTo(
    entry: NonNullable<ReturnType<WarAccordionReorder['getEntryById']>>,
    id: string,
    section: string,
    index: number,
  ): boolean;
  emit(name: string, detail: unknown): boolean;
  emitReorderAnnouncement(
    kind: 'grab' | 'move' | 'drop' | 'cancel',
    item: WarAccordionItem,
    position: number,
  ): void;
  focusReordered(item: WarAccordionItem): void;
  readonly sectionOf: Map<string, string>;
  readonly sectionIds: string[];
  stateAnnouncement: string;
}
