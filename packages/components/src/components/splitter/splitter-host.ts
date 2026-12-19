import type { WarSplitter } from './war-splitter.js';
import type { PropertyValues, TemplateResult } from 'lit';
import type { WarSplitterLimits } from './splitter-model.js';
import type { WarSplitterCause, WarSplitterLayout, WarSplitterBreakpoint, Info } from './splitter-types.js';

/** Private and protected members of WarSplitter used by the split modules. */
export interface SplitterInternals {
  items: Info[];
  order: number[];
  collapsed: Set<number>;
  closed: Set<number>;
  auto: Set<number>;
  pixels: number[];
  maximized: number;
  extent: { width: number; height: number; };
  drawerOpen: boolean;
  ghost: number | null;
  drag: { id: number; divider: number; from: number; start: number[]; layout: WarSplitterLayout; moved: boolean; } | null;
  undoStack: WarSplitterLayout[];
  redoStack: WarSplitterLayout[];
  dragged: number;
  zone: { key: number; zone: "start" | "end" | "tab"; } | null;
  stacks: number[][];
  floats: Map<number, { x: number; y: number; at: number; }>;
  reported: string[];
  mutations: MutationObserver | undefined;
  ready: boolean;
  collect(): void;
  readonly ordered: Info[];
  readonly shown: Info[];
  readonly rule: WarSplitterBreakpoint;
  readonly drawer: boolean;
  readonly total: number;
  readonly dividerSize: number;
  readonly rem: number;
  limitsFor(list: Info[]): WarSplitterLimits[];
  specs(list: Info[]): (string | undefined)[];
  compute(): void;
  write(layout: WarSplitterLayout): void;
  announceCollapse(key: number, collapsed: boolean): void;
  checkpoint(): void;
  persist(): void;
  share(cause: WarSplitterCause): void;
  paneName(key: number): string;
  readonly defaultKeys: Record<string, string>;
  specsFrom(pixels: number[], list: Info[]): string[];
  moved(start: number[], divider: number, delta: number, list: Info[]): number[];
  apply(pixels: number[], cause: WarSplitterCause): boolean;
  collapseByDrag(start: number[], divider: number, delta: number): number;
  locked(divider: number): boolean;
  point(event: PointerEvent): number;
  onPointerDown(event: PointerEvent, divider: number): void;
  onPointerMove(event: PointerEvent): void;
  onPointerUp(event: PointerEvent): void;
  endDrag(cancelled: boolean): void;
  onKeydown(event: KeyboardEvent, divider: number): void;
  onDblClick(divider: number): void;
  onPanesKey: (event: KeyboardEvent) => void;
  syncScroll(event: Event): void;
  followKeyboard(): void;
  autoCollapse(): void;
  willUpdate(changed?: PropertyValues): void;
  updated(changed: PropertyValues): void;
  stampLazy(): void;
  reportSizes(): void;
  valueOf(divider: number): number;
  divider(index: number, list: Info[]): TemplateResult;
  basis(size: number): string;
  pane(item: Info, index: number, drawer?: boolean): TemplateResult;
  leaveStack(key: number): void;
  stackOf(key: number): number[];
  stepPane(key: number, by: number): void;
  render(): TemplateResult;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
  send(name: string, detail: unknown, cancelable?: boolean): boolean;
  speak(message: string, level?: 'minimal' | 'normal' | 'verbose'): void;
  later(key: string, run: () => void, ms: number): void;
  cancelLater(key: string): void;
  fail(error: unknown): void;
adapt<T>(source: unknown, fallback: T): T;
text(key: string, values?: Record<string, unknown>): string;
isolate(value: string): TemplateResult | string;
format(value: number): string;
swatches(count: number): readonly string[];
load<T>(fallback: T, suffix?: string): T;
store(value: unknown, suffix?: string): void;
save(value: unknown): void;
count(action: string): void;
remember(name: string): void;
emit<T = unknown>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
fire(name: string, detail?: unknown): boolean;
renderStatus(empty: boolean): TemplateResult | null;
renderExtras(): TemplateResult;
kit(body: unknown, part?: string): TemplateResult;
palette: string;
loading: boolean;
error: string;
label: string;
syncing: boolean;
feature<T>(name: string): T | undefined;
renderFeature(name: string, ...args: unknown[]): unknown;
}

/** WarSplitter as the split modules see it: public members plus SplitterInternals. */
export type SplitterHost = Pick<WarSplitter, keyof WarSplitter> & SplitterInternals;

/** Gives the split modules typed access to the element's private members. */
export function getSplitterHost(element: object): SplitterHost {
  return element as unknown as SplitterHost;
}

/** Views a SplitterHost as WarSplitter for feature controller calls. */
export function asSplitter(host: SplitterHost): WarSplitter {
  return host as unknown as WarSplitter;
}
