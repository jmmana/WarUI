import { buildSliderKeymapEntries, type WarSliderItemSemantics, type WarSliderKeymapEntry } from './slider-model.js';
import type { WarSliderChangeSummaryDetail } from './slider-feature-event-types.js';
import type { SliderHost } from './slider-host.js';

/** Executes getKeymapEntries for the slider. */
export function getKeymapEntries(host: SliderHost): WarSliderKeymapEntry[] {
  return buildSliderKeymapEntries({
    customKeymap: host.keymap,
    vertical: host.effectiveOrientation === 'vertical',
    visuallyReversed: host.isVisuallyReversed,
    holdToFill: host.holdToFill,
    descriptions: {
      increment: host.message('sliderKeyIncrement'),
      decrement: host.message('sliderKeyDecrement'),
      pageUp: host.message('sliderKeyPageUp'),
      pageDown: host.message('sliderKeyPageDown'),
      min: host.message('sliderKeyMin'),
      max: host.message('sliderKeyMax'),
      fine: host.message('sliderKeyFine'),
      coarse: host.message('sliderKeyCoarse'),
      hold: host.message('sliderKeyHold'),
      dismiss: host.message('sliderKeyDismiss'),
      reset: host.message('sliderKeyReset'),
      tooltip: host.message('sliderKeyTooltip'),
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
  const active = host.getShadowActiveElement();
  if (!active) return null;
  return (
    active.getAttribute('part') ||
    active.getAttribute('role') ||
    active.tagName.toLowerCase()
  );
}

/** Executes getItemSemantics for the slider. */
export function getItemSemantics(host: SliderHost): WarSliderItemSemantics[] {
  const stops = host.normalizedStops;
  if (stops.length > 0) {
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

  if (host.rating) {
    const rStops = host.normalizedRatingStops;
    return rStops.map((stop, idx) => ({
      index: idx,
      posinset: idx + 1,
      setsize: rStops.length,
      role: 'button',
      name: stop.label,
      value: String(stop.value),
      rawValue: stop.value,
      selected:
        !host.isNeutralUntouched &&
        Math.abs(stop.value - host.internalRaw) < 1e-6,
      disabled: host.isInteractionLocked,
      hidden: false,
    }));
  }

  if (host.presets && host.presets.length > 0) {
    return host.presets.map((preset, idx) => {
      const parsed = host.parseExternalInput(preset.value);
      const raw = parsed?.raw ?? idx;
      return {
        index: idx,
        posinset: idx + 1,
        setsize: host.presets!.length,
        role: 'button',
        name: preset.label,
        value: String(preset.value),
        rawValue: raw,
        selected: parsed !== null && Math.abs(raw - host.internalRaw) < 1e-6,
        disabled: host.isInteractionLocked || Boolean(preset.disabled),
        hidden: false,
      };
    });
  }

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
      selected: host.focused,
      disabled: host.disabled,
      hidden: host.hasAttribute('hidden'),
    },
  ];
}

/** Executes buildChangeSummaryData for the slider. */
export function computeChangeSummaryData(host: SliderHost): { summary: string; delta: number; from: number | string | Date; to: number | string | Date; updates: number; } {
  const baseline = host.changeInitialized
    ? host.changeBaselineRaw
    : host.internalRaw;
  const delta = Number((host.internalRaw - baseline).toFixed(6));
  const fromExt = host.toExternalValue(baseline);
  const toExt = host.getValue();
  if (Math.abs(delta) < 1e-6) {
    return {
      summary: host.message('sliderChangeNone'),
      delta: 0,
      from: fromExt,
      to: toExt,
      updates: host.changeUpdateCount,
    };
  }
  const label = host.getAccessibleName();
  const fromText = host.formatRawValue(baseline, true);
  const toText = host.formatRawValue(host.internalRaw, true);
  const deltaAbs = Math.abs(delta);
  const baseSummary =
    delta > 0
      ? host.message('sliderChangeIncreased', {
          label,
          delta: String(deltaAbs),
          from: fromText,
          to: toText,
        })
      : host.message('sliderChangeDecreased', {
          label,
          delta: String(deltaAbs),
          from: fromText,
          to: toText,
        });
  const summary =
    host.changeUpdateCount > 1
      ? host.message('sliderChangeUpdatesCount', {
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
  return host.buildChangeSummaryData().summary;
}

/** Executes describeChanges for the slider. */
export function formatChangeSummary(host: SliderHost, announce = true, resetBaseline = false): string {
  const data = host.buildChangeSummaryData();
  host.dispatchEvent(
    new CustomEvent<WarSliderChangeSummaryDetail>('war-slider-change-summary', {
      detail: data,
      bubbles: true,
      composed: true,
    }),
  );
  if (announce && host.isConnected) {
    host.enqueueAnnouncement('custom', data.summary);
  }
  if (resetBaseline) {
    host.changeBaselineRaw = host.internalRaw;
    host.changeUpdateCount = 0;
    host.changeInitialized = true;
  }
  return data.summary;
}
