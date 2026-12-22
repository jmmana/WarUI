import { handleEnqueueAnnouncement } from './slider-announce.js';
import { formatExternalValue } from './slider-value.js';
import { isInteractionLockedState } from './slider-validation-getters.js';
import { isVisuallyReversedState } from './slider-locale-props.js';
import { getEffectiveOrientation } from './slider-scale-getters.js';
import { getNormalizedRatingStops, isNeutralUntouchedState, getNormalizedStops } from './slider-option-getters.js';
import { buildSliderKeymapEntries, type WarSliderItemSemantics, type WarSliderKeymapEntry } from './slider-model.js';
import type { WarSliderChangeSummaryDetail } from './slider-feature-event-types.js';
import type { SliderHost } from './slider-host.js';
import { getShadowActiveElement } from './slider-observers.js';
import { formatRawValue } from './slider-format.js';

/** Executes getKeymapEntries for the slider. */
export function getKeymapEntries(host: SliderHost): WarSliderKeymapEntry[] {
  return buildSliderKeymapEntries({
    customKeymap: host.keymap,
    vertical: getEffectiveOrientation(host) === 'vertical',
    visuallyReversed: isVisuallyReversedState(host),
    holdToFill: host.holdToFill,
    descriptions: {
      increment: host.getMessage('sliderKeyIncrement'),
      decrement: host.getMessage('sliderKeyDecrement'),
      pageUp: host.getMessage('sliderKeyPageUp'),
      pageDown: host.getMessage('sliderKeyPageDown'),
      min: host.getMessage('sliderKeyMin'),
      max: host.getMessage('sliderKeyMax'),
      fine: host.getMessage('sliderKeyFine'),
      coarse: host.getMessage('sliderKeyCoarse'),
      hold: host.getMessage('sliderKeyHold'),
      dismiss: host.getMessage('sliderKeyDismiss'),
      reset: host.getMessage('sliderKeyReset'),
      tooltip: host.getMessage('sliderKeyTooltip'),
    },
  });
}

/** Executes getKeymapHelpText for the slider. */
export function getKeymapHelpText(host: SliderHost): string {
  return host.getKeymapEntries()
    .map((entry) => `${entry.key}: ${entry.description}`)
    .join('; ');
}

/** Executes getFocusedTarget for the slider. */
export function getFocusedTarget(host: SliderHost): string | null {
  const active = getShadowActiveElement(host);
  if (!active) return null;
  return (
    active.getAttribute('part') ||
    active.getAttribute('role') ||
    active.tagName.toLowerCase()
  );
}

/** Describes the items of a stops slider. */
function describeStopItems(host: SliderHost, stops: ReturnType<typeof getNormalizedStops>): WarSliderItemSemantics[] {
  const currentIdx = Math.round(host.internalRaw);
  return stops.map((stop, idx) => ({
    index: idx,
    posinset: idx + 1,
    setsize: stops.length,
    role: 'slider-stop',
    name: stop.label,
    value: String(stop.key),
    rawValue: stop.index,
    selected: idx === currentIdx,
    disabled: host.disabled,
    hidden: false,
  }));
}

/** Describes the items of a rating slider. */
function describeRatingItems(host: SliderHost): WarSliderItemSemantics[] {
  const rStops = getNormalizedRatingStops(host);
  return rStops.map((stop, idx) => ({
    index: idx,
    posinset: idx + 1,
    setsize: rStops.length,
    role: 'button',
    name: stop.label,
    value: String(stop.value),
    rawValue: stop.value,
    selected:
      !isNeutralUntouchedState(host) &&
      Math.abs(stop.value - host.internalRaw) < 1e-6,
    disabled: isInteractionLockedState(host),
    hidden: false,
  }));
}

/** Describes the items of a preset slider. */
function describePresetItems(
  host: SliderHost,
  presets: NonNullable<SliderHost['presets']>,
): WarSliderItemSemantics[] {
  return presets.map((preset, idx) => {
    const parsed = host.parseExternalInput(preset.value);
    const raw = parsed?.raw ?? idx;
    return {
      index: idx,
      posinset: idx + 1,
      setsize: presets.length,
      role: 'button',
      name: preset.label,
      value: String(preset.value),
      rawValue: raw,
      selected: parsed !== null && Math.abs(raw - host.internalRaw) < 1e-6,
      disabled: isInteractionLockedState(host) || Boolean(preset.disabled),
      hidden: false,
    };
  });
}


/** Executes getItemSemantics for the slider. */
export function getItemSemantics(host: SliderHost): WarSliderItemSemantics[] {
  const stops = getNormalizedStops(host);
  if (stops.length > 0) return describeStopItems(host, stops);

  if (host.rating) return describeRatingItems(host);

  if (host.presets && host.presets.length > 0) return describePresetItems(host, host.presets);

  const posinset =
    host.ariaPosinset !== null && Number.isFinite(host.ariaPosinset)
      ? Math.max(1, Math.round(host.ariaPosinset))
      : 1;
  const setsize =
    host.ariaSetsize !== null && Number.isFinite(host.ariaSetsize)
      ? Math.max(posinset, Math.round(host.ariaSetsize))
      : 1;
  return [
    {
      index: posinset - 1,
      posinset,
      setsize,
      role: 'slider',
      name: host.getAccessibleName(),
      value: host.getFormattedValue(true),
      rawValue: host.internalRaw,
      selected: host.isFocused,
      disabled: host.disabled,
      hidden: host.hasAttribute('hidden'),
    },
  ];
}

/** Executes buildChangeSummaryData for the slider. */
export function computeChangeSummaryData(host: SliderHost): { summary: string; delta: number; from: number | string | Date; to: number | string | Date; updates: number; } {
  const baseline = host.isChangeInitialized
    ? host.changeBaselineRaw
    : host.internalRaw;
  const delta = Number((host.internalRaw - baseline).toFixed(6));
  const fromExt = formatExternalValue(host, baseline);
  const toExt = host.getValue();
  if (Math.abs(delta) < 1e-6) {
    return {
      summary: host.getMessage('sliderChangeNone'),
      delta: 0,
      from: fromExt,
      to: toExt,
      updates: host.changeUpdateCount,
    };
  }
  const label = host.getAccessibleName();
  const fromText = formatRawValue(host, baseline, true);
  const toText = formatRawValue(host, host.internalRaw, true);
  const deltaAbs = Math.abs(delta);
  const baseSummary =
    delta > 0
      ? host.getMessage('sliderChangeIncreased', {
          label,
          delta: String(deltaAbs),
          from: fromText,
          to: toText,
        })
      : host.getMessage('sliderChangeDecreased', {
          label,
          delta: String(deltaAbs),
          from: fromText,
          to: toText,
        });
  const summary =
    host.changeUpdateCount > 1
      ? host.getMessage('sliderChangeUpdatesCount', {
          summary: baseSummary,
          count: host.changeUpdateCount,
        })
      : baseSummary;
  return {
    summary,
    delta,
    from: fromExt,
    to: toExt,
    updates: host.changeUpdateCount,
  };
}

/** Computes the changeSummary value for the slider. */
export function getChangeSummary(host: SliderHost): string {
  return host.createChangeSummaryData().summary;
}

/** Executes describeChanges for the slider. */
export function formatChangeSummary(host: SliderHost, announce = true, resetBaseline = false): string {
  const data = host.createChangeSummaryData();
  host.dispatchEvent(
    new CustomEvent<WarSliderChangeSummaryDetail>('war-slider-change-summary', {
      detail: data,
      bubbles: true,
      composed: true,
    }),
  );
  if (announce && host.isConnected) {
    handleEnqueueAnnouncement(host, 'custom', data.summary);
  }
  if (resetBaseline) {
    host.changeBaselineRaw = host.internalRaw;
    host.changeUpdateCount = 0;
    host.isChangeInitialized = true;
  }
  return data.summary;
}
