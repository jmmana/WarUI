import type { WarTooltip } from './war-tooltip.js';
import { TooltipReliabilityStateBase } from './tooltip-reliability-base-state.js';


/** Per-instance reliability state: batching, large data, failures, hooks and diagnostics. */
export class TooltipReliability extends TooltipReliabilityStateBase {

  constructor(
    private readonly host: WarTooltip,
    private readonly translate: (
      key: string,
      values?: Record<string, string | number>,
    ) => string,
    private readonly text: () => string,
  ) {
    super();
  }
}

export type { WarTooltipClock, WarTooltipFailureSource, WarTooltipFailure, WarTooltipSummary, WarTooltipDiagnostics, WarTooltipLogEntry, WarTooltipDataState, WarTooltipMetrics } from './tooltip-reliability-registry.js';

export { setTooltipReliability, setTooltipFeature, applyTooltipReliabilityReset, getTooltipMetrics } from './tooltip-reliability-registry.js';

export type { WarTooltipReferenceState } from './tooltip-reliability-references.js';

export { tooltipReferenceStates, getTooltipReplay, tooltipReliabilityStyles } from './tooltip-reliability-references.js';

// Names published in 2.0.0.
export { setTooltipReliability as configureTooltipReliability, setTooltipFeature as registerTooltipFeature, applyTooltipReliabilityReset as resetTooltipReliability, getTooltipMetrics as tooltipMetrics } from './tooltip-reliability-registry.js';
export { getTooltipReplay as tooltipReplay } from './tooltip-reliability-references.js';
