import { syncHostAttrs } from './slider-theming.js';
import { getActiveRenderRoot } from './slider-observers.js';
import type { WarSliderPopoverDetail, WarSliderFocusDetail } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';
import { handleFlushPendingKeyRelease, handleFinishKeyRepeat } from './slider-keyboard-release.js';
import { handleCancelHold } from './slider-optional-calls.js';

/** Executes openPopover for the slider. */
export function openPopover(host: SliderHost): void {
  if (!host.floating || host.disabled || host.popoverOpen) return;
  host.popoverOpen = true;
  host.dispatchEvent(
    new CustomEvent<WarSliderPopoverDetail>('war-slider-popover-open', {
      detail: {
        open: true,
        value: host.getValue(),
        rawValue: host.internalRaw,
      },
      bubbles: true,
      composed: true,
    }),
  );
  void host.updateComplete.then(() => {
    const thumb = getActiveRenderRoot(host)?.querySelector<HTMLElement>('.thumb');
    thumb?.focus();
  });
}

/** Executes closePopover for the slider. */
export function closePopover(host: SliderHost, restoreFocus = true): void {
  if (!host.popoverOpen) return;
  host.popoverOpen = false;
  host.dispatchEvent(
    new CustomEvent<WarSliderPopoverDetail>('war-slider-popover-close', {
      detail: {
        open: false,
        value: host.getValue(),
        rawValue: host.internalRaw,
      },
      bubbles: true,
      composed: true,
    }),
  );
  if (restoreFocus) {
    void host.updateComplete.then(() => {
      const trigger =
        host.shadowRoot?.querySelector<HTMLButtonElement>('.popover-trigger');
      trigger?.focus();
    });
  }
}

/** Executes togglePopoverPanel for the slider. */
export function togglePopoverPanel(host: SliderHost): void {
  if (host.popoverOpen) {
    host.closePopover(true);
  } else {
    host.openPopover();
  }
}

/** Executes onPopoverApply for the slider. */
export function handlePopoverApply(host: SliderHost): void {
  host.dispatchEvent(
    new CustomEvent<WarSliderPopoverDetail>('war-slider-popover-apply', {
      detail: {
        open: false,
        value: host.getValue(),
        rawValue: host.internalRaw,
      },
      bubbles: true,
      composed: true,
    }),
  );
  host.closePopover(true);
}

/** Executes onPopoverKeyDown for the slider. */
export function handlePopoverKeyDown(host: SliderHost, event: KeyboardEvent): void {
  if (event.key === 'Escape' && host.popoverOpen) {
    event.preventDefault();
    event.stopPropagation();
    host.closePopover(true);
  }
}

/** Handles onDocumentPointerDown event on the slider host. */
export function handleDocumentPointerDown(host: SliderHost, event: PointerEvent): void {
  if (!host.popoverOpen) return;
  const path = event.composedPath();
  if (
    !path.includes(host) &&
    (!host.portalHostEl || !path.includes(host.portalHostEl))
  ) {
    host.closePopover(false);
  }
}

/** Executes bindPopoverOutside for the slider. */
export function syncBindPopoverOutside(host: SliderHost): void {
  if (host.isPopoverOutsideBound) return;
  const doc = host.ownerDocument;
  if (!doc) return;
  doc.addEventListener('pointerdown', host.handleDocumentPointerDown, true);
  host.isPopoverOutsideBound = true;
}

/** Executes unbindPopoverOutside for the slider. */
export function closePopoverOutside(host: SliderHost): void {
  if (!host.isPopoverOutsideBound) return;
  const doc = host.ownerDocument;
  doc?.removeEventListener('pointerdown', host.handleDocumentPointerDown, true);
  host.isPopoverOutsideBound = false;
}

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
