import { buildHighlightSegments } from './text-area-helpers.js';
import { type WarTextAreaSyntaxSegment, buildSyntaxHighlightSegments } from './text-area-presentation-helpers.js';
import { getNormalizedMentionTriggers } from './text-area-editing-helpers.js';
import { html, nothing } from 'lit';

import { resolveElementTextByIds, normalizeTextAlternativeMode, normalizeMotionMode, buildTextAreaDescription, computeActiveLineIndex, windowLineItems } from './text-area-a11y-helpers.js';
import { normalizeLanguageItems } from './text-area-patterns-helpers.js';
import { buildAnnotationSegments } from './text-area-collaboration-helpers.js';
import { getTestIdAttr } from './text-area-diagnostics.js';
import { handleSlotChange, handleSlotHasLightChild, hasTooltipContent } from './text-area-accessibility.js';
import { getMessage, handlePseudoDisplay } from './text-area-i18n-messages.js';
import { getSyntaxHighlightData } from './text-area-gutter-highlight.js';

import { resolveActiveLanguageCode } from './text-area-patterns-language.js';

import type { WarTextAreaHost } from './text-area-host.js';
import { computeLayoutModes, computeInputHints, computeFooterState, computeTypographyMetrics } from './text-area-render-state.js';

/** Compute the label state state of render. @exception default-path */
export function computeLabelState(host: WarTextAreaHost, state: ReturnType<typeof computeTypographyMetrics>) {
  const { effectiveBidi } = state;

  const hasSlottedLabel = host.hasLabelSlot || handleSlotHasLightChild(host, 'label');
  const hasLabelContent = Boolean(host.label.trim()) || hasSlottedLabel;
  const abbreviatedLabel = host.abbreviate && host.abbreviate > 0
      ? host.abbreviateLabel(host.label, host.abbreviate, false)
      : host.label;
  const isLabelAbbreviated = abbreviatedLabel !== host.label;
  const displayLabelText = handlePseudoDisplay(host, abbreviatedLabel);
  const labelTemplate = hasLabelContent
    ? html`<label
          part="label"
          data-testid=${getTestIdAttr(host, 'label')}
          class=${`label ${host.hideLabel ? 'sr-only' : ''}`}
          for=${host.textareaId}
          dir=${effectiveBidi === 'none' ? nothing : 'auto'}
          data-bidi=${effectiveBidi}
          title=${isLabelAbbreviated ? host.label : nothing}
          ><slot
            name="label"
            @slotchange=${(e: Event) => handleSlotChange(host, 'label', e)}
            >${displayLabelText}</slot
          ></label
        >`
    : html`<span hidden
          ><slot
            name="label"
            @slotchange=${(e: Event) => handleSlotChange(host, 'label', e)}
          ></slot
        ></span>`;
  return { hasLabelContent, labelTemplate };
}

/** Compute the aria labels state of render. @exception default-path */
export function computeAriaLabels(host: WarTextAreaHost, state: ReturnType<typeof computeLabelState>) {
  const { hasLabelContent } = state;

  const extLabelledbyText = resolveElementTextByIds( host.getRootNode(), host.ariaLabelledby, host.ownerDocument,
  );
  const needsAriaLabel = !hasLabelContent && !host.ariaLabelledby;
  const titleFallback = host.getAttribute('title')?.trim() ?? '';
  const computedAriaLabel = needsAriaLabel
    ? host.ariaLabel || titleFallback || getMessage(host, 'textAreaField')
    : nothing;
  const computedAriaLabelledby = host.ariaLabelledby
    ? extLabelledbyText
      ? host.externalLabelId
      : host.ariaLabelledby
    : nothing;

  const extDescribedbyText = resolveElementTextByIds( host.getRootNode(), host.ariaDescribedby, host.ownerDocument,
  );
  const hasLimitsSummary = host.minLength !== undefined || host.maxLength !== undefined || host.softLimit !== undefined || host.hardLimit !== undefined || host.maxLines !== undefined || host.maxLineLength !== undefined || host.required;
  const textAltMode = normalizeTextAlternativeMode(host.textAlternative);
  const hasTooltip = hasTooltipContent(host);
  const hasEmptyContent = host.hasEmptySlot || handleSlotHasLightChild(host, 'empty') ||
    Boolean(host.emptyMessage.trim());
  const dataSummary = host.getLargeDataSummary();
  const auxiliaryPartsReady =
    !host.lazyParts || host.isPartsActivated || host.focused;
  const includeSummaryDesc =
    hasLimitsSummary || Boolean(host.ariaDescribedby);
  const motionMode = normalizeMotionMode(host.motion);
  const reducedMotionActive = host.isMotionReduced;
  return { extLabelledbyText, computedAriaLabel, computedAriaLabelledby, extDescribedbyText, textAltMode, hasTooltip, hasEmptyContent, dataSummary, auxiliaryPartsReady, includeSummaryDesc, motionMode, reducedMotionActive };
}

/** Compute the summary text state of render. @exception default-path */
export function computeSummaryText(host: WarTextAreaHost, state: ReturnType<typeof computeFooterState> & ReturnType<typeof computeAriaLabels>) {
  const { includeSummaryDesc, validation } = state;

  const a11ySummaryText = includeSummaryDesc
    ? buildTextAreaDescription({
        name: host.accessibleName,
        value: host.value,
        charCount: validation.charCount,
        lineCount: validation.lineCount,
        minLength: host.minLength,
        maxLength: host.maxLength,
        softLimit: host.softLimit,
        hardLimit: host.hardLimit,
        maxLines: host.maxLines,
        maxLineLength: host.maxLineLength,
        required: host.required,
        disabled: host.isEffectivelyDisabled,
        readOnly: host.readOnly,
        includeExcerpt: false,
      })
    : '';
  return { a11ySummaryText };
}

/** Compute the line and language items state of render. @exception default-path */
export function computeLineAndLanguageItems(host: WarTextAreaHost, state: ReturnType<typeof computeLayoutModes>) {
  const { box } = state;

  const lineItems = host.lineSemantics ? host.getLineItems() : [];
  const activeLineIndex = computeActiveLineIndex( host.value, host.selectionStart ?? host.savedSelection?.start ?? 0,
  );
  const windowedLineItems = host.lineSemantics
    ? windowLineItems(lineItems, activeLineIndex)
    : [];

  const langItems = normalizeLanguageItems(host.languages);
  const activeLangCode = resolveActiveLanguageCode(host, langItems);
  const activeLangItem = langItems.find((it) => it.code === activeLangCode);
  const hasTicketPrompts =
    box.isTicket || (Array.isArray(host.prompts) && host.prompts.length > 0);
  // The pattern feature draws the display and the preview: keep the textarea until it has loaded.
  const hasPatternView = Boolean(host.feature('pattern'));
  const showCommentPreviewPanel =
    hasPatternView && box.isCommentPreview && host.previewMode === 'preview';
  const isInlineDisplay = box.isInline && !host.editing && hasPatternView;
  const isInlineEdit = box.isInline && host.editing;
  return { windowedLineItems, activeLangItem, hasTicketPrompts, showCommentPreviewPanel, isInlineDisplay, isInlineEdit };
}

/** Compute the described by ids state of render. @exception default-path */
export function computeDescribedByIds(host: WarTextAreaHost, state: ReturnType<typeof computeLayoutModes> & ReturnType<typeof computeInputHints> & ReturnType<typeof computeFooterState> & ReturnType<typeof computeAriaLabels> & ReturnType<typeof computeLineAndLanguageItems>) {
  const { box, tabHintText, chatHintText, includeSummaryDesc, activeReason, hasVisibleError, hasWarning, successText, hintText, hasTicketPrompts, hasCounter, extDescribedbyText, textAltMode, hasTooltip } = state;

  const describedByIds = [
    activeReason ? host.reasonId : '',
    hasVisibleError ? host.errorId : '',
    hasWarning ? host.warningId : '',
    successText ? host.successId : '',
    hintText ? host.hintId : '',
    tabHintText ? host.tabHintId : '',
    chatHintText ? host.chatHintId : '',
    hasTicketPrompts ? host.promptsId : '', host.pattern === 'sms' ? host.smsStatusId : '', host.pattern === 'review' ? host.reviewHintId : '', host.pattern === 'note' || host.deriveTitle ? host.notePreviewId : '',
    box.isBio ? host.bioPreviewId : '', host.isValidating ? host.busyId : '',
    hasCounter ? host.counterId : '',
    includeSummaryDesc ? host.a11ySummaryId : '',
    extDescribedbyText
      ? host.externalDescId
      : (host.ariaDescribedby ?? ''),
    textAltMode !== 'hidden' ? host.textAlternativeId : '',
    hasTooltip ? host.tooltipId : '',
  ]
    .filter(Boolean)
    .join(' ');
  return { describedByIds };
}

/** Compute the overlay state state of render. @exception default-path */
export function computeOverlayState(host: WarTextAreaHost, state: ReturnType<typeof computeLayoutModes> & ReturnType<typeof computeFooterState> & ReturnType<typeof computeAriaLabels>) {
  const { box, validation, auxiliaryPartsReady } = state;

  const highlightSegments =
    auxiliaryPartsReady && validation.highlights.length > 0
      ? buildHighlightSegments(host.value, validation.highlights)
      : [];
  const syntaxData = auxiliaryPartsReady
    ? getSyntaxHighlightData(host)
    : { active: false, spans: [] };
  const showSyntaxOverlay =
    auxiliaryPartsReady &&
    syntaxData.active &&
    highlightSegments.length === 0 && host.value.length > 0;
  const syntaxSegments: WarTextAreaSyntaxSegment[] = showSyntaxOverlay
    ? buildSyntaxHighlightSegments(host.value, syntaxData.spans)
    : [];
  const showAnnotationOverlay =
    auxiliaryPartsReady &&
    highlightSegments.length === 0 &&
    !showSyntaxOverlay && host.annotations.some((a) => !a.resolved && a.end > a.start);
  const annotationSegments = showAnnotationOverlay
    ? buildAnnotationSegments(host.value, host.annotations)
    : [];

  const hasMentionFeature = getNormalizedMentionTriggers(host.triggers, host.mentions.length > 0)
      .length > 0;
  const activeDescendantId = host.isMentionOpen && host.mentionResults.length > 0
      ? `${host.mentionListId}-opt-${host.mentionActiveIndex}`
      : undefined;

  const enterKeyHint =
    box.sendMode === 'enter'
      ? 'send'
      : box.isChat
        ? 'enter'
        : nothing;
  return { highlightSegments, showSyntaxOverlay, syntaxSegments, showAnnotationOverlay, annotationSegments, hasMentionFeature, activeDescendantId, enterKeyHint };
}
