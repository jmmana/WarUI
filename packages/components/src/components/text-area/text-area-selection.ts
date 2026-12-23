import { getClampedSelectionIndex } from './text-area-helpers.js';
import type {
  WarTextAreaSelectDetail,
  WarTextAreaFocusDetail,
} from './text-area-event-types.js';
import {
  getAccessibleNameForTextArea,
  hasTooltipContent,
} from './text-area-accessibility.js';
import { getMessage } from './text-area-i18n-messages.js';
import { syncHostFlags } from './text-area-form-integration.js';
import { syncBackdropScroll } from './text-area-layout-observation.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Focuses the inner textarea safely; announces programmatic focus. */
export function focus(host: WarTextAreaHost, options?: FocusOptions): void {
  if (!host.isConnected || host.disabled) return;
  const active = host.ownerDocument.activeElement;
  if (active instanceof HTMLElement && active !== host) {
    host.previouslyFocusedElement = active;
  }
  if (!host.textareaElement) {
    host.pendingFocus = options ?? {};
    return;
  }
  focusTextarea(host, options, true);
}

/** Selects all text in the textarea. */
export function handleSelect(host: WarTextAreaHost): void {
  if (!host.isConnected || host.disabled) return;
  const length = host.value.length;
  host.setSelectionRange(0, length);
}

/** Sets the caret or selection range safely, clamping to `[0, value.length]`. */
export function setSelectionRange(
  host: WarTextAreaHost,
  start: number,
  end: number,
  direction?: 'forward' | 'backward' | 'none',
): void {
  const length = host.value.length;
  const clampedStart = getClampedSelectionIndex(start, length);
  const clampedEnd = Math.max(clampedStart, getClampedSelectionIndex(end, length));
  host.selectionStart = clampedStart;
  host.selectionEnd = clampedEnd;
  host.savedSelection = { start: clampedStart, end: clampedEnd };
  applySelectionToElement(host, clampedStart, clampedEnd, direction);
  handleReportSelection(host, clampedStart, clampedEnd);
}

/** Scrolls the inner textarea to the given offsets safely. */
export function handleScrollToPosition(
  host: WarTextAreaHost,
  top: number,
  left = 0,
): void {
  if (!host.isConnected) return;
  const textarea = host.textareaElement;
  if (!textarea) return;
  if (Number.isFinite(top)) textarea.scrollTop = Math.max(0, top);
  if (Number.isFinite(left)) textarea.scrollLeft = Math.max(0, left);
  syncBackdropScroll(host);
}

/** Focus textarea for the text area. */
export function focusTextarea(
  host: WarTextAreaHost,
  options: FocusOptions | undefined,
  announce: boolean,
): void {
  const textarea = host.textareaElement;
  if (!textarea || host.disabled) return;
  const wasAlreadyFocused = host.shadowRoot?.activeElement === textarea;
  host.isFocusVisible = true;
  textarea.focus(options);
  if (announce && !wasAlreadyFocused) {
    host.announce(
      getMessage(host, 'textAreaFocused', {
        label: getAccessibleNameForTextArea(host),
      }),
    );
  }
}

/** Apply selection to element for the text area. */
export function applySelectionToElement(
  host: WarTextAreaHost,
  start: number,
  end: number,
  direction?: 'forward' | 'backward' | 'none',
): void {
  const textarea = host.textareaElement;
  if (!textarea) return;
  const length = textarea.value.length;
  const s = getClampedSelectionIndex(start, length);
  const e = Math.max(s, getClampedSelectionIndex(end, length));
  try {
    textarea.setSelectionRange(s, e, direction);
  } catch {
    // Some environments disallow setSelectionRange on detached elements.
  }
}

/** Report selection for the text area. */
export function handleReportSelection(
  host: WarTextAreaHost,
  start: number,
  end: number,
): void {
  const nextHasSelection = start !== end && host.value.length > 0;
  if (nextHasSelection !== host.hasSelection) {
    host.hasSelection = nextHasSelection;
    syncHostFlags(host);
  }
  if (
    host.lastReportedSelection?.start === start &&
    host.lastReportedSelection?.end === end
  ) {
    return;
  }
  host.lastReportedSelection = { start, end };
  host.selectionStart = start;
  host.selectionEnd = end;
  host.emit<WarTextAreaSelectDetail>('text-area-select', {
    selectionStart: start,
    selectionEnd: end,
    selectedText: host.value.slice(start, end),
  });
}

/** Get active selection range for the text area. */
export function getActiveSelectionRange(host: WarTextAreaHost): {
  start: number;
  end: number;
} {
  const textarea = host.textareaElement;
  if (textarea) {
    return {
      start: getClampedSelectionIndex(textarea.selectionStart, host.value.length),
      end: getClampedSelectionIndex(textarea.selectionEnd, host.value.length),
    };
  }
  const start = getClampedSelectionIndex(
    host.selectionStart ?? host.value.length,
    host.value.length,
  );
  const end = getClampedSelectionIndex(
    host.selectionEnd ?? start,
    host.value.length,
  );
  return { start, end: Math.max(start, end) };
}

/** Handle focus for the text area. */
export function handleFocus(host: WarTextAreaHost, event?: FocusEvent): void {
  const related = event?.relatedTarget;
  if (related instanceof HTMLElement && related !== host) {
    host.previouslyFocusedElement = related;
  } else {
    const active = host.ownerDocument.activeElement;
    if (active instanceof HTMLElement && active !== host) {
      host.previouslyFocusedElement = active;
    }
  }
  if (host.lazyParts && !host.isPartsActivated) {
    host.isPartsActivated = true;
  }
  host.focused = true;
  syncHostFlags(host);
  if (host.isLastInputMethodKeyboard) {
    host.isFocusVisible = true;
  }
  if (host.showOnFocus && hasTooltipContent(host) && !host.isTooltipDismissed) {
    host.showTooltip();
  }
  if (host.selectOnFocus && host.value.length > 0) {
    host.select();
  }
  host.emit<WarTextAreaFocusDetail>('text-area-focus', {
    value: host.value,
  });
}

/** Handle blur for the text area. */
export function handleBlur(host: WarTextAreaHost, event: FocusEvent): void {
  host.focused = false;
  host.isFocusVisible = false;
  host.touched = true;
  host.isTabEscaped = false;
  host.isTooltipDismissed = false;
  if (!host.isTooltipHovered) {
    host.hideTooltip(false);
  }
  host.pendingTypographyRevert = undefined;
  host.isMentionOpen = false;
  host.saveRecentValue(host.value);
  syncHostFlags(host);
  host.emit<WarTextAreaFocusDetail>('text-area-blur', {
    value: host.value,
  });
  if (host.pendingExternalValue !== undefined) {
    host.flushExternalUpdate();
  }
  if (host.pattern === 'inline' && host.editing) {
    const related = event.relatedTarget as Node | null;
    if (!related || !host.shadowRoot?.contains(related)) {
      if (host.checkValidity()) {
        host.saveInlineEdit(false);
      } else {
        host.reported = true;
      }
    }
  }
}
