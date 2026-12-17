import { type WarSliderDataSummary, type WarSliderIncrementalPatch, type WarSliderLazyFeature, type WarSliderLazyFeatureStatus, type WarSliderEventLogEntry, type WarSliderSeedReplayResult } from './slider-reliability.js';
import { handleDocumentVisibilityChange } from './slider-host-events.js';
import { getSliderHost } from './slider-host.js';
import { handleReducedMotionChange, handleForcedColorsChange } from './slider-modes.js';
import { type WarSliderStats } from './slider-model.js';
import { SliderFeatureStateBase } from './slider-base-feature-state.js';

/** Holds the private performance, last-good value, lazy-feature, event log and observer state of the slider. */
export class SliderDiagnosticsStateBase extends SliderFeatureStateBase {
  private perfRenderCount = 0;

  private perfBatchedCount = 0;

  private perfPendingRequestsInCycle = 0;

  private perfTotalRenderMs = 0;

  private perfLastRenderMs = 0;

  private perfMaxRenderMs = 0;

  private perfBudgetExceededCount = 0;

  private perfLayoutReadCount = 0;

  private perfYieldedToInputCount = 0;

  private renderMeasureStartMs = 0;

  private lastGoodRawValue = 0;

  private lastGoodExternalValue: number | string | Date = 0;

  private lastGoodFormatted = '';

  private lastFailedSource: 'renderer' | 'adapter' | 'formatter' | 'handler' | null =
    null;

  private partialDataNotice = '';

  private latestDataSummary: WarSliderDataSummary = {
    totalPoints: 0,
    renderedPoints: 0,
    hiddenPoints: 0,
    method: 'auto',
    windowed: false,
    windowStart: 0,
    windowEnd: 0,
    accuracyNote: '',
  };

  private pendingIncrementalPatch: WarSliderIncrementalPatch | null = null;

  private incrementalUpdateCount = 0;

  private skippedNoopUpdates = 0;

  private lazyFeatureStatuses: Record<WarSliderLazyFeature, WarSliderLazyFeatureStatus> = {
    zoom: 'idle',
    export: 'idle',
    editor: 'idle',
    diagnostics: 'idle',
  };

  private lazyFeaturePromises = new Map<
    WarSliderLazyFeature,
    Promise<WarSliderLazyFeatureStatus>
  >();

  private lazyFeatureModules = new Map<WarSliderLazyFeature, unknown>();

  private eventLogEntries: WarSliderEventLogEntry[] = [];

  private eventLogSeq = 0;

  private diagnosticWarnings: string[] = [];

  private lastDiagnosticsSeed = 'default-seed';

  private lastSeedReplay: WarSliderSeedReplayResult | null = null;

  private previousFocusTarget: HTMLElement | null = null;

  private isHostListenersAttached = false;

  private isDestroyed = false;

  private isVisibilityListenerBound = false;

  private readonly handleDocumentVisibilityChange = (): void => handleDocumentVisibilityChange(getSliderHost(this));

  private readonly dataSummaryId = `war-slider-data-summary-${getSliderHost(this).uid}`;

  private readonly diagnosticsId = `war-slider-diagnostics-${getSliderHost(this).uid}`;

  private reducedMotionMq: MediaQueryList | null = null;

  private forcedColorsMq: MediaQueryList | null = null;

  private readonly handleReducedMotionChange = (e: MediaQueryListEvent): void => handleReducedMotionChange(getSliderHost(this), e);

  private readonly handleForcedColorsChange = (e: MediaQueryListEvent): void => handleForcedColorsChange(getSliderHost(this), e);

  private stats: WarSliderStats = {
    interactions: 0,
    changes: 0,
    drags: 0,
    keyPresses: 0,
    wheelSteps: 0,
    buttonClicks: 0,
    presetSelections: 0,
    resets: 0,
    minValue: null,
    maxValue: null,
    lastValue: null,
    lastInteractionAt: null,
  };
}
