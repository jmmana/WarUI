import { LiveRegionController } from '../../controllers/live-region.js';
import { type WarSliderAnnouncementEntry, type WarSliderAnnouncementCategory, type WarSliderKeymapEntry, type WarSliderItemSemantics } from './slider-model.js';
import { handleEnqueueAnnouncement, emitAnnouncement, getAccessibleName, formatDescription, getAccessibleDescription } from './slider-announce.js';
import { getSliderHost } from './slider-host.js';
import { getKeymapEntries, getKeymapHelpText, getFocusedTarget, getItemSemantics, computeChangeSummaryData, getChangeSummary, formatChangeSummary } from './slider-semantics.js';
import { SliderStatePropertiesBase } from './slider-base-state-properties.js';

/** Holds the element ids, live region, announcements, semantics and change summary of the slider. */
export class SliderAccessibilityBase extends SliderStatePropertiesBase {
  private readonly live = new LiveRegionController(this, { debounce: 0 });

  private readonly uid = Math.random().toString(36).slice(2, 9);

  private readonly labelId = `war-slider-label-${this.uid}`;

  private readonly reasonId = `war-slider-reason-${this.uid}`;

  private readonly readoutId = `war-slider-readout-${this.uid}`;

  private readonly previewSummaryId = `war-slider-preview-${this.uid}`;

  private readonly endLabelsId = `war-slider-ends-${this.uid}`;

  private readonly loadingId = `war-slider-loading-${this.uid}`;

  private readonly popoverId = `war-slider-popover-${this.uid}`;

  private readonly errorId = `war-slider-error-${this.uid}`;

  private readonly warningId = `war-slider-warning-${this.uid}`;

  private readonly linkStatusId = `war-slider-link-${this.uid}`;

  private readonly pendingStatusId = `war-slider-pending-${this.uid}`;

  private readonly scheduleStatusId = `war-slider-schedule-${this.uid}`;

  private readonly descriptionId = `war-slider-desc-${this.uid}`;

  private readonly textAlternativeId = `war-slider-alt-${this.uid}`;

  private readonly tooltipId = `war-slider-tooltip-${this.uid}`;

  private readonly keymapId = `war-slider-keymap-${this.uid}`;

  private readonly headerId = `war-slider-header-${this.uid}`;

  private readonly emptyId = `war-slider-empty-${this.uid}`;

  private isMissingLabelWarned = false;

  private announceQueue: WarSliderAnnouncementEntry[] = [];

  private announceBurstTimer: number | null = null;

  private changeBaselineRaw = 0;

  private changeUpdateCount = 0;

  private isChangeInitialized = false;

  private readonly dataSummaryId = `war-slider-data-summary-${this.uid}`;

  private readonly diagnosticsId = `war-slider-diagnostics-${this.uid}`;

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
}
