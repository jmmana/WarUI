import { WarRangeSliderBaseValueProperties } from './range-slider-base-value-properties.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { RANGE_SLIDER_CATALOG } from './range-slider-shared.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import type { WarRangeSliderTextFormat } from './range-slider-types.js';
import type { WarRangeSliderValue } from './range-slider-model.js';

/** Private state, timers and observers shared by every part of the range slider. */
export abstract class WarRangeSliderBaseState extends WarRangeSliderBaseValueProperties {
  /** Last 50 events of this element, for tests and debugging. */
  readonly eventLog: { type: string; at: number; detail: unknown }[] = [];
  private readonly internals =
    typeof this.attachInternals === 'function' ? this.attachInternals() : null;
  private readonly localize = new LocalizeController(this, RANGE_SLIDER_CATALOG);
  private readonly live = new LiveRegionController(this);
  private points: number[] = [];
  private initial: number[] | null = null;
  private committed: number[] = [];
  private active = 0;
  private dragging: { all: boolean; start: number; from: number[] } | null =
    null;
  private timers = new Map<string, ReturnType<typeof setTimeout>>();
  private undoStack: number[][] = [];
  private redoStack: number[][] = [];
  private touchedFlag = false;
  private disabledByForm = false;
  private thrown = '';
  private view: [number, number] | null = null;
  private width = 0;
  private visible = true;
  private viewObserver: IntersectionObserver | undefined;
  private lazyFormat: WarRangeSliderTextFormat | null = null;
  private lazyRequested = false;
  private dismissed = false;
  private entry = '';
  private stats: Record<string, number> = {};
  private renders = 0;
  private lastRenderMs = 0;
  private renderStart = 0;
  private streamLast = 0;
  private streamPending: WarRangeSliderValue | null = null;
  private selfUpdate = false;
}
