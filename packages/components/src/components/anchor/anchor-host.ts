import type { WarElement } from '../../base/war-element.js';
import type { WarAnchorItem } from './anchor-model.js';
import type { WarAnchorMessages } from './anchor-messages.js';
import type { WarAnchor } from './war-anchor.js';

/** Every private member the chain classes of the anchor share. */
export interface AnchorHostInternals {
  unwatch: (() => void) | undefined;
  mutations: MutationObserver | undefined;
  waiting: MutationObserver | undefined;
  resizer: ResizeObserver | undefined;
  timer: number | undefined;
  lockTimer: number | undefined;
  frame: number;
  isNarrow: boolean;
  discovered: WarAnchorItem[] | undefined;
  loaded: readonly WarAnchorItem[] | undefined;
  locale: string;
  measures: number;
  scroller: HTMLElement | null;
  view: Window | null;
  ratio: number;
  fixedOffset: number;
  sectionRatio: number;
  applyMarkRead: (id: string) => void;
  lockedUntil: string;
  values: string[];
  emitValue: (name: string, detail: unknown, cancelable?: boolean) => boolean;
  note: string;
  getText: (key: keyof WarAnchorMessages, values?: Record<string, string>) => string;
  getLink: (id: string) => HTMLElement | null;
  read: Set<string>;
  readonly stats: Map<string, number>;
  renders: number;
  lastSummary: string;
  applyInteraction: (type: string, id: string) => void;
  getMeta: (item: WarAnchorItem) => string;
  folded: string[];
  applyFollow: (event: MouseEvent, item: WarAnchorItem, href: string) => void;
  listScroll: number;
  getHeadingText: (count: number) => string;
  readonly applyKeys: (event: KeyboardEvent) => void;
  applyGlide: (box: HTMLElement | null, to: number) => Promise<void>;
  openHash: () => Promise<void>;
  applySchedule: () => void;
  applyValue: () => void;
  applyRead: () => void;
  applyAttach: () => void;
  applyDiscover: () => void;
  isReady: boolean;
}

/** The element with its private members visible to the base classes. */
export type AnchorHost = Pick<WarAnchor, keyof WarAnchor> & AnchorHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getAnchorHost(element: WarElement): AnchorHost {
  return element as unknown as AnchorHost;
}
