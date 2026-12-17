import { getRatingValue, handleClearRating, handleSelectRatingStop, toggleTooltipByKey, togglePause, applyResetSpeed } from './slider-modes.js';
import { getSliderHost } from './slider-host.js';
import { getSsrMarkup, applyHydrate, applyHydrateFromSsr, parseFromModel, formatToModel, getModel } from './slider-ssr.js';
import { type WarSliderDebugState, type WarSliderAnnouncementCategory, type WarSliderKeymapEntry, type WarSliderItemSemantics } from './slider-model.js';
import { getState } from './slider-portal.js';
import { getEffectiveTestHooks, getEventLog, handleClearEventLog, applyIncrementalUpdate, setPausedState, handleResume } from './slider-reliability-ops.js';
import { getCurrentTime } from './slider-clock.js';
import { type WarSliderEventLogEntry, type WarSliderIncrementalPatch, type WarSliderLazyFeature, type WarSliderLazyFeatureStatus, type WarSliderPerfMetrics, type WarSliderDataSummary, type WarSliderSeedReplayResult, type WarSliderDiagnosticsReport } from './slider-reliability.js';
import { loadFeature, getPerfMetrics, getDataSummary, computeReplaySeed, getDiagnosticsReport } from './slider-diagnostics.js';
import { handleEnqueueAnnouncement, emitAnnouncement, getAccessibleName, formatDescription, getAccessibleDescription } from './slider-announce.js';
import { getKeymapEntries, getKeymapHelpText, getFocusedTarget, getItemSemantics, computeChangeSummaryData, getChangeSummary, formatChangeSummary } from './slider-semantics.js';
import { renderSlider } from './slider-render.js';
import { SliderControlsApiBase } from './slider-base-controls-api.js';

/** Declares the mode, SSR, event log, diagnostics, announcement and render members of the slider. */
export class SliderDiagnosticsApiBase extends SliderControlsApiBase {
  /** Returns the rating as a number once touched/selected, or `null` when `neutralStart` is untouched. */
  getRatingValue(): number | null { return getRatingValue(getSliderHost(this)); }

  /** Clears a selected rating back to the untouched neutral starting state. */
  clearRating(): void { handleClearRating(getSliderHost(this)); }

  private setRatingStop(val: number): void { handleSelectRatingStop(getSliderHost(this), val); }

  private toggleTooltipByKey(): void { toggleTooltipByKey(getSliderHost(this)); }

  /** Toggles pause/resume when `speed` mode is active. */
  togglePause(): boolean { return togglePause(getSliderHost(this)); }

  /** Resets playback speed back to the configured default speed (typically `1x`). */
  resetSpeed(): boolean { return applyResetSpeed(getSliderHost(this)); }

  /** Returns server-safe static HTML markup for SSR pre-rendering. */
  getSsrMarkup(): string { return getSsrMarkup(getSliderHost(this)); }

  /** Public alias for `hydrateFromSsr(emitEvent)` to finalize client hydration. */
  hydrate(emitEvent = true): boolean { return applyHydrate(getSliderHost(this), emitEvent); }

  /** Hydrates SSR-rendered attributes/fallbacks smoothly without value jump. */
  hydrateFromSsr(emitEvent = true): boolean { return applyHydrateFromSsr(getSliderHost(this), emitEvent); }

  /** Converts an external domain/API model into the slider value via `adapter` and applies it. */
  fromModel<TModel = unknown>(model: TModel): number | string | Date | null { return parseFromModel<TModel>(getSliderHost(this), model); }

  /** Converts the current slider value back into the external domain/API shape via `adapter`. */
  toModel<TModel = unknown>(previousModel?: TModel): TModel { return formatToModel<TModel>(getSliderHost(this), previousModel); }

  /** Returns the current slider value converted through `adapter` (or raw external value if no adapter). */
  getModel<TModel = unknown>(): TModel { return getModel<TModel>(getSliderHost(this)); }

  /** Returns a plain JSON-serializable snapshot of the slider's full model, bounds, and interaction state. */
  getState(): WarSliderDebugState { return getState(getSliderHost(this)); }

  override dispatchEvent(event: Event): boolean {
    if (
      getEffectiveTestHooks(getSliderHost(this)) &&
      typeof event.type === 'string' &&
      event.type.startsWith('war-slider-')
    ) {
      const detail: unknown =
        event instanceof CustomEvent ? event.detail : undefined;
      getSliderHost(this).eventLogSeq += 1;
      getSliderHost(this).eventLogEntries.push({
        seq: getSliderHost(this).eventLogSeq,
        name: event.type,
        detail,
        timestamp: getCurrentTime(getSliderHost(this)),
      });
      if (getSliderHost(this).eventLogEntries.length > 100) {
        getSliderHost(this).eventLogEntries.shift();
      }
    }
    return super.dispatchEvent(event);
  }

  /** Returns the capped local log of emitted `war-slider-*` events (empty when test hooks are disabled). */
  get eventLog(): readonly WarSliderEventLogEntry[] { return getEventLog(getSliderHost(this)); }

  /** Clears the in-memory `eventLog` buffer. */
  clearEventLog(): void { handleClearEventLog(getSliderHost(this)); }

  /** Applies incremental data updates, reusing existing DOM elements and queuing when paused or hidden. */
  applyIncrementalUpdate(patch: WarSliderIncrementalPatch | number | string | Date,): boolean { return applyIncrementalUpdate(getSliderHost(this), patch); }

  /** Pauses or resumes incremental updates without tearing down element state. */
  pause(paused = true): boolean { return setPausedState(getSliderHost(this), paused); }

  /** Resumes paused incremental and stream updates and flushes pending data. */
  resume(): boolean { return handleResume(getSliderHost(this)); }

  /** Lazily loads an optional feature module on demand with placeholder status and fallback handling. */
  async loadFeature(feature: WarSliderLazyFeature,): Promise<WarSliderLazyFeatureStatus> { return loadFeature(getSliderHost(this), feature); }

  /** Returns documented frame-budget and render performance metrics for this instance. */
  getPerfMetrics(): WarSliderPerfMetrics { return getPerfMetrics(getSliderHost(this)); }

  /** Returns a summary of large-dataset sampling/windowing and accuracy rules. */
  getDataSummary(): WarSliderDataSummary { return getDataSummary(getSliderHost(this)); }

  /** Deterministically replays a seeded adjustment sequence for regression diagnosis. */
  replaySeed(seed: number | string = getSliderHost(this).lastDiagnosticsSeed): WarSliderSeedReplayResult { return computeReplaySeed(getSliderHost(this), seed); }

  /** Returns a local-only diagnostics report (never transmits data externally; off by default in production). */
  diagnostics(options?: { seed?: number | string }): WarSliderDiagnosticsReport { return getDiagnosticsReport(getSliderHost(this), options); }

  private handleAnnouncementEnqueue(category: WarSliderAnnouncementCategory, text: string,): void { handleEnqueueAnnouncement(getSliderHost(this), category, text); }

  /** Announces a custom message or the current slider state through the single polite live region. */
  announce(message?: string): string { return emitAnnouncement(getSliderHost(this), message); }

  /** Returns the computed accessible name for the slider thumb. */
  getAccessibleName(): string { return getAccessibleName(getSliderHost(this)); }

  /** Returns the readable text alternative summarizing value, bounds, marks, and tooltip. */
  describe(): string { return formatDescription(getSliderHost(this)); }

  /** Returns the full linked accessible description string attached via `aria-describedby`. */
  getAccessibleDescription(): string { return getAccessibleDescription(getSliderHost(this)); }

  /** Returns documented keyboard shortcut entries for help panels and `aria-keyshortcuts`. */
  getKeymapEntries(): WarSliderKeymapEntry[] { return getKeymapEntries(getSliderHost(this)); }

  /** Returns a readable plain-text summary of all keyboard shortcuts. */
  getKeymapHelpText(): string { return getKeymapHelpText(getSliderHost(this)); }

  /** Returns an identifier for the currently focused sub-element inside the slider, or `null`. */
  getFocusedTarget(): string | null { return getFocusedTarget(getSliderHost(this)); }

  /** Exposes item-level semantic metadata (name, value, position, size, state) in logical order. */
  getItemSemantics(): WarSliderItemSemantics[] { return getItemSemantics(getSliderHost(this)); }

  private createChangeSummaryData(): { summary: string; delta: number; from: number | string | Date; to: number | string | Date; updates: number; } { return computeChangeSummaryData(getSliderHost(this)); }

  /** Concise summary of value changes since the initial or last acknowledged state. */
  get changeSummary(): string { return getChangeSummary(getSliderHost(this)); }

  /** Summarises what changed since the last baseline in words and optionally speaks it via the polite live region. */
  describeChanges(announce = true, resetBaseline = false): string { return formatChangeSummary(getSliderHost(this), announce, resetBaseline); }

  override render() { return renderSlider(getSliderHost(this)); }
}
