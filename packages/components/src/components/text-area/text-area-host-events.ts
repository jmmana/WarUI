import { hasTooltipContent } from './text-area-accessibility.js';
import {
  handleScheduleTooltipHide,
  handleScheduleTooltipShow,
} from './text-area-tooltip.js';
import { syncDynamicStyles } from './text-area-theming.js';
import { handleReportSelection } from './text-area-selection.js';
import { syncHostFlags } from './text-area-form-integration.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Handle host pointer enter for the text area. */
export function handleHostPointerEnter(host: WarTextAreaHost): void {
  if (host.pointerDisabled) return;
  if (!host.isEffectivelyDisabled) {
    host.hovered = true;
    syncHostFlags(host);
  }
  if (!host.showOnHover || !hasTooltipContent(host)) return;
  host.isTooltipDismissed = false;
  handleScheduleTooltipShow(host);
}

/** Handle host pointer leave for the text area. */
export function handleHostPointerLeave(host: WarTextAreaHost): void {
  if (host.hovered) {
    host.hovered = false;
    syncHostFlags(host);
  }
  if (host.pointerDisabled) return;
  host.isTooltipDismissed = false;
  handleScheduleTooltipHide(host);
}

/** Handle motion media change for the text area. */
export function handleMotionMediaChange(
  host: WarTextAreaHost,
  event: MediaQueryListEvent,
): void {
  host.isSystemReducedMotion = event.matches;
}

/** Handle color scheme media change for the text area. */
export function handleColorSchemeMediaChange(
  host: WarTextAreaHost,
  event: MediaQueryListEvent,
): void {
  host.isSystemDarkScheme = event.matches;
  syncDynamicStyles(host);
}

/** Handle host key down capture for the text area. */
export function handleHostKeyDownCapture(host: WarTextAreaHost): void {
  host.isLastInputMethodKeyboard = true;
  if (host.focused) host.isFocusVisible = true;
}

/** Handle host pointer down capture for the text area. */
export function handleHostPointerDownCapture(host: WarTextAreaHost): void {
  host.isLastInputMethodKeyboard = false;
}

/** Handle selection activity for the text area. */
export function handleSelectionActivity(host: WarTextAreaHost): void {
  const textarea = host.textareaElement;
  if (!textarea) return;
  handleReportSelection(host, textarea.selectionStart, textarea.selectionEnd);
}
