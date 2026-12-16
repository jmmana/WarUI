/**
 * The hover/focus tooltip shared by the truncation tooltip and the
 * soft-disabled reason. Imported only by those features.
 */
import { css } from 'lit';
import {
  applyBaseListeners,
  getButtonRuntime,
  isSoftDisabled,
} from './button-host.js';
import type { WarButton } from './war-button.js';

export const buttonTooltipStyles = css`
  @layer war.components {
    /* Truncation tooltip */
    [part='tooltip'] {
      position: absolute;
      inset-block-end: calc(100% + var(--war-space-xs));
      inset-inline-start: 50%;
      transform: translateX(-50%);
      z-index: var(--war-z-tooltip, 300);
      max-inline-size: min(20rem, 80vw);
      padding-block: var(--war-space-2xs);
      padding-inline: var(--war-space-sm);
      border-radius: var(--war-radius-sm);
      background-color: var(--war-color-on-surface);
      color: var(--war-color-surface);
      font-size: var(--war-font-size-xs);
      font-weight: var(--war-font-weight-normal);
      line-height: var(--war-line-height-normal);
      white-space: normal;
      pointer-events: none;
      box-shadow: var(--war-elevation-sm);
    }

    [part='tooltip'][hidden] {
      display: none;
    }
  }
`;

/** Opens the tooltip when the label is truncated or a soft-disabled reason exists. */
export function handleTooltipOpen(host: WarButton): void {
  const runtime = getButtonRuntime(host);
  const hasText =
    (host.truncateTooltip && runtime.isLabelTruncated) ||
    (isSoftDisabled(host) && Boolean(host.disabledReason));
  if (!hasText || runtime.tooltipDismissed) return;
  runtime.tooltipOpen = true;
  host.requestUpdate();
}

/** Closes the tooltip and forgets an Escape dismissal. */
export function handleTooltipClose(host: WarButton): void {
  const runtime = getButtonRuntime(host);
  runtime.tooltipOpen = false;
  runtime.tooltipDismissed = false;
  host.requestUpdate();
}

/** Escape dismisses an open tooltip without leaving the button. */
export function handleTooltipKeydown(host: WarButton, event: Event): void {
  const runtime = getButtonRuntime(host);
  if ((event as KeyboardEvent).key !== 'Escape' || !runtime.tooltipOpen) return;
  runtime.tooltipOpen = false;
  runtime.tooltipDismissed = true;
  event.stopPropagation();
  host.requestUpdate();
}

/** Opens and closes the tooltip from hover, focus and Escape on the base element. */
export function applyTooltipListeners(host: WarButton): void {
  const open = () => handleTooltipOpen(host);
  const close = () => handleTooltipClose(host);
  applyBaseListeners(host, 'tooltip', {
    mouseenter: open,
    mouseleave: close,
    focusin: open,
    focusout: close,
    keydown: (event) => handleTooltipKeydown(host, event),
  });
}
