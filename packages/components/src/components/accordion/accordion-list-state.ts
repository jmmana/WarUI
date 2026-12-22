import { WarAccordionDisplayProps } from './accordion-list-props-display.js';
import type { WarAccordionPrintOptions } from './accordion-reorder.js';
import { WarAccordionItem } from './war-accordion-item.js';
import type {
  WarAccordionGuard,
  WarAccordionPersistence,
} from './accordion-list-types.js';
import type { WarAccordion } from './war-accordion.js';

/** Fields that several purpose classes share. */
export abstract class WarAccordionState extends WarAccordionDisplayProps {
  readonly measuredHeights = new Map<string, number>();
  protected virtualFrame = 0;
  protected virtualObserver?: ResizeObserver;
  protected virtualOpen = new Set<string>();
  protected focusOwner?: WarAccordionItem;
  protected indices = new Map<string, number>();
  protected sectionOf = new Map<string, string>();
  protected busy = 0;
  protected sectionObserver?: ResizeObserver;
  protected stickyTarget?: EventTarget;
  protected stickyFrame = 0;
  protected readonly stuck = new Set<string>();
  protected sectionLabels = new Map<string, string>();
  protected printState?: {
    expanded: string[];
    hidden: string[];
    scroll: [number, number];
    restore?: Partial<WarAccordionPrintOptions>;
    nested: Array<[WarAccordion, WarAccordion['printMode']]>;
  };
  protected sectionIds: string[] = [];
  protected announceTimer?: ReturnType<typeof setTimeout>;
  protected announcedChanges = new Map<
    string,
    { open: boolean; label: string }
  >();
  protected evicted = new Set<string>();
  protected intentTimers = new Map<
    WarAccordionItem,
    ReturnType<typeof setTimeout>
  >();
  protected deferCancel?: () => void;
  protected intersection?: IntersectionObserver;
  protected resizeObserver?: ResizeObserver;
  protected observed = new Map<Element, WarAccordionItem>();
  protected heights = new Map<WarAccordionItem, number | undefined>();
  protected measureFrame = 0;
  protected bulkGeneration = 0;
  protected cancelStagger?: () => void;
  protected pendingGuards = new Map<WarAccordionItem, Promise<void>>();
  protected guardVersions = new Map<WarAccordionItem, number>();
  /** Replaces web storage with your own store. */
  persistence?: WarAccordionPersistence;
  /** Decides each user or API toggle; may answer later. */
  guard?: WarAccordionGuard;
  // ---- search, filter and highlight ----

  protected marks: HTMLElement[] = [];
  protected signature = '';
  protected snapshot?: string[];
  protected touched = new Set<string>();
  protected force: 'query' | 'predicate' | undefined;
  protected registeredPrefix?: string;
}
