import {
  resolveVisibleRows,
  normalizeCols,
  getNormalizedResize,
  resolveLabelPlacement,
  resolveFontFamily,
  resolveFontSize,
  resolveLineHeight,
  buildHighlightSegments,
} from './text-area-helpers.js';
import {
  normalizeSize,
  normalizeVariant,
  normalizeScrollbar,
  type WarTextAreaSyntaxSegment,
  buildSyntaxHighlightSegments,
} from './text-area-presentation-helpers.js';
import {
  normalizeTabBehavior,
  getNormalizedMentionTriggers,
} from './text-area-editing-helpers.js';
import {
  getNormalizedWritingMode,
  type WarTextAreaBidi,
  getNormalizedBidi,
  hasTallScript,
} from './text-area-i18n-helpers.js';
import { html, nothing, type TemplateResult } from 'lit';
import {
  resolveElementTextByIds,
  normalizeTextAlternativeMode,
  normalizeMotionMode,
  buildTextAreaDescription,
  computeActiveLineIndex,
  windowLineItems,
} from './text-area-a11y-helpers.js';
import { normalizeLanguageItems } from './text-area-patterns-helpers.js';
import { buildAnnotationSegments } from './text-area-collaboration-helpers.js';
import {
  getTestIdAttr,
  renderDebugPanel,
  renderDiagnosticsPanel,
} from './text-area-diagnostics.js';
import {
  handleSlotChange,
  handleSlotHasLightChild,
  hasTooltipContent,
} from './text-area-accessibility.js';
import { resolveEffectiveBoxConfig } from './text-area-layout-sizing.js';
import {
  getLocale,
  getMessage,
  handlePseudoDisplay,
  handleTVisual,
} from './text-area-i18n-messages.js';
import { isStrictCspActive } from './text-area-theming.js';
import { computeValidationState } from './text-area-validation-state.js';
import {
  getSyntaxHighlightData,
  renderGutter,
} from './text-area-gutter-highlight.js';
import {
  renderCornerActions,
  renderStatusIcon,
} from './text-area-corner-actions.js';
import { renderCounter } from './text-area-counter-render.js';
import { getSaveState } from './text-area-drafts.js';
import { renderToolbar } from './text-area-toolbar-render.js';
import { renderAttachments } from './text-area-attachments-edit.js';
import {
  renderDraftBanner,
  renderSaveIndicator,
} from './text-area-drafts-render.js';
import {
  renderAnnotationsSection,
  renderCollaboratorsStrip,
  renderRemoteCursorsLayer,
  renderVersionsPanel,
} from './text-area-collaboration.js';
import { renderTransformPreview } from './text-area-transforms.js';
import { renderRecentValuesMenu } from './text-area-recent-values.js';
import { renderFindBar } from './text-area-find-replace.js';
import { renderMentionList } from './text-area-mentions.js';
import {
  renderEmojiPicker,
  renderSnippetsMenu,
} from './text-area-emoji-snippets.js';
import {
  renderLanguageTabs,
  resolveActiveLanguageCode,
} from './text-area-patterns-language.js';
import {
  renderCommentPreview,
  renderCommentTabs,
} from './text-area-patterns-comment.js';
import {
  renderSmsStatus,
  renderTicketPrompts,
} from './text-area-patterns-ticket-sms.js';
import {
  renderEmailControls,
  renderNotePreview,
  renderReviewControls,
} from './text-area-patterns-email-review.js';
import {
  renderBioPreview,
  renderInlineActions,
  renderInlineDisplay,
} from './text-area-patterns-inline.js';
import {
  renderErrorBoundary,
  renderLazyStatus,
} from './text-area-lazy-features.js';
import { renderReliabilityStates } from './text-area-reliability.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Render for the text area. */
export function renderTextArea(host: WarTextAreaHost): TemplateResult<1> {
  const box = resolveEffectiveBoxConfig(host);
  const visibleRows = resolveVisibleRows(box.rows, host.minRows);
  const cols = normalizeCols(host.cols);
  const resizeMode = getNormalizedResize(host.resize);
  const wrapMode = box.wrap;
  const sizeMode = normalizeSize(host.size);
  const densityMode = host.resolvedDensity;
  const variantMode = normalizeVariant(host.variant);
  const scrollbarMode = normalizeScrollbar(host.scrollbar);
  const placement = resolveLabelPlacement(
    host.labelPlacement,
    host.floatingLabel,
  );
  const isFloated =
    placement === 'floating' &&
    (host.focused || host.value.length > 0 || host.placeholder.length > 0);
  const activeReason = host.isEffectivelyDisabled
    ? host.disabledReason
    : host.readOnly
      ? host.readOnlyReason
      : '';

  const isCodeDefaults =
    host.codeMode ||
    box.isCode ||
    box.fontFamily === 'mono' ||
    box.fontFamily === 'monospace';
  const effectiveSpellcheck = host.isSpellcheckSet
    ? host.spellcheck
    : isCodeDefaults
      ? false
      : host.spellcheck;
  const effectiveAutocorrect = host.isAutocorrectSet
    ? host.autocorrect
    : isCodeDefaults
      ? false
      : host.autocorrect;
  const effectiveAutocapitalize = host.isAutocapitalizeSet
    ? host.autocapitalize
    : isCodeDefaults
      ? 'off'
      : host.autocapitalize;
  const effectiveAutocomplete = host.isAutocompleteSet
    ? host.autocomplete
    : isCodeDefaults
      ? 'off'
      : host.autocomplete;

  const tabIndentActive = normalizeTabBehavior(box.tabBehavior) === 'indent';
  const placeholderHintText =
    host.activePlaceholders.length > 0 && host.activePlaceholderIndex >= 0
      ? getMessage(host, 'textAreaSnippetPlaceholderHint', {
          current: host.activePlaceholderIndex + 1,
          total: host.activePlaceholders.length,
        })
      : '';
  const tabHintText = placeholderHintText
    ? placeholderHintText
    : tabIndentActive
      ? getMessage(
          host,
          host.isTabEscaped
            ? 'textAreaTabEscapedHint'
            : 'textAreaTabIndentHint',
        )
      : '';

  const chatHintText =
    box.sendMode !== 'none'
      ? getMessage(
          host,
          box.sendMode === 'enter'
            ? 'textAreaChatHintEnter'
            : 'textAreaChatHintModEnter',
        )
      : '';

  const validation = computeValidationState(host);
  const hasVisibleError = validation.visibleErrors.length > 0;
  const hasWarning = validation.warnings.length > 0;
  const successText = !hasVisibleError ? host.success.trim() : '';
  const hintText = host.hint.trim();
  const hasCounter =
    box.showCount ||
    host.showWords ||
    host.showLines ||
    Boolean(host.messageFormat);
  const formattedDateStr = host.formattedDate;
  const hasSaveIndicator = getSaveState(host) !== 'idle';
  const hasFooterMessages =
    hasVisibleError ||
    hasWarning ||
    Boolean(successText) ||
    Boolean(hintText) ||
    Boolean(tabHintText) ||
    Boolean(chatHintText) ||
    host.isValidating;

  const containerStateClass = hasVisibleError
    ? 'state-error'
    : hasWarning
      ? 'state-warning'
      : successText
        ? 'state-success'
        : '';

  const activeWritingMode = getNormalizedWritingMode(host.writingMode);
  const effectiveBidi: WarTextAreaBidi = host.isolate
    ? getNormalizedBidi(host.bidi)
    : 'none';
  const resolvedDir = host.resolvedDirection;
  const activeLocaleStr = getLocale(host);
  const explicitHostDir = host.getAttribute('dir')?.trim().toLowerCase();

  const fontFamilyCss = resolveFontFamily(box.fontFamily);
  const fontSizeCss = resolveFontSize(host.fontSize || sizeMode);
  const scriptNeedsTallLineHeight =
    !host.lineHeight.trim() &&
    (activeWritingMode !== 'horizontal-tb' ||
      hasTallScript(`${host.label}${host.value}`));
  const lineHeightCss = scriptNeedsTallLineHeight
    ? '1.75'
    : resolveLineHeight(host.lineHeight);
  const numericLineHeight = Number.parseFloat(host.lineHeight);
  const lineHeightFactor =
    Number.isFinite(numericLineHeight) && numericLineHeight > 0
      ? numericLineHeight
      : host.lineHeight === 'tight'
        ? 1.25
        : host.lineHeight === 'relaxed' || scriptNeedsTallLineHeight
          ? 1.75
          : 1.5;

  const sharedTypographyVars = [
    `--_min-rows:${visibleRows}`,
    `--_font-family:${fontFamilyCss}`,
    `--_font-size:${fontSizeCss}`,
    `--_line-height:${lineHeightCss}`,
    `--_line-height-factor:${lineHeightFactor}`,
  ];

  const textareaRules = [
    ...sharedTypographyVars,
    `resize:${resizeMode}`,
    host.minHeight ? `min-block-size:${host.minHeight}` : '',
    host.maxHeight ? `max-block-size:${host.maxHeight}` : '',
    host.minWidth ? `min-inline-size:${host.minWidth}` : '',
    host.maxWidth ? `max-inline-size:${host.maxWidth}` : '',
    host.manualHeight !== undefined ? `block-size:${host.manualHeight}px` : '',
    host.manualWidth !== undefined ? `inline-size:${host.manualWidth}px` : '',
  ].filter(Boolean);

  const textareaStyles = textareaRules.join(';');
  const backdropStyles = sharedTypographyVars.join(';');
  const containerStyles =
    host.manualWidth !== undefined ? `inline-size:${host.manualWidth}px` : '';

  const strictCsp = isStrictCspActive(host);
  if (strictCsp) {
    const cspTextareaRules = [
      ...textareaRules,
      host.autoGrowHeightPx !== undefined
        ? `height:${host.autoGrowHeightPx}px`
        : '',
      host.autoGrowOverflowY ? `overflow-y:${host.autoGrowOverflowY}` : '',
    ].filter(Boolean);
    const blocks = [
      `.textarea { ${cspTextareaRules.join('; ')}; }`,
      `.backdrop { ${sharedTypographyVars.join('; ')}; }`,
    ];
    if (containerStyles) blocks.push(`.container { ${containerStyles}; }`);
    host.lastCspStyleText = blocks.join('\n');
  } else {
    host.lastCspStyleText = '';
  }

  const hasSlottedLabel =
    host.hasLabelSlot || handleSlotHasLightChild(host, 'label');
  const hasLabelContent = Boolean(host.label.trim()) || hasSlottedLabel;
  const abbreviatedLabel =
    host.abbreviate && host.abbreviate > 0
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

  const extLabelledbyText = resolveElementTextByIds(
    host.getRootNode(),
    host.ariaLabelledby,
    host.ownerDocument,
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

  const extDescribedbyText = resolveElementTextByIds(
    host.getRootNode(),
    host.ariaDescribedby,
    host.ownerDocument,
  );
  const hasLimitsSummary =
    host.minLength !== undefined ||
    host.maxLength !== undefined ||
    host.softLimit !== undefined ||
    host.hardLimit !== undefined ||
    host.maxLines !== undefined ||
    host.maxLineLength !== undefined ||
    host.required;
  const textAltMode = normalizeTextAlternativeMode(host.textAlternative);
  const hasTooltip = hasTooltipContent(host);
  const hasEmptyContent =
    host.hasEmptySlot ||
    handleSlotHasLightChild(host, 'empty') ||
    Boolean(host.emptyMessage.trim());
  const dataSummary = host.getLargeDataSummary();
  const auxiliaryPartsReady =
    !host.lazyParts || host.isPartsActivated || host.focused;
  const includeSummaryDesc = hasLimitsSummary || Boolean(host.ariaDescribedby);
  const motionMode = normalizeMotionMode(host.motion);
  const reducedMotionActive = host.isMotionReduced;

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

  const lineItems = host.lineSemantics ? host.getLineItems() : [];
  const activeLineIndex = computeActiveLineIndex(
    host.value,
    host.selectionStart ?? host.savedSelection?.start ?? 0,
  );
  const windowedLineItems = host.lineSemantics
    ? windowLineItems(lineItems, activeLineIndex)
    : [];

  const langItems = normalizeLanguageItems(host.languages);
  const activeLangCode = resolveActiveLanguageCode(host, langItems);
  const activeLangItem = langItems.find((it) => it.code === activeLangCode);
  const hasTicketPrompts =
    box.isTicket || (Array.isArray(host.prompts) && host.prompts.length > 0);
  const showCommentPreviewPanel =
    box.isCommentPreview && host.previewMode === 'preview';
  const isInlineDisplay = box.isInline && !host.editing;
  const isInlineEdit = box.isInline && host.editing;

  const describedByIds = [
    activeReason ? host.reasonId : '',
    hasVisibleError ? host.errorId : '',
    hasWarning ? host.warningId : '',
    successText ? host.successId : '',
    hintText ? host.hintId : '',
    tabHintText ? host.tabHintId : '',
    chatHintText ? host.chatHintId : '',
    hasTicketPrompts ? host.promptsId : '',
    host.pattern === 'sms' ? host.smsStatusId : '',
    host.pattern === 'review' ? host.reviewHintId : '',
    host.pattern === 'note' || host.deriveTitle ? host.notePreviewId : '',
    box.isBio ? host.bioPreviewId : '',
    host.isValidating ? host.busyId : '',
    hasCounter ? host.counterId : '',
    includeSummaryDesc ? host.a11ySummaryId : '',
    extDescribedbyText ? host.externalDescId : (host.ariaDescribedby ?? ''),
    textAltMode !== 'hidden' ? host.textAlternativeId : '',
    hasTooltip ? host.tooltipId : '',
  ]
    .filter(Boolean)
    .join(' ');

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
    highlightSegments.length === 0 &&
    host.value.length > 0;
  const syntaxSegments: WarTextAreaSyntaxSegment[] = showSyntaxOverlay
    ? buildSyntaxHighlightSegments(host.value, syntaxData.spans)
    : [];
  const showAnnotationOverlay =
    auxiliaryPartsReady &&
    highlightSegments.length === 0 &&
    !showSyntaxOverlay &&
    host.annotations.some((a) => !a.resolved && a.end > a.start);
  const annotationSegments = showAnnotationOverlay
    ? buildAnnotationSegments(host.value, host.annotations)
    : [];

  const hasMentionFeature =
    getNormalizedMentionTriggers(host.triggers, host.mentions.length > 0).length >
    0;
  const activeDescendantId =
    host.isMentionOpen && host.mentionResults.length > 0
      ? `${host.mentionListId}-opt-${host.mentionActiveIndex}`
      : undefined;

  const enterKeyHint =
    box.sendMode === 'enter' ? 'send' : box.isChat ? 'enter' : nothing;

  return html`
    <div
      part="base"
      dir=${resolvedDir}
      lang=${activeLocaleStr}
      data-writing-mode=${activeWritingMode}
      class=${[
        'base',
        `size-${sizeMode}`,
        `density-${densityMode}`,
        `writing-${activeWritingMode}`,
        cols !== undefined ? 'fixed-width' : '',
        host.fullscreenOpen ? 'is-fullscreen' : '',
        reducedMotionActive ? 'motion-reduced' : '',
        motionMode === 'full' ? 'motion-full' : '',
        host.touchTargets ? 'touch-targets' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      role=${host.fullscreenOpen ? 'dialog' : nothing}
      aria-modal=${host.fullscreenOpen ? 'true' : nothing}
      aria-label=${
        host.fullscreenOpen
          ? host.label || getMessage(host, 'textAreaFullscreenDialog')
          : nothing
      }
      @keydown=${host.fullscreenOpen ? host.handleFullscreenDialogKeyDown : nothing}
      @click=${(e: MouseEvent) => {
        if (host.fullscreenOpen && e.target === e.currentTarget) {
          host.closeFullscreen();
        }
      }}
    >
      ${
        extLabelledbyText
          ? html`<span id=${host.externalLabelId} class="sr-only"
              >${extLabelledbyText}</span
            >`
          : nothing
      }
      ${
        extDescribedbyText
          ? html`<span id=${host.externalDescId} class="sr-only"
              >${extDescribedbyText}</span
            >`
          : nothing
      }
      ${
        a11ySummaryText
          ? html`<span id=${host.a11ySummaryId} class="sr-only"
              >${a11ySummaryText}</span
            >`
          : nothing
      }
      ${placement === 'above' ? labelTemplate : nothing}
      ${placement !== 'above' && !hasLabelContent ? labelTemplate : nothing}
      <div
        part="container"
        class=${[
          'container',
          `variant-${variantMode}`,
          `placement-${placement}`,
          `writing-${activeWritingMode}`,
          isFloated ? 'floated' : '',
          host.focused ? 'focused' : '',
          host.isFocusVisible && host.focused ? 'focus-visible' : '',
          host.disabled ? 'disabled' : '',
          host.readOnly ? 'readonly' : '',
          host.isDragActive ? 'drag-over' : '',
          host.isIncrementalAnimating ? 'is-updating' : '',
          containerStateClass,
        ]
          .filter(Boolean)
          .join(' ')}
        style=${strictCsp ? nothing : containerStyles || nothing}
        @pointerenter=${host.handleHostPointerEnter}
        @pointerleave=${host.handleHostPointerLeave}
        @dragenter=${host.handleDragEnter}
        @dragover=${host.handleDragOver}
        @dragleave=${host.handleDragLeave}
        @drop=${host.handleDrop}
      >
        ${placement === 'inside' ? labelTemplate : nothing}
        ${renderLanguageTabs(host)}
        ${renderCommentTabs(host, box.isCommentPreview)}
        ${renderTicketPrompts(host, box.isTicket)} ${renderReviewControls(host)}
        ${renderNotePreview(host)} ${renderDraftBanner(host)}
        ${renderCollaboratorsStrip(host)} ${renderToolbar(host, 'header')}
        ${renderFindBar(host)}
        ${
          host.speechStatusMessage
            ? html`<p
                class=${`speech-status ${
                  host.dictationState === 'error' ||
                  host.speakingState === 'error'
                    ? 'is-error'
                    : ''
                }`}
              >
                ${host.speechStatusMessage}
              </p>`
            : nothing
        }
        ${renderInlineDisplay(host, isInlineDisplay)}
        ${renderCommentPreview(host, box.isCommentPreview)}
        <div
          part="field-row"
          class="field-row"
          ?hidden=${showCommentPreviewPanel || isInlineDisplay}
        >
          <div
            part="prefix"
            class="adornment adornment-prefix"
            ?hidden=${!(host.hasPrefixSlot || handleSlotHasLightChild(host, 'prefix'))}
          >
            <slot
              name="prefix"
              @slotchange=${(e: Event) => handleSlotChange(host, 'prefix', e)}
            ></slot>
          </div>
          ${renderGutter(host, box.lineNumbers)}
          <div part="textarea-wrapper" class="textarea-wrapper">
            ${placement === 'floating' ? labelTemplate : nothing}
            ${
              scrollbarMode !== 'native' && scrollbarMode !== 'hidden'
                ? html`<div
                      part="scroll-fade-top"
                      class="scroll-fade scroll-fade-top"
                      aria-hidden="true"
                    ></div>
                    <div
                      part="scroll-fade-bottom"
                      class="scroll-fade scroll-fade-bottom"
                      aria-hidden="true"
                    ></div>`
                : nothing
            }
            ${
              highlightSegments.length > 0
                ? html`<div
                    part="backdrop"
                    class=${`backdrop ${wrapMode === 'off' ? 'wrap-off' : ''}`}
                    style=${strictCsp ? nothing : backdropStyles}
                    aria-hidden="true"
                  >
                    ${highlightSegments.map((seg) =>
                      seg.kind
                        ? html`<mark class=${`hl-${seg.kind}`}
                            >${seg.text}</mark
                          >`
                        : seg.text,
                    )}${host.value.endsWith('\n') ? '\u200b' : ''}
                  </div>`
                : showSyntaxOverlay
                  ? html`<div
                      part="backdrop"
                      class=${`backdrop is-syntax ${wrapMode === 'off' ? 'wrap-off' : ''}`}
                      style=${strictCsp ? nothing : backdropStyles}
                      aria-hidden="true"
                    >
                      ${syntaxSegments.map((seg) =>
                        seg.token
                          ? html`<mark
                              class=${`hl-syntax hl-syntax-${seg.token} hl-deco-${seg.decoration ?? 'underline'}`}
                              data-token=${seg.token}
                              >${seg.text}</mark
                            >`
                          : seg.text,
                      )}${host.value.endsWith('\n') ? '\u200b' : ''}
                    </div>`
                  : showAnnotationOverlay
                    ? html`<div
                        part="backdrop"
                        class=${`backdrop ${wrapMode === 'off' ? 'wrap-off' : ''}`}
                        style=${strictCsp ? nothing : backdropStyles}
                        aria-hidden="true"
                      >
                        ${annotationSegments.map((seg) =>
                          seg.annotationIds.length > 0
                            ? html`<mark class="hl-annotation"
                                >${seg.text}</mark
                              >`
                            : seg.text,
                        )}${host.value.endsWith('\n') ? '\u200b' : ''}
                      </div>`
                    : nothing
            }
            ${renderRemoteCursorsLayer(host, backdropStyles, wrapMode, strictCsp)}
            <div
              part="empty-state"
              data-testid=${getTestIdAttr(host, 'empty')}
              class="empty-slot-overlay"
              ?hidden=${host.loading || host.value.length > 0 || !hasEmptyContent}
            >
              <slot
                name="empty"
                @slotchange=${(e: Event) => handleSlotChange(host, 'empty', e)}
                >${host.emptyMessage}</slot
              >
            </div>
            <textarea
              part="textarea"
              data-testid=${getTestIdAttr(host, 'textarea')}
              id=${host.textareaId}
              class=${[
                'textarea',
                cols !== undefined ? 'fixed-cols' : '',
                wrapMode === 'off' ? 'wrap-off' : 'wrap-on',
                scrollbarMode === 'styled' || scrollbarMode === 'auto'
                  ? 'scrollbar-styled'
                  : scrollbarMode === 'hidden'
                    ? 'scrollbar-hidden'
                    : '',
                showSyntaxOverlay ? 'has-syntax-highlight' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              style=${strictCsp ? nothing : textareaStyles}
              name=${host.name || nothing}
              dir=${activeLangItem?.dir || (explicitHostDir === 'auto' ? 'auto' : resolvedDir)}
              rows=${visibleRows}
              cols=${cols ?? nothing}
              wrap=${wrapMode}
              enterkeyhint=${enterKeyHint}
              placeholder=${handlePseudoDisplay(host, host.placeholder) || nothing}
              spellcheck=${effectiveSpellcheck ? 'true' : 'false'}
              .spellcheck=${effectiveSpellcheck}
              autocorrect=${effectiveAutocorrect ? 'on' : 'off'}
              .autocorrect=${effectiveAutocorrect}
              autocapitalize=${effectiveAutocapitalize}
              autocomplete=${effectiveAutocomplete || nothing}
              role=${hasMentionFeature ? 'combobox' : nothing}
              aria-autocomplete=${hasMentionFeature ? 'list' : nothing}
              aria-expanded=${
                hasMentionFeature
                  ? host.isMentionOpen
                    ? 'true'
                    : 'false'
                  : nothing
              }
              aria-controls=${hasMentionFeature ? host.mentionListId : nothing}
              aria-activedescendant=${activeDescendantId ?? nothing}
              ?disabled=${host.isEffectivelyDisabled}
              ?readonly=${host.readOnly}
              ?required=${host.required}
              aria-label=${computedAriaLabel}
              aria-labelledby=${computedAriaLabelledby}
              aria-describedby=${describedByIds || nothing}
              aria-invalid=${hasVisibleError || host.invalid || Boolean(host.invalidDataReasonState) ? 'true' : nothing}
              aria-busy=${host.isValidating || host.loading ? 'true' : nothing}
              aria-readonly=${host.readOnly ? 'true' : nothing}
              aria-multiline="true"
              .value=${host.value}
              @input=${host.handleInput}
              @change=${host.handleChange}
              @focus=${host.handleFocus}
              @blur=${host.handleBlur}
              @keydown=${host.handleTextareaKeyDown}
              @paste=${host.handlePaste}
              @scroll=${host.handleTextareaScroll}
              @select=${host.handleSelectionActivity}
              @keyup=${host.handleSelectionActivity}
              @mouseup=${host.handleSelectionActivity}
              @compositionstart=${host.handleCompositionStart}
              @compositionend=${host.handleCompositionEnd}
            ></textarea>
          </div>
          <div
            part="suffix"
            class="adornment adornment-suffix"
            ?hidden=${!(host.hasSuffixSlot || handleSlotHasLightChild(host, 'suffix'))}
          >
            <slot
              name="suffix"
              @slotchange=${(e: Event) => handleSlotChange(host, 'suffix', e)}
            ></slot>
          </div>
          ${renderCornerActions(host, box)}
        </div>
        ${renderInlineActions(host, isInlineEdit)} ${renderSmsStatus(host)}
        ${renderEmailControls(host)} ${renderBioPreview(host)}
        ${renderAttachments(host)} ${renderAnnotationsSection(host)}
        ${renderVersionsPanel(host)} ${renderTransformPreview(host)}
        ${renderRecentValuesMenu(host)} ${renderToolbar(host, 'footer')}
        ${host.container ? nothing : renderMentionList(host)}
        ${host.container ? nothing : renderEmojiPicker(host)}
        ${host.container ? nothing : renderSnippetsMenu(host)}
        ${renderLazyStatus(host)} ${renderErrorBoundary(host)}
        ${renderReliabilityStates(host, dataSummary)} ${renderDebugPanel(host)}
        ${renderDiagnosticsPanel(host)}
        ${
          resizeMode !== 'none' &&
          !host.isEffectivelyDisabled &&
          !isInlineDisplay &&
          !showCommentPreviewPanel
            ? html`<button
                type="button"
                part="resize-handle"
                class=${`resize-handle dir-${resizeMode}`}
                aria-label=${`${getMessage(host, 'textAreaResizeHandle')}. ${getMessage(host, 'textAreaResizeInstructions')}`}
                @pointerdown=${host.handleResizePointerDown}
                @pointermove=${host.handleResizePointerMove}
                @pointerup=${host.handleResizePointerUp}
                @pointercancel=${host.handleResizePointerUp}
                @keydown=${host.handleResizeKeyDown}
              >
                <span
                  part="resize-grip"
                  class="resize-grip"
                  aria-hidden="true"
                ></span>
              </button>`
            : nothing
        }
      </div>
      ${
        hasFooterMessages ||
        hasCounter ||
        hasSaveIndicator ||
        Boolean(formattedDateStr)
          ? html`<div part="footer" class="footer">
              ${
                hasFooterMessages
                  ? html`<div part="messages" class="messages">
                      ${
                        host.isValidating
                          ? html`<p
                              part="busy"
                              id=${host.busyId}
                              class="message message-busy"
                            >
                              <span
                                class="busy-spinner"
                                aria-hidden="true"
                              ></span>
                              <span
                                >${handleTVisual(host, 'textAreaValidating')}</span
                              >
                            </p>`
                          : nothing
                      }
                      ${
                        hasVisibleError
                          ? html`<p
                              part="error"
                              data-testid=${getTestIdAttr(host, 'error')}
                              id=${host.errorId}
                              class="message message-error"
                              dir=${effectiveBidi === 'none' ? nothing : 'auto'}
                              data-bidi=${effectiveBidi}
                            >
                              ${renderStatusIcon(host, 'error')}
                              <span
                                >${handlePseudoDisplay(host, validation.visibleErrors[0] ?? '')}</span
                              >
                            </p>`
                          : nothing
                      }
                      ${
                        hasWarning
                          ? html`<p
                              part="warning"
                              id=${host.warningId}
                              class="message message-warning"
                              dir=${effectiveBidi === 'none' ? nothing : 'auto'}
                              data-bidi=${effectiveBidi}
                            >
                              ${renderStatusIcon(host, 'warning')}
                              <span
                                >${handlePseudoDisplay(host, validation.warnings[0] ?? '')}</span
                              >
                            </p>`
                          : nothing
                      }
                      ${
                        successText
                          ? html`<p
                              part="success"
                              id=${host.successId}
                              class="message message-success"
                              dir=${effectiveBidi === 'none' ? nothing : 'auto'}
                              data-bidi=${effectiveBidi}
                            >
                              ${renderStatusIcon(host, 'success')}
                              <span
                                >${handlePseudoDisplay(host, successText)}</span
                              >
                            </p>`
                          : nothing
                      }
                      ${
                        hintText
                          ? html`<p
                              part="hint"
                              id=${host.hintId}
                              class="message message-hint"
                              dir=${effectiveBidi === 'none' ? nothing : 'auto'}
                              data-bidi=${effectiveBidi}
                            >
                              ${handlePseudoDisplay(host, hintText)}
                            </p>`
                          : nothing
                      }
                      ${
                        tabHintText
                          ? html`<p
                              part="tab-hint"
                              id=${host.tabHintId}
                              class="message message-hint"
                            >
                              ${handlePseudoDisplay(host, tabHintText)}
                            </p>`
                          : nothing
                      }
                      ${
                        chatHintText
                          ? html`<p
                              part="chat-hint"
                              id=${host.chatHintId}
                              class="message message-hint"
                            >
                              ${handlePseudoDisplay(host, chatHintText)}
                            </p>`
                          : nothing
                      }
                    </div>`
                  : nothing
              }
              ${
                formattedDateStr
                  ? html`<span
                      part="date"
                      class="meta-date"
                      dir=${effectiveBidi === 'none' ? nothing : 'auto'}
                      data-bidi=${effectiveBidi}
                      aria-label=${`${getMessage(host, 'textAreaDateLabel')}: ${formattedDateStr}`}
                      >${handlePseudoDisplay(host, formattedDateStr)}</span
                    >`
                  : nothing
              }
              ${renderSaveIndicator(host)}
              ${renderCounter(host, validation, box.showCount)}
            </div>`
          : nothing
      }
      ${
        hasTooltip && !host.container
          ? html`<div
              part="tooltip"
              id=${host.tooltipId}
              role="tooltip"
              class="tooltip"
              ?hidden=${!host.isTooltipOpen}
              @pointerenter=${host.handleTooltipPointerEnter}
              @pointerleave=${host.handleTooltipPointerLeave}
            >
              <slot
                name="tooltip"
                @slotchange=${(e: Event) => handleSlotChange(host, 'tooltip', e)}
                >${host.tooltip}</slot
              >
            </div>`
          : html`<div hidden>
              <slot
                name="tooltip"
                @slotchange=${(e: Event) => handleSlotChange(host, 'tooltip', e)}
              ></slot>
            </div>`
      }
      ${
        textAltMode !== 'hidden'
          ? html`<div
              part="text-alternative"
              id=${host.textAlternativeId}
              role="region"
              aria-label=${getMessage(host, 'textAreaTextAlternativeLabel')}
              class=${
                textAltMode === 'assistive'
                  ? 'text-alternative sr-only'
                  : 'text-alternative'
              }
            >
              ${host.describe()}
            </div>`
          : nothing
      }
      ${
        host.lineSemantics
          ? html`<div
              part="line-items"
              class="sr-only"
              role="list"
              aria-label=${getMessage(host, 'textAreaLinesLabel')}
            >
              ${windowedLineItems.map(
                (item) =>
                  html`<div
                    part="line"
                    role="listitem"
                    aria-posinset=${item.position}
                    aria-setsize=${item.setSize}
                    aria-level=${item.level}
                    aria-current=${item.active ? 'true' : nothing}
                    aria-invalid=${item.invalid ? 'true' : nothing}
                    aria-label=${`${item.name}: ${item.value || 'empty'}${item.group ? ` (${item.group})` : ''}`}
                  >
                    ${item.name}: ${item.value}
                  </div>`,
              )}
            </div>`
          : nothing
      }
      ${
        activeReason
          ? html`<p part="reason" id=${host.reasonId} class="reason">
              ${activeReason}
            </p>`
          : nothing
      }
    </div>
  `;
}
