import type { WarElement } from '../../base/war-element.js';
import type { WarSparkline } from './war-sparkline.js';
import { nothing, type PropertyValues } from 'lit';
import type { WarSparklinePoint } from './sparkline-core.js';
import type { WarSparklineMessages } from './sparkline-messages.js';
import type { WarSparklineThreshold, WarSparklinePointDetail, WarSparklineMetrics, Shape, Series, Scene } from './sparkline-types.js';

/** Private and protected members of WarSparkline used by the split modules. */
export interface SparklineInternals {
  tip: { text: string; x: number; y: number; } | null;
  announcement: string;
  boxWidth: number;
  boxHeight: number;
  visible: boolean;
  uid: string;
  model: Series[];
  scene: Scene;
  metrics: WarSparklineMetrics;
  pending: unknown[];
  held: unknown[];
  frame: number;
  interacting: boolean;
  stopSource: (() => void) | undefined;
  resizeTimer: number | undefined;
  announceTimer: number | undefined;
  tipTimer: number | undefined;
  lastAnnounce: number;
  audio: AudioContext | undefined;
  seenObserver: IntersectionObserver | undefined;
  job: { worker: Worker; url: string; done: () => void; } | undefined;
  workerPoints: Map<number, WarSparklinePoint[]>;
  errorCause: string;
  tabIndexSet: boolean;
  release(): void;
  observeBox(): void;
  resize(rect: { width: number; height: number }): void;
  joinGroup(): void;
  leaveGroup(): void;
  subscribeSource(): void;
  flush(): void;
  resume(): void;
  readonly count: number;
  readonly resolvedLocale: string;
  readonly text: WarSparklineMessages;
  build(): void;
  startWorker(order: number, points: WarSparklinePoint[], limit: number): WarSparklinePoint[];
  working: Promise<void> | undefined;
  readonly mirrored: boolean;
  draw(): void;
  drawPie(shapes: Shape[], positions: Scene['positions']): void;
  drawBullet(shapes: Shape[], positions: Scene['positions']): void;
  drawCartesian(shapes: Shape[], positions: Scene['positions'], width: number, height: number): void;
  thresholdList(): WarSparklineThreshold[];
  trendDirection(delta: number): 'up' | 'down' | 'flat';
  trendColor(delta: number): string;
  drawMarkers(shapes: Shape[], map: Map<number, { x: number; y: number }>, main: Series, values: (number | null)[]): void;
  problem(): '' | 'empty' | 'short' | 'invalid';
  detail(index: number, order?: number): WarSparklinePointDetail | null;
  pointText(index: number): string;
  triggers(name: string): boolean;
  placeTip(): void;
  fitTip(): void;
  say(index: number): void;
  nearest(event: { clientX: number; clientY: number }): number;
  engage(): void;
  leave(source: 'pointer' | 'keyboard' | 'touch'): void;
  onMove: (event: PointerEvent) => void;
  onDown: (event: PointerEvent) => void;
  onUp: (event: PointerEvent) => void;
  onClick: (event: MouseEvent) => void;
  onKey(event: KeyboardEvent): void;
  summaryText(): string;
  formatCount(count: number): string;
  readonly resolvedTheme: 'light' | 'dark' | 'high-contrast' | '';
  themeChanged(): void;
  applied: string[];
  applyTokens(): void;
  willUpdate(changed: PropertyValues): void;
  updated(changed: PropertyValues): void;
  readonly usesCanvas: boolean;
  paint(): void;
  renderShapes(): import("lit").TemplateResult<2>[];
  renderActive(): typeof nothing | (typeof nothing | import("lit").TemplateResult<2>)[];
  labelFor(edge: 'start' | 'end'): typeof nothing | import("lit").TemplateResult<1>;
  renderTrend(): typeof nothing | import("lit").TemplateResult<1>;
  render(): import("lit").TemplateResult<1>;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
}

/** WarSparkline as the split modules see it: public members plus SparklineInternals. */
export type SparklineHost = Pick<WarSparkline, keyof WarSparkline> & SparklineInternals;

/** Gives the split modules typed access to the element's private members. */
export function getSparklineHost(element: WarElement): SparklineHost {
  return element as unknown as SparklineHost;
}
