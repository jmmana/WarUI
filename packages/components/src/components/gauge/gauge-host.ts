import type { WarGaugeMessages } from './gauge-messages.js';
import type { WarGaugeDomain } from './gauge-core.js';
import type { WarGaugeRange } from './gauge-types.js';
import type { WarGaugeGeometry } from './gauge-geometry.js';
import type { WarGaugePrimitive } from './gauge-canvas.js';
import type { nothing, TemplateResult } from 'lit';
import type { WarElement } from '../../base/war-element.js';
import type { WarGauge } from './gauge-element.js';

/** Every private member the chain classes of the gauge share. */
export interface GaugeHostInternals {
  group: string;
  internals: ElementInternals | undefined;
  text: WarGaugeMessages;
  limit: (value: number) => number;
  stop: () => void;
  shown: number;
  domain: WarGaugeDomain;
  peak: number | null;
  lastPush: number;
  valueText: (value?: number) => string;
  format: (value: number, extra?: Intl.NumberFormatOptions) => string;
  presetKeys: string;
  offscreen: boolean;
  frame: number;
  still: boolean;
  dragStart: number | null | undefined;
  velocity: number;
  joinGroup: () => void;
  peakTimer: number | undefined;
  syncForm: () => void;
  ratio: (value: number) => number;
  rangeOf: (value: number) => WarGaugeRange | undefined;
  fit: (width?: number | undefined) => void;
  paintCanvas: () => void;
  resolvedLocale: string;
  lastLocale: string;
  lastValue: number | null;
  rangeIndex: number | undefined;
  spoken: () => string;
  announceTimer: number | undefined;
  lastAnnounced: number;
  announcement: string;
  option: <K extends keyof WarGauge>(key: K) => WarGauge[K];
  themed: string[];
  geometry: () => WarGaugeGeometry;
  corner: (thickness: number) => number;
  canvasDraw: boolean;
  scene: WarGaugePrimitive[];
  path: (part: string, d: string, color?: string | undefined, extra?: string) => typeof nothing | TemplateResult<2>;
  readonly uid: string;
  mix: (ratio: number) => string;
  view: { x: number; y: number; width: number; height: number; };
  readonly onKeyDown: (event: KeyboardEvent) => void;
  activate: () => void;
  tip: boolean;
  legend: () => TemplateResult<1>;
  table: () => TemplateResult<1>;
  readonly onPointerDown: (event: PointerEvent) => void | undefined;
  readonly onPointerMove: (event: PointerEvent) => void | undefined;
  readonly onPointerUp: () => void | undefined;
  staticLayer: (g: WarGaugeGeometry) => unknown[];
  valueLayer: (g: WarGaugeGeometry) => unknown[];
  readout: () => typeof nothing | TemplateResult<1>;
  badges: () => TemplateResult<1>[];
  localeChanged: () => void;
  leaveGroup: () => void;
  ratioQuery: MediaQueryList | undefined;
  onRatioChange: () => void;
  canvasObserver: ResizeObserver | undefined;
  observedCanvas: HTMLCanvasElement | undefined;
}

/** The element with its private members visible to the base classes. */
export type GaugeHost = Pick<WarGauge, keyof WarGauge> & GaugeHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getGaugeHost(element: WarElement): GaugeHost {
  return element as unknown as GaugeHost;
}
