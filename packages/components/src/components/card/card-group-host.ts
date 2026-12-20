import type { TemplateResult } from 'lit';
import type { CardLocalize } from './card-i18n.js';
import type { CompositionGuard } from './card-format.js';
import type {
  BatchGate,
  AutoProps,
  VirtualRange,
  CardStorage,
  GroupCard,
} from './card-group.js';
import type { PropertyValues } from 'lit';
import type { WarCardBatch } from './war-card-group.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarCardGroup } from './war-card-group.js';

/** Private members of WarCardGroup that the split files use. */
export interface CardGroupInternals {
  unwatchTheme: (() => void) | undefined;
  themeApplied: boolean;
  densityApplied: boolean;
  inlineWidth: number;
  announcement: string;
  isEmpty: boolean;
  scrollOffset: number;
  i18n: CardLocalize;
  composition: CompositionGuard;
  gate: BatchGate;
  auto: AutoProps;
  autoName: string;
  saved: WeakMap<HTMLElement, boolean>;
  sizes: Map<number, number>;
  cache: Map<number, unknown>;
  batchApi?: WarCardBatch;
  explicit: boolean;
  force: boolean;
  dirty: boolean;
  applying: boolean;
  fromUser: boolean;
  restored: boolean;
  mounted: boolean;
  autoRole: boolean;
  autoLabel: boolean;
  recover: boolean;
  lastCards: HTMLElement[];
  natural: HTMLElement[];
  shown: Set<HTMLElement>;
  lastSelection: string;
  lastResult: string;
  lastSortKey: string;
  lastSortOrder: string;
  wasSorted: boolean;
  running: Animation[];
  range: VirtualRange;
  viewportPx: number;
  resizer?: ResizeObserver;
  widthObserver?: ResizeObserver;
  lastColumns: number;
  syncTheme(): void;
  syncDensity(): void;
  willUpdate(changed: PropertyValues): void;
  updated(changed: PropertyValues): void;
  identity(): { id: string; label: string };
  estimate(): number;
  itemList(): unknown[];
  storageOf(): CardStorage | undefined;
  visibleCards(): HTMLElement[];
  say(text: string): void;
  syncAria(): void;
  filterActive(): boolean;
  emptyText(): string;
  render(): TemplateResult<1>;
  renderVirtual(): TemplateResult<1>;
  itemContent(index: number, item: unknown): unknown;
  renderItemSafe(item: unknown, index: number): unknown;
  onScroll: (event: Event) => void;
  measure(): void;
  endBatch(): void;
  onSlot: () => void;
  reconcile(changed: PropertyValues): void;
  applyMode(cards: GroupCard[]): void;
  selectedIds(cards: GroupCard[]): string[];
  applyExpansion(cards: GroupCard[], changed: PropertyValues): void;
  applyFilter(cards: GroupCard[]): GroupCard[];
  applySort(cards: GroupCard[]): void;
  reduceMotion(): boolean;
  reorderCards(cards: GroupCard[], target: HTMLElement[]): void;
  focusRecovery(): void;
  staggerMode(): 'none' | 'enter' | 'exit' | 'both';
  playEntrance(matched: HTMLElement[]): void;
  cancelPlay(): void;
  play(phase: 'enter' | 'exit', cards: HTMLElement[]): Promise<void>;
  restore(cards: GroupCard[]): void;
  save(): void;
  ownCard(event: Event): GroupCard | undefined;
  onExpand: (event: Event) => void;
  onSelect: (event: Event) => void;
  accepts(card: HTMLElement, source: WarCardGroup): boolean;
  mark(state: 'valid' | 'invalid' | 'none'): void;
  onDragStart: (event: Event) => void;
  foreignDrag(
    event: Event,
  ): { card: HTMLElement; origin: WarCardGroup } | undefined;
  onDragOver: (event: DragEvent) => void;
  onDragLeave: (event: DragEvent) => void;
  onDrop: (event: DragEvent) => void;
  onDragEnd: () => void;
  indexAt(event: DragEvent): number;
  onKeydown: (event: KeyboardEvent) => void;
}

/** WarCardGroup as the split files see it: its public members plus CardGroupInternals. */
export type CardGroupHost = Pick<WarCardGroup, keyof WarCardGroup> &
  CardGroupInternals;

/** Gives the split files typed access to the element's private members. */
export function getCardGroupHost(element: WarElement): CardGroupHost {
  return element as unknown as CardGroupHost;
}

/** Gives the split files the element as the full WarCardGroup type. */
export function getCardGroupElement(element: WarElement): WarCardGroup {
  return element as unknown as WarCardGroup;
}
