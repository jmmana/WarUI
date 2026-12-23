import { getActiveRenderRoot } from './slider-observers.js';
import type { WarSliderPopoverDetail } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';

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
