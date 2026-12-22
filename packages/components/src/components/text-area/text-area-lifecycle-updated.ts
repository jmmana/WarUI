import type { PropertyValues } from 'lit';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { countLines } from './text-area-helpers.js';
import { normalizeRenderBudget, recordRenderSample } from './text-area-reliability-helpers.js';
import type { WarTextAreaPerfDetail } from './text-area-feature-event-types.js';
import { handlePerfNow } from './text-area-host-utilities.js';
import { resolveEffectiveBoxConfig, syncAutoGrow, syncGutterHeights } from './text-area-layout-sizing.js';
import { getMessage, syncLocaleChange } from './text-area-i18n-messages.js';
import { getShadowActiveElement, handleSlotHasLightChild } from './text-area-accessibility.js';
import { getChangeSnapshot } from './text-area-announcements.js';
import { syncDynamicStyles } from './text-area-theming.js';
import { syncPortal } from './text-area-lifecycle-control.js';
import { applySelectionToElement, focusTextarea } from './text-area-selection.js';
import { syncFormValidity, syncHostFlags } from './text-area-form-integration.js';
import { computeValidationState } from './text-area-validation-state.js';
import { emitValidationIfChanged, handleAnnounceValidationChanges } from './text-area-validation-events.js';
import { syncBackdropScroll, syncScrollCues } from './text-area-layout-observation.js';
import type * as Pattern from './features/pattern.js';
import type { WarTextArea } from './war-text-area.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Updated for the text area. @exception default-path */
export function updated( host: WarTextAreaHost, changed: PropertyValues, ): void { host.isReflectingDefaults = false;
  const textarea = host.textareaElement;
  if (textarea) {
    if (textarea.value !== host.value && !host.isComposing) {
      textarea.value = host.value;
    }

    if (changed.has('selectionStart') || changed.has('selectionEnd')) {
      if ( host.selectionStart !== undefined || host.selectionEnd !== undefined
      ) { applySelectionToElement( host, host.selectionStart ?? 0, host.selectionEnd ?? host.selectionStart ?? 0,
        );
      }
    } else if ( host.savedSelection && host.shadowRoot?.activeElement === textarea
    ) { applySelectionToElement( host, host.savedSelection.start, host.savedSelection.end,
      );
    }
  } host.savedSelection = undefined; syncBackdropScroll(host);

  const box = resolveEffectiveBoxConfig(host);
syncLayoutAfterUpdate(host, changed, box, textarea);
announceChangesAfterUpdate(host, changed);
syncValidationAfterUpdate(host);

}

/** Sync layout after update for updated. @exception default-path */
function syncLayoutAfterUpdate(host: WarTextAreaHost, changed: PropertyValues, box: ReturnType<typeof resolveEffectiveBoxConfig>, textarea: HTMLTextAreaElement | null): void {
  if (
    changed.has('value') ||
    changed.has('autoGrow') ||
    changed.has('pattern') ||
    changed.has('rows') ||
    changed.has('minRows') ||
    changed.has('maxRows') ||
    changed.has('fontFamily') ||
    changed.has('fontSize') ||
    changed.has('lineHeight') ||
    changed.has('size') ||
    changed.has('density') ||
    changed.has('cols')
  ) {
    if (box.autoGrow) { syncAutoGrow(host);
    } else if ((changed.has('autoGrow') || changed.has('pattern')) && textarea) { host.autoGrowHeightPx = undefined; host.autoGrowOverflowY = undefined;
      textarea.style.height = '';
      textarea.style.overflowY = '';
    }
  } syncScrollCues(host);
  if (
    box.lineNumbers &&
    (changed.has('value') ||
      changed.has('lineNumbers') ||
      changed.has('pattern') ||
      changed.has('wrap') ||
      changed.has('fontFamily') ||
      changed.has('fontSize') ||
      changed.has('lineHeight') ||
      changed.has('size') ||
      changed.has('density') ||
      changed.has('fullscreenOpen'))
  ) { syncGutterHeights(host);
  }

  if (host.isInlinePendingFocusTextarea && host.editing && textarea) { host.isInlinePendingFocusTextarea = false;
    queueMicrotask(() => {
      if (!host.isConnected || !host.editing) return;
      const ta = host.textareaElement;
      if (!ta) return;
      ta.focus();
      const end = host.value.length;
      ta.setSelectionRange(end, end);
    });
  }
  const view = host.feature<typeof Pattern>('pattern');
  view?.syncCommentPreviewDom(host, box.isCommentPreview);
  view?.syncPatternChangeNotifications(host, changed);
}

/** Announce changes after update for updated. @exception default-path */
function announceChangesAfterUpdate(host: WarTextAreaHost, changed: PropertyValues): void {

  const hasMissingLabel =
    !host.label.trim() &&
    !host.hasLabelSlot &&
    !handleSlotHasLightChild(host, 'label') &&
    !(host.ariaLabel?.trim() ?? '') &&
    !(host.ariaLabelledby?.trim() ?? '') &&
    !(host.getAttribute('title')?.trim() ?? '');
  if (hasMissingLabel && !host.hasWarnedMissingLabel) { host.hasWarnedMissingLabel = true;
    devWarn(
      'war-text-area',
      'missing accessible label; provide label, aria-label, or aria-labelledby.',
      isDevMode() || (host.constructor as typeof WarTextArea).development,
    );
  } else if (!hasMissingLabel) { host.hasWarnedMissingLabel = false;
  }

  if (!host.changeBaseline) { host.changeBaseline = getChangeSnapshot(host);
  }

  const nextLineCount = countLines(host.value);
  if ( host.hasUpdated &&
    changed.has('value') && host.announceLevel === 'verbose' && host.lastAnnouncedLineCount !== undefined &&
    nextLineCount !== host.lastAnnouncedLineCount
  ) { host.announce( getMessage(host, 'textAreaLinesCount', { count: nextLineCount }), );
  } host.lastAnnouncedLineCount = nextLineCount;

  if (
    (changed.has('disabled') ||
      changed.has('isFieldsetDisabled' as keyof WarTextArea)) && host.isEffectivelyDisabled
  ) { host.focused = false; host.isFocusVisible = false; host.isTooltipOpen = false;
  }

  if ( host.lastFocusedPopupId &&
    !getShadowActiveElement(host) &&
    !host.isEffectivelyDisabled && host.isConnected
  ) { host.lastFocusedPopupId = null; focusTextarea(host, undefined, false);
  } host.lastFocusedPopupId = null;
}

/** Sync validation after update for updated. @exception default-path */
function syncValidationAfterUpdate(host: WarTextAreaHost): void {

  const validation = computeValidationState(host); syncHostFlags(host, validation); syncFormValidity(host, validation); emitValidationIfChanged(host, validation); handleAnnounceValidationChanges(host, validation); syncDynamicStyles(host); syncPortal(host); syncLocaleChange(host);

  if (!host.boundaryErrorState.hasError) { host.lastGoodValue = host.value;
  }

  const elapsedMs = Math.max(0, handlePerfNow(host) - host.renderStartTimeMs);
  const budgetMs = normalizeRenderBudget(host.renderBudget);
  const withinBudget = recordRenderSample( host.perfTracker,
    elapsedMs,
    budgetMs,
  );
  if (!withinBudget) { host.perfTracker.yieldedFrames += 1; host.emit<WarTextAreaPerfDetail>('text-area-perf', {
      metrics: host.perf,
      overBudget: true,
    });
  }
}

