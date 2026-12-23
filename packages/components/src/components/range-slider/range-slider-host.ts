import type { NormalizedSliderStop } from '../slider/slider-model.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { WarRangeSliderRules, WarRangeSliderValue, WarRangeSliderInput } from './range-slider-model.js';
import type { WarRangeSliderTextFormat, WarRangeSliderSource, WarRangeSliderChangeDetail } from './range-slider-types.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import type { TemplateResult } from 'lit';
import type { WarRangeSlider } from './war-range-slider.js';

/** Private members of WarRangeSlider that the split behavior classes reach through the host view. */
export interface RangeSliderInternals {
  view: [number, number] | null;
  points: number[];
  readonly localize: LocalizeController;
  bounds: { min: number; max: number; };
  rules: WarRangeSliderRules;
  lazyFormat: WarRangeSliderTextFormat | null;
  language: string;
  stopList: NormalizedSliderStop[];
  fail: (error: unknown) => void;
  externalOf: (points: readonly number[]) => WarRangeSliderValue;
  text: (key: string, values?: Readonly<Record<string, string | number>>) => string;
  initial: number[] | null;
  touchedFlag: boolean;
  stats: Record<string, number>;
  renders: number;
  lastRenderMs: number;
  timers: Map<string, number>;
  undoStack: number[][];
  thrown: string;
  load: () => Promise<void>;
  selfUpdate: boolean;
  active: number;
  dismissed: boolean;
  dragging: { all: boolean; start: number; from: number[]; } | null;
  committed: number[];
  redoStack: number[][];
  readonly live: LiveRegionController;
  pointsOf: (value: WarRangeSliderValue | null) => number[];
  rawOf: (input: WarRangeSliderInput | undefined) => number | null;
  applyValue: (value: WarRangeSliderValue | null, source: WarRangeSliderSource) => void;
  move: (index: number, target: number, source: WarRangeSliderSource) => void;
  commit: (source: WarRangeSliderSource) => void;
  thumbs: () => HTMLElement[];
  speak: (message: string, level: "minimal" | "normal" | "verbose") => void;
  thumbName: (index: number) => string;
  thumbText: (index: number, spoken?: boolean) => string;
  single: boolean;
  setPoints: (points: number[]) => boolean;
  finish: (source: WarRangeSliderSource) => void;
  send: <T>(name: string, detail: T, cancelable?: boolean) => boolean;
  detail: (index: number, source: WarRangeSliderSource) => WarRangeSliderChangeDetail;
  now: () => number;
  streamLast: number;
  streamPending: WarRangeSliderValue | null;
  later: (key: string, run: () => void, ms: number) => void;
  disabledByForm: boolean;
  readonly internals: ElementInternals | null;
  shownBounds: { min: number; max: number; };
  lazyRequested: boolean;
  locked: boolean;
  flipped: boolean;
  touch: () => void;
  entry: string;
  at: (raw: number) => number;
  custom: (formatter: WarRangeSliderTextFormat | null, raw: number) => string | null;
  showInvalid: boolean;
  onKeyDown: (event: KeyboardEvent, index: number) => void;
  onWheel: (event: WheelEvent, index: number) => void;
  pointsText: (points: readonly number[]) => string;
  readonly onPointerDown: (event: PointerEvent) => void;
  readonly onPointerMove: (event: PointerEvent) => void;
  readonly onPointerEnd: (event: PointerEvent) => void;
  width: number;
  visible: boolean;
  viewObserver: IntersectionObserver | undefined;
  renderStart: number;
  restore: () => void;
  syncForm: () => void;
  renderControl: () => TemplateResult;
  renderTools: () => unknown;
  renderBase: (label: string, brand: Record<string, string>) => TemplateResult;
}

/** The public surface of WarRangeSlider plus its private members. */
export type RangeSliderHost = Pick<WarRangeSlider, keyof WarRangeSlider> & RangeSliderInternals;

/** Returns the host view of an element, exposing the private members to the split classes. */
export function getRangeSliderHost(element: unknown): RangeSliderHost {
  return element as RangeSliderHost;
}
