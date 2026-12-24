import { syncHostAttrs } from './slider-theming.js';
import { getActiveRenderRoot } from './slider-observers.js';
import type { WarSliderFocusDetail } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';
import { handleFlushPendingKeyRelease, handleFinishKeyRepeat } from './slider-keyboard-release.js';
import { handleCancelHold } from './slider-optional-calls.js';

/* Focus and blur of the thumb. */

/** Executes onThumbFocus for the slider. */
export function handleThumbFocus(host: SliderHost): void {
  host.isFocused = true;
  host.isTooltipDismissed = false;
  const thumb = getActiveRenderRoot(host)?.querySelector<HTMLElement>('.thumb');
  let isFocusVisible = false;
  try {
    isFocusVisible = Boolean(thumb?.matches(':focus-visible'));
  } catch {
    isFocusVisible = true;
  }
  host.isFocusVisible = isFocusVisible;
  syncHostAttrs(host);
  host.dispatchEvent(
    new CustomEvent<WarSliderFocusDetail>('war-slider-focus', {
      detail: { value: host.getValue(), rawValue: host.internalRaw },
      bubbles: true,
      composed: true,
    }),
  );
}

/** Executes onThumbBlur for the slider. */
export function handleThumbBlur(host: SliderHost): void {
  host.isFocused = false;
  host.isFocusVisible = false;
  host.isTooltipDismissed = false;
  host.isTooltipPinnedByKey = false;
  host.activeStepMode = 'normal';
  handleFlushPendingKeyRelease(host);
  handleFinishKeyRepeat(host);
  if (host.isHolding && host.holdSource === 'keyboard') {
    handleCancelHold(host, true);
  }
  host.markTouched();
  syncHostAttrs(host);
  host.dispatchEvent(
    new CustomEvent<WarSliderFocusDetail>('war-slider-blur', {
      detail: { value: host.getValue(), rawValue: host.internalRaw },
      bubbles: true,
      composed: true,
    }),
  );
}
