import type { TextAreaRenderState } from './text-area-render.js';
import { html, nothing, type TemplateResult } from 'lit';
import type { WarTextAreaScrollbar } from './text-area-presentation-types.js';

import { getTestIdAttr } from './text-area-diagnostics.js';
import { handleSlotChange, handleSlotHasLightChild } from './text-area-accessibility.js';
import { getMessage, handlePseudoDisplay } from './text-area-i18n-messages.js';
import { renderGutter } from './text-area-gutter-highlight.js';
import { renderCornerActions } from './text-area-corner-actions.js';

import { renderRemoteCursorsLayer } from './text-area-collaboration.js';

import type { WarTextAreaHost } from './text-area-host.js';

/** Render the field row section. @exception default-path */
export function renderFieldRow(host: WarTextAreaHost, state: TextAreaRenderState): TemplateResult<1> {
  const { box, isInlineDisplay, showCommentPreviewPanel } = state;
  return html`          <div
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
            ${renderTextareaWrapper(host, state)}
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
          </div>`;
}

/** Render the textarea wrapper section. @exception default-path */
export function renderTextareaWrapper(host: WarTextAreaHost, state: TextAreaRenderState): TemplateResult<1> {
  const { placement, labelTemplate, strictCsp, scrollbarMode, wrapMode, backdropStyles, hasEmptyContent } = state;
  return html`            <div part="textarea-wrapper" class="textarea-wrapper">
              ${placement === 'floating' ? labelTemplate : nothing}
              ${renderScrollFadeTop(scrollbarMode)}
              ${renderBackdrop(host, state)}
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
              ${renderTextareaElement(host, state)}
            </div>`;
}

/** Render the textarea element section. */
export function renderTextareaElement(host: WarTextAreaHost, state: TextAreaRenderState): TemplateResult<1> {
  const { visibleRows, hasVisibleError, resolvedDir, cols, strictCsp, scrollbarMode, wrapMode, showSyntaxOverlay, textareaStyles, activeLangItem, explicitHostDir, enterKeyHint, effectiveSpellcheck, effectiveAutocorrect, effectiveAutocapitalize, effectiveAutocomplete, hasMentionFeature, activeDescendantId, computedAriaLabel, computedAriaLabelledby, describedByIds } = state;
  return html`              <textarea
                part="textarea"
                data-testid=${getTestIdAttr(host, 'textarea')}
                id=${host.textareaId}
                class=${computeTextareaClasses(cols, wrapMode, scrollbarMode, showSyntaxOverlay)}
                style=${strictCsp ? nothing : textareaStyles}
                name=${host.name || nothing}
                dir=${activeLangItem?.dir || (explicitHostDir === 'auto' ? 'auto' : resolvedDir)}
                rows=${visibleRows}
                cols=${cols ?? nothing}
                wrap=${wrapMode}
                enterkeyhint=${enterKeyHint}
                placeholder=${handlePseudoDisplay(host, host.placeholder) || nothing}
                spellcheck=${effectiveSpellcheck ? 'true' : 'false'} .spellcheck=${effectiveSpellcheck}
                autocorrect=${effectiveAutocorrect ? 'on' : 'off'} .autocorrect=${effectiveAutocorrect}
                autocapitalize=${effectiveAutocapitalize}
                autocomplete=${effectiveAutocomplete || nothing}
                role=${hasMentionFeature ? 'combobox' : nothing}
                aria-autocomplete=${hasMentionFeature ? 'list' : nothing}
                aria-expanded=${hasMentionFeature ? (host.isMentionOpen ? 'true' : 'false') : nothing}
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
              ></textarea>`;
}

/** Compute the class list of the textarea element. @exception default-path */
export function computeTextareaClasses(cols: number | undefined, wrapMode: string, scrollbarMode: string, showSyntaxOverlay: boolean): string {
  return [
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
                  .join(' ');
}

/** Render the scroll fade top section. @exception default-path */
export function renderScrollFadeTop(scrollbarMode: WarTextAreaScrollbar): TemplateResult<1> | typeof nothing {
  return scrollbarMode !== 'native' && scrollbarMode !== 'hidden'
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
                : nothing;
}

/** Render the backdrop section. @exception default-path */
export function renderBackdrop(host: WarTextAreaHost, state: TextAreaRenderState): TemplateResult<1> | typeof nothing {
  const { strictCsp, highlightSegments, wrapMode, backdropStyles, showSyntaxOverlay, syntaxSegments, showAnnotationOverlay, annotationSegments } = state;
  return highlightSegments.length > 0
                ? html`<div
                  part="backdrop"
                  class=${`backdrop ${wrapMode === 'off' ? 'wrap-off' : ''}`}
                  style=${strictCsp ? nothing : backdropStyles}
                  aria-hidden="true"
                >
                  ${highlightSegments.map((seg) =>
                    seg.kind
                      ? html`<mark class=${`hl-${seg.kind}`}>${seg.text}</mark>`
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
                          ? html`<mark class="hl-annotation">${seg.text}</mark>`
                          : seg.text,
                      )}${host.value.endsWith('\n') ? '\u200b' : ''}
                    </div>`
                    : nothing;
}

/** Render the resize handle section. @exception default-path */
export function renderResizeHandle(host: WarTextAreaHost, state: TextAreaRenderState): TemplateResult<1> | typeof nothing {
  const { resizeMode, isInlineDisplay, showCommentPreviewPanel } = state;
  return resizeMode !== 'none' && !host.isEffectivelyDisabled && !isInlineDisplay && !showCommentPreviewPanel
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
              <span part="resize-grip" class="resize-grip" aria-hidden="true"></span>
            </button>`
            : nothing;
}
