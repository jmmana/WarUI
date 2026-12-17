import type { WarScrollArea } from './war-scroll-area.js';
import type { PropertyValues } from 'lit';
import type { WarScrollAreaAxis, WarScrollAreaController } from './scroll-area-core.js';
import type { WarScrollAreaMessages } from './scroll-area-messages.js';
import type { WarScrollAreaVisibility, WarScrollAreaVariant, WarScrollAreaShadows, WarScrollAreaEdge, WarScrollAreaCommand, WarScrollAreaMetrics, WarScrollAreaScrollState } from './scroll-area-types.js';

/** Private and protected members of WarScrollArea used by the split modules. */
export interface ScrollAreaInternals {
  announcement: string;
  tip: string;
  pull: string;
  glow: string;
  uid: string;
  controller: WarScrollAreaController | undefined;
  frame: number;
  endTimer: number | undefined;
  hideTimer: number | undefined;
  repeatTimer: number | undefined;
  glowTimer: number | undefined;
  animation: number;
  auto: number;
  autoDelta: { x: number; y: number; };
  inertia: number;
  emittedAt: number;
  lastOverflow: string;
  lastMetrics: string;
  lastEdges: { top: boolean; bottom: boolean; start: boolean; end: boolean; };
  loadedAt: number;
  snapped: number;
  chainSince: number;
  hovering: boolean;
  scrolling: boolean;
  dragging: WarScrollAreaAxis | null;
  activity: string;
  anchorTop: number | undefined;
  wheelPassiveBound: boolean | undefined;
  restored: boolean;
  themed: string[];
  gesture: { id: number; x: number; y: number; lastX: number; lastY: number; vx: number; vy: number; moved: boolean; pull: boolean; } | undefined;
  readonly viewport: HTMLElement | null;
  release(): void;
  observe(): void;
  bindWheel(): void;
  firstUpdated(): void;
  updated(changed: PropertyValues): void;
  readonly config: { variant?: "overlay" | "classic" | "minimal" | "hidden"; size?: "sm" | "md" | "lg"; scrollbarVisibility?: "auto" | "always" | "hover" | "scroll" | "never"; scrollShadows?: "auto" | "shadow" | "fade" | "none"; };
  readonly resolvedVariant: WarScrollAreaVariant;
  readonly resolvedVisibility: WarScrollAreaVisibility;
  readonly resolvedShadows: WarScrollAreaShadows;
  readonly isNative: boolean;
  readonly reducedMotion: boolean;
  readonly resolvedLocale: string;
  readonly text: WarScrollAreaMessages;
  formatNumber(value: number, options?: Intl.NumberFormatOptions): string;
  isolate(value: string): string;
  applyStyles(): void;
  applyTheme(): void;
  items(): HTMLElement[];
  contentChanged(): void;
  offsetOf(node: Element): number;
  jumpToBottom(): void;
  trackLength(axis: WarScrollAreaAxis): number;
  schedule(resized?: boolean): void;
  drawThumbs(state: WarScrollAreaScrollState, metrics: WarScrollAreaMetrics): void;
  drawEdges(state: WarScrollAreaScrollState): void;
  readonly storage: Storage | undefined;
  setPinned(pinned: boolean): void;
  setActivity(): void;
  onScroll: () => void;
  onScrollEnd(): void;
  checkEdges(state: WarScrollAreaScrollState): void;
  showEdge(edge: WarScrollAreaEdge): void;
  shift(pixels: number): void;
  onWheel: (event: WheelEvent) => void;
  onKeyDown: (event: KeyboardEvent) => void;
  run(command: WarScrollAreaCommand): void;
  onClick: (event: MouseEvent) => void;
  followHash(hash: string): boolean;
  tipText(state: WarScrollAreaScrollState): string;
  onThumbDown: (event: PointerEvent) => void;
  repeat(step: () => boolean): void;
  stopRepeat: () => void;
  onTrackDown: (event: PointerEvent) => void;
  arrow(axis: WarScrollAreaAxis, direction: number, label: string): import("lit").TemplateResult<1>;
  onPointerDown: (event: PointerEvent) => void;
  onPointerMove: (event: PointerEvent) => void | undefined;
  onPointerUp: (event: PointerEvent) => void;
  onDragOver: (event: DragEvent) => void | undefined;
  onDragStop: () => void;
  bar(axis: WarScrollAreaAxis): import("lit").TemplateResult<1>;
  render(): import("lit").TemplateResult<1>;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
pinnedState: boolean;
feature<T>(name: string): T | undefined;
renderFeature(name: string, ...args: unknown[]): unknown;
emit<T = unknown>(name: string, detail?: T): boolean;
}

/** WarScrollArea as the split modules see it: public members plus ScrollAreaInternals. */
export type ScrollAreaHost = Pick<WarScrollArea, keyof WarScrollArea> & ScrollAreaInternals;

/** Gives the split modules typed access to the element's private members. */
export function getScrollAreaHost(element: object): ScrollAreaHost {
  return element as unknown as ScrollAreaHost;
}

/** Views a ScrollAreaHost as WarScrollArea for feature and diagnostic calls. */
export function asScrollArea(host: ScrollAreaHost): WarScrollArea {
  return host as unknown as WarScrollArea;
}
