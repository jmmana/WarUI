import type { WarElement } from '../../base/war-element.js';
import type { WarTimeline } from './war-timeline.js';
import { nothing, type PropertyValues } from 'lit';
import type { WarTimelineAction, WarTimelineEvent, WarTimelineIssue, WarTimelineItem } from './timeline-core.js';
import type { WarTimelineMessages } from './timeline-messages.js';

/** Private and protected members of WarTimeline used by the split modules. */
export interface TimelineInternals {
  announcement: string;
  active: string;
  opened: string;
  hovered: string;
  editing: string;
  menu: string;
  preview: { id: string; mode: string; from: number; delta: number; } | undefined;
  offset: number;
  failure: string;
  themed: string[];
  uid: string;
  items_: WarTimelineItem[];
  issues_: WarTimelineIssue[];
  log_: { type: string; detail: unknown; }[];
  past: WarTimelineEvent[][];
  future: WarTimelineEvent[][];
  cache: Map<string, WarTimelineEvent[]>;
  fired: Set<string>;
  reminderTimer: number | undefined;
  renders: number;
  renderTime: number;
  drag: { id: string; mode: "move" | "resize" | "create" | "range" | "pan"; x: number; y: number; from: number; delta: number; pointer: number; } | undefined;
  lastLocale: string;
  lastWindow: string;
  readonly time: number;
  readonly list: WarTimelineEvent[];
  rebuild(): void;
  visible(): WarTimelineItem[];
  commit(events: WarTimelineEvent[], reason: string, id: string): void;
  apply(events: WarTimelineEvent[], reason: string, id: string): void;
  record(type: string, detail: unknown): boolean;
  indexOf(id: string): number;
  readonly selectedIds: Set<string>;
  eventNode(id?: string): HTMLElement | undefined;
  readonly scroller: HTMLElement | null;
  readonly resolvedLocale: string;
  readonly text: WarTimelineMessages;
  readonly tag: string;
  number(value: number, options?: Intl.NumberFormatOptions): string;
  plural(count: number): string;
  when(item: WarTimelineItem): string;
  amount(value: number): string;
  iso(value: string): string | import("lit").TemplateResult<1>;
  extent(items: readonly WarTimelineItem[]): [number, number];
  readonly pxPerDay: number;
  readonly scaled: boolean;
  snapMs(delta: number): number;
  onKey: (event: KeyboardEvent) => void;
  open(id: string): void;
  time_(event: PointerEvent, canvas: Element): number;
  onPointerDown: (event: PointerEvent) => void;
  onPointerMove: (event: PointerEvent) => void;
  onPointerUp: () => void;
  onScroll: () => void;
  remind(): void;
  willUpdate(changed: PropertyValues): void;
  renderStart: number;
  updated(changed: PropertyValues): void;
  applyStyles(): void;
  drawLinks(): void;
  card(item: WarTimelineItem, flags: string[]): { color: string | undefined; node: import("lit").TemplateResult<1>; };
  typeList: string[];
  typeIndex(type: string): number;
  flags(items: WarTimelineItem[]): (item: WarTimelineItem) => string[];
  actions(item: WarTimelineItem): import("lit").TemplateResult<1>;
  row(item: WarTimelineItem, flags: string[]): import("lit").TemplateResult<1>;
  evenList(items: WarTimelineItem[], flag: (i: WarTimelineItem) => string[]): import("lit").TemplateResult<1>;
  scaledList(items: WarTimelineItem[], [from, to]: [number, number], flag: (i: WarTimelineItem) => string[]): import("lit").TemplateResult<1>;
  axisRow([from, to]: [number, number]): import("lit").TemplateResult<1>;
  canvas(items: WarTimelineItem[]): import("lit").TemplateResult<1>;
  details(id: string, part: string): import("lit").TemplateResult<1> | typeof nothing;
  render(): import("lit").TemplateResult<1>;
  contextActions(): WarTimelineAction[];
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
}

/** WarTimeline as the split modules see it: public members plus TimelineInternals. */
export type TimelineHost = Pick<WarTimeline, keyof WarTimeline> & TimelineInternals;

/** Gives the split modules typed access to the element's private members. */
export function getTimelineHost(element: WarElement): TimelineHost {
  return element as unknown as TimelineHost;
}
