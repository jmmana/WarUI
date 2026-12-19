import { defineWarElement } from '../../base/registration.js';
import { getSliderSharedObserverStats, type WarSliderSharedObserverStats } from './slider-reliability.js';
import { en as sliderEnglish } from '@warlockcode/warui-core/i18n/messages/slider';
import { registerMessages } from '../../base/messages.js';
import { sliderFeatures } from './slider-features.js';
import { SliderValuePropertiesBase } from './slider-base-value-properties.js';
import { SliderLocalePropertiesBase } from './slider-base-locale-properties.js';
import { SliderInteractionScalePropertiesBase } from './slider-base-interaction-scale-properties.js';
import { SliderAppearancePropertiesBase } from './slider-base-appearance-properties.js';
import { SliderValidationPropertiesBase } from './slider-base-validation-properties.js';
import { SliderMediaPropertiesBase } from './slider-base-media-properties.js';
import { SliderRuntimePropertiesBase } from './slider-base-runtime-properties.js';
import { SliderStatePropertiesBase } from './slider-base-state-properties.js';
import { SliderSlottedStatePropertiesBase } from './slider-base-slotted-state-properties.js';
import { sliderTokens } from './slider-theme.js';
import { sliderStyles } from './slider-styles.js';

registerMessages('slider', 'en', sliderEnglish);

export * from './slider-public-types.js';
import './slider-event-map.js';

/**
 * A form-associated single-value slider supporting numeric, date, time,
 * duration, and named-stop value models, controlled mode, percentage/relative
 * display, reversed/vertical orientation, two-way linked value displays, and
 * pointer/track/keyboard/wheel/magnet/touch/button/hold interactions.
 *
 * @tag war-slider
 * @fires {CustomEvent} war-slider-locale-change - Fired when the resolved locale or writing direction changes at runtime.
 * @fires {CustomEvent} war-slider-zone-change - Fired when the slider enters or leaves a threshold zone.
 * @fires {CustomEvent} war-slider-clamp - Fired when an out-of-range value is clamped to min/max.
 * @fires {CustomEvent} war-slider-invalid - Fired when validation fails.
 * @fires {CustomEvent} war-slider-preset-select - Fired when a quick preset button is activated.
 * @fires {CustomEvent} war-slider-warning-confirm - Fired when the user confirms a soft-limit warning.
 * @fires {CustomEvent} war-slider-link-update - Fired when linked sliders rebalance to maintain a total.
 * @fires {CustomEvent} war-slider-submit - Fired when a submission starts (cancelable).
 * @fires {CustomEvent} war-slider-submit-success - Fired when a submission succeeds.
 * @fires {CustomEvent} war-slider-submit-error - Fired when a submission fails.
 * @fires {CustomEvent} war-slider-error - Fired when a runtime error boundary contains a renderer, adapter, formatter, or handler error.
 * @fires {CustomEvent} war-slider-submit-cancel - Fired when an in-flight submission is canceled.
 * @fires {CustomEvent} war-slider-restore - Fired when a persisted value is restored from storage.
 * @fires {CustomEvent} war-slider-interaction - Analytics-free local usage hook fired on user interactions.
 * @fires {CustomEvent} war-slider-sync-error - Fired when a linked input contains an unparseable value.
 * @fires {CustomEvent} war-slider-keymap-action - Fired when a mapped key executes a slider action.
 * @fires {CustomEvent} war-slider-retry - Fired when the user triggers retry after a loading error.
 * @fires {CustomEvent} war-slider-popover-open - Fired when the floating popover panel opens.
 * @fires {CustomEvent} war-slider-popover-close - Fired when the floating popover panel closes.
 * @fires {CustomEvent} war-slider-popover-apply - Fired when the user clicks Apply inside the floating popover panel.
 * @fires {CustomEvent} war-slider-focus - Fired when the slider thumb receives focus.
 * @fires {CustomEvent} war-slider-blur - Fired when the slider thumb loses focus.
 * @fires {CustomEvent} war-slider-seek - Fired when a video/audio seek position is committed.
 * @fires {CustomEvent} war-slider-mute-change - Fired when audio mute state changes.
 * @fires {CustomEvent} war-slider-zoom-fit - Fired when the zoom Fit control is activated.
 * @fires {CustomEvent} war-slider-zoom-reset - Fired when the zoom Reset control is activated.
 * @fires {CustomEvent} war-slider-stream-update - Fired when a batched live stream update is applied.
 * @fires {CustomEvent} war-slider-device-confirm - Fired when a pending device change is confirmed.
 * @fires {CustomEvent} war-slider-device-error - Fired when a pending device change fails and reverts.
 * @fires {CustomEvent} war-slider-schedule-start - Fired when a timed/scheduled value starts.
 * @fires {CustomEvent} war-slider-schedule-end - Fired when a timed/scheduled value expires and reverts.
 * @fires {CustomEvent} war-slider-schedule-cancel - Fired when an active schedule is canceled.
 * @fires {CustomEvent} war-slider-speed-change - Fired when playback speed or pause state changes.
 * @fires {CustomEvent} war-slider-hydrate - Fired when an SSR slider completes client hydration.
 * @fires {CustomEvent} war-slider-pause-change - Fired when incremental updates are paused or resumed.
 * @fires {CustomEvent} war-slider-feature-load - Fired when a lazy-loaded optional feature finishes loading.
 * @fires {CustomEvent} war-slider-feature-error - Fired when a lazy-loaded optional feature falls back after a load error.
 * @fires {CustomEvent} war-slider-announce - Fired when a polite screen-reader announcement is flushed.
 * @fires {CustomEvent} war-slider-change-summary - Fired when `describeChanges()` produces a change summary.
 * @fires war-slider-input-start - Fired when a user interaction begins (cancelable).
 * @fires war-slider-input - Fired continuously while the value changes (cancelable).
 * @fires war-slider-input-end - Fired when a user interaction finishes.
 * @fires war-slider-change - Fired when a value change is committed (cancelable).
 * @fires war-slider-hold-complete - Fired when a hold-to-fill interaction reaches completion.
 * @fires war-slider-hold-cancel - Fired when a hold-to-fill interaction is released early.
 * @slot thumb - Optional custom content rendered inside the slider thumb.
 * @slot label - Optional custom label markup replacing the default `label` text while preserving the accessible name.
 * @slot header - Optional custom header markup replacing the default header row.
 * @slot tooltip - Optional custom tooltip markup replacing the default floating value bubble content.
 * @slot empty - Optional custom empty-state markup displayed when the slider has no selected value.
 * @slot before - Optional before layer for `compareImages` mode.
 * @slot after - Optional after layer for `compareImages` mode.
 * @csspart base - Outer wrapper of the slider.
 * @csspart header - Optional label and value readout row.
 * @csspart label - Visible label text.
 * @csspart value - Visible formatted value readout.
 * @csspart readout - Positioned current value readout output.
 * @csspart timezone - Explicit time zone badge for date/time axes.
 * @csspart control-row - Wrapper containing optional stepper buttons, end icons, and track.
 * @csspart start-icon - Optional start icon or end adornment.
 * @csspart end-icon - Optional end icon or end adornment.
 * @csspart decrement-button - Optional minus stepper button.
 * @csspart increment-button - Optional plus stepper button.
 * @csspart histogram - Optional distribution histogram behind/above the track.
 * @csspart histogram-bar - Individual bar inside the histogram.
 * @csspart preview - Optional preview strip behind/above the track.
 * @csspart preview-item - Individual item inside the preview strip.
 * @csspart track - Interactive rail container.
 * @csspart rail - Background track bar.
 * @csspart zones - Container for threshold zone bands inside the rail.
 * @csspart zone - Individual threshold zone band.
 * @csspart zone-labels - Container for threshold zone labels.
 * @csspart zone-label - Individual threshold zone label.
 * @csspart fill - Active range fill bar.
 * @csspart marks - Container for mark ticks along the rail.
 * @csspart mark - Individual mark tick marker.
 * @csspart markers - Container for reference markers along the rail.
 * @csspart marker - Individual reference marker.
 * @csspart marker-label - Individual reference marker label.
 * @csspart ticks - Container for scale ticks and labels.
 * @csspart tick - Individual major or minor tick.
 * @csspart tick-label - Individual tick label.
 * @csspart end-labels - Container for min and max end labels.
 * @csspart min-label - Minimum end label.
 * @csspart max-label - Maximum end label.
 * @csspart thumb - Focusable `role="slider"` handle.
 * @csspart bubble - Floating value tooltip/bubble shown during interaction.
 * @csspart tooltip - Alias part on the floating tooltip bubble for `::part(tooltip)`.
 * @csspart empty - Container for the `empty` slot when no value is selected.
 * @csspart step-hint - Active fine/coarse step indicator badge.
 * @csspart stops - Container for named stop ticks and labels.
 * @csspart stop - Individual named stop marker.
 * @csspart reason - Helper note explaining disabled or read-only state.
 * @csspart loader - Animated loading indicator shown while busy.
 * @csspart loading-status - Visible busy status text.
 * @csspart error - Error container shown when `loadingError` is set.
 * @csspart retry-button - Retry button shown when `loadingError` is set.
 * @csspart arc - Interactive SVG container for arc/circular sliders.
 * @csspart arc-rail - Background ring path of an arc/circular slider.
 * @csspart arc-fill - Active ring path of an arc/circular slider.
 * @csspart arc-readout - Center value readout inside an arc/circular slider.
 * @csspart print-summary - Static accessible text summary for print/static rendering.
 * @csspart popover-trigger - Button that opens the floating popover slider.
 * @csspart popover-panel - Floating dialog panel containing the slider.
 * @csspart popover-apply - Apply button inside the floating popover panel.
 * @csspart popover-close - Close button inside the floating popover panel.
 * @csspart keymap - Optional keyboard shortcut reference panel.
 * @csspart text-alternative - Text alternative summary for assistive technology or visible display.
 * @csspart keyboard-alternatives - Pointer-free button controls bar.
 * @csspart change-summary - Concise spoken/visible change summary container.
 * @csspart presets - Container for quick preset buttons.
 * @csspart preset - Individual quick preset button.
 * @csspart validation-error - Validation error message container.
 * @csspart warning - Non-blocking soft-limit warning message container.
 * @csspart warning-confirm - Optional confirm button inside the warning message.
 * @csspart submit-status - Submission success or status message container.
 * @csspart link-status - Linked slider constraint status message.
 * @csspart mute-button - Speaker mute/unmute toggle button for media volume.
 * @csspart buffered - Container for buffered media ranges inside the rail.
 * @csspart buffered-range - Individual buffered range segment.
 * @csspart chapters - Container for video seek chapter markers.
 * @csspart chapter - Individual chapter marker on the seek bar.
 * @csspart effect-preview - Live visual effect preview card for brightness/colour controls.
 * @csspart zoom-controls - Container for zoom Fit and Reset buttons.
 * @csspart zoom-fit - Zoom Fit button.
 * @csspart zoom-reset - Zoom Reset button.
 * @csspart reset-button - Standalone Reset to default button.
 * @csspart pending-marker - Confirmed-value marker on the track while a device update is pending.
 * @csspart pending-status - Status indicator while awaiting device confirmation.
 * @csspart schedule-status - Active schedule timer banner.
 * @csspart schedule-cancel - Cancel button inside the active schedule banner.
 * @csspart compare - Before/after image comparison stage.
 * @csspart compare-before - Before comparison layer.
 * @csspart compare-after - After comparison layer.
 * @csspart compare-before-label - Label for the before comparison layer.
 * @csspart compare-after-label - Label for the after comparison layer.
 * @csspart compare-divider - Draggable divider handle in compare mode.
 * @csspart rating-stops - Container for rating emoji/label stop buttons.
 * @csspart rating-stop - Individual rating stop button.
 * @csspart rating-clear - Clear rating button when a rating is selected.
 * @csspart speed-presets - Container for playback speed preset buttons.
 * @csspart speed-preset - Individual playback speed preset button.
 * @csspart speed-pause - Pause/play toggle button in speed mode.
 * @csspart speed-reset - Reset speed button in speed mode.
 * @csspart speed-preview - Live animation preview indicator scaled by playback speed.
 * @csspart debug - Optional debug diagnostics panel showing model and bounds state.
 * @csspart data-summary - Accessible summary of sampled or windowed large datasets.
 * @csspart partial-status - Notice shown when partial/invalid entries were skipped safely.
 * @csspart lazy-placeholder - Polite status placeholder shown while a lazy feature loads.
 * @csspart diagnostics - Optional local-only diagnostics panel with timings, warnings, and seed replay.
 * @cssprop --war-slider-track-size - Thickness of the track bar.
 * @cssprop --war-slider-track-radius - Border radius of the track bar.
 * @cssprop --war-slider-track-border - Optional border around the track bar.
 * @cssprop --war-slider-thumb-size - Diameter of the slider thumb.
 * @cssprop --war-slider-track-color - Background color of the rail.
 * @cssprop --war-slider-track-hover-color - Background color of the rail on hover.
 * @cssprop --war-slider-fill-color - Color of the active fill bar.
 * @cssprop --war-slider-fill-gradient - Optional gradient override for the active fill bar.
 * @cssprop --war-slider-fill-hover-color - Color of the active fill bar on hover.
 * @cssprop --war-slider-fill-active-color - Color of the active fill bar while dragging.
 * @cssprop --war-slider-thumb-color - Fill color of the thumb.
 * @cssprop --war-slider-thumb-border - Border color of the thumb.
 * @cssprop --war-slider-focus-ring - Focus ring color on `:focus-visible`.
 * @cssprop --war-slider-hover-ring - Hover/press halo color around the thumb.
 * @cssprop --war-slider-bubble-bg - Background color of the floating value bubble.
 * @cssprop --war-slider-bubble-text - Text color of the floating value bubble.
 * @cssprop --war-slider-bubble-border - Border color of the floating value bubble.
 * @cssprop --war-slider-mark-color - Tick mark color along the track.
 * @cssprop --war-slider-vertical-size - Block size of a vertical slider.
 * @cssprop --war-slider-arc-size - Diameter of an arc or circular slider.
 * @cssprop --war-slider-track-tint - Tint color for opacity track image preset.
 */

export class WarSlider extends SliderValuePropertiesBase {

  /** Enables development warnings for `<war-slider>` instances when true. */
  static development = false;

  /** Global toggle allowing test hooks (`data-testid`, `eventLog`) to be stripped in production builds. */
  static testHooksEnabled = true;

  /** Enables or disables test hooks globally across all `<war-slider>` instances. */
  static enableTestHooks(enabled: boolean): void {
    WarSlider.testHooksEnabled = Boolean(enabled);
  }

  /** Returns shared observer pool and formatter cache metrics across all instances. */
  static getSharedObserverStats(): WarSliderSharedObserverStats {
    return getSliderSharedObserverStats();
  }

  /**
   * Documented `--war-slider-*` design token contract.
   * @ignore
   */
  static readonly tokens = sliderTokens;

  static override features = sliderFeatures;

  static override styles = sliderStyles;

  static override properties = {
    ...SliderValuePropertiesBase.properties,
    ...SliderLocalePropertiesBase.properties,
    ...SliderInteractionScalePropertiesBase.properties,
    ...SliderAppearancePropertiesBase.properties,
    ...SliderValidationPropertiesBase.properties,
    ...SliderMediaPropertiesBase.properties,
    ...SliderRuntimePropertiesBase.properties,
    ...SliderStatePropertiesBase.properties,
    ...SliderSlottedStatePropertiesBase.properties,
  };

  /** Scoped custom-element registration helper supporting custom tag names, prefixes, and registries. */
  static registerAs = registerWarSliderAs;
}

const REGISTERED_SLIDER_TAGS = new WeakMap<
  CustomElementRegistry,
  Map<string, CustomElementConstructor>
>();

/** Element type of `<war-slider>`. */
export type WarSliderElement = WarSlider;

defineWarElement('slider', WarSlider);

/**
 * Registers `WarSlider` under a scoped tag name or prefix (idempotent across duplicate calls
 * and isolated across custom element registries / micro-frontends).
 */
export function registerWarSliderAs(
  tagNameOrPrefix = 'war-slider',
  options: { registry?: CustomElementRegistry; asPrefix?: boolean } = {},
): string {
  const clean = tagNameOrPrefix.trim() || 'war-slider';
  const tagName = options.asPrefix
    ? `${clean.replace(/-+$/, '')}-slider`
    : clean.includes('-')
      ? clean
      : `${clean}-slider`;
  const registry = options.registry ?? globalThis.customElements;
  if (!registry) return tagName;
  if (registry.get(tagName)) return tagName;
  let map = REGISTERED_SLIDER_TAGS.get(registry);
  if (!map) {
    map = new Map();
    REGISTERED_SLIDER_TAGS.set(registry, map);
  }
  const existingCtor = map.get(tagName);
  if (existingCtor) return tagName;
  const ScopedWarSlider = class extends WarSlider {};
  map.set(tagName, ScopedWarSlider);
  registry.define(tagName, ScopedWarSlider);
  return tagName;
}

/** Registers `<war-slider>` under a custom tag name (idempotent). */
export function registerWarSlider(tagName = 'war-slider'): string {
  return registerWarSliderAs(tagName);
}
