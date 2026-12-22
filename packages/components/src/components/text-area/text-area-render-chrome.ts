import { renderSpeechStatus } from './text-area-render-speech.js';
import type * as Pattern from './features/pattern.js';
import type { TextAreaRenderState } from './text-area-render.js';
import { html, nothing, type TemplateResult } from 'lit';
import type { WarTextAreaLineItem, WarTextAreaTextAlternativeMode } from './text-area-a11y-types.js';
import { renderDebugPanel, renderDiagnosticsPanel } from './text-area-diagnostics.js';
import { handleSlotChange } from './text-area-accessibility.js';
import { getMessage } from './text-area-i18n-messages.js';
import { renderToolbar } from './text-area-toolbar-render.js';
import { renderAttachments } from './text-area-attachments-edit.js';
import { renderDraftBanner } from './text-area-drafts-render.js';
import { renderAnnotationsSection, renderCollaboratorsStrip, renderVersionsPanel } from './text-area-collaboration.js';
import { renderTransformPreview } from './text-area-transforms.js';
import { renderRecentValuesMenu } from './text-area-recent-values.js';
import { renderFindBar } from './text-area-find-replace.js';
import { renderMentionList } from './text-area-mentions.js';
import { renderEmojiPicker, renderSnippetsMenu } from './text-area-emoji-snippets.js';
import { renderErrorBoundary, renderLazyStatus } from './text-area-lazy-features.js';
import { renderReliabilityStates } from './text-area-reliability.js';
import type { WarTextAreaHost } from './text-area-host.js';

import { renderResizeHandle } from './text-area-render-field.js';

/** Render the trailing sections section. @exception default-path */
export function renderTrailingSections(host: WarTextAreaHost, state: TextAreaRenderState): TemplateResult<1> {
  const { activeReason, textAltMode, hasTooltip, windowedLineItems } = state;
  return html`        ${renderTooltip(host, hasTooltip)}
        ${renderTextAlternative(host, textAltMode)}
        ${ renderLineItems(host, windowedLineItems)}
        ${activeReason
          ? html`<p part="reason" id=${host.reasonId} class="reason">
            ${activeReason}
          </p>`
          : nothing}`;
}

/** Compute the container classes value. @exception default-path */
export function computeContainerClasses(host: WarTextAreaHost, state: TextAreaRenderState): string {
  const { activeWritingMode, placement, variantMode, isFloated, containerStateClass } = state;
  return [
 'container',
            `variant-${variantMode}`,
            `placement-${placement}`,
            `writing-${activeWritingMode}`,
            isFloated ? 'floated' : '', host.focused ? 'focused' : '', host.isFocusVisible && host.focused ? 'focus-visible' : '', host.disabled ? 'disabled' : '', host.readOnly ? 'readonly' : '', host.isDragActive ? 'drag-over' : '', host.isIncrementalAnimating ? 'is-updating' : '',
            containerStateClass,
          ]
            .filter(Boolean)
            .join(' ');
}

/** Compute the base classes value. @exception default-path */
export function computeBaseClasses(host: WarTextAreaHost, state: TextAreaRenderState): string {
  const { sizeMode, activeWritingMode, densityMode, cols, reducedMotionActive, motionMode } = state;
  return [
 'base',
          `size-${sizeMode}`,
          `density-${densityMode}`,
          `writing-${activeWritingMode}`,
          cols !== undefined ? 'fixed-width' : '', host.fullscreenOpen ? 'is-fullscreen' : '',
          reducedMotionActive ? 'motion-reduced' : '',
          motionMode === 'full' ? 'motion-full' : '', host.touchTargets ? 'touch-targets' : '',
        ]
          .filter(Boolean)
          .join(' ');
}

/** Render the label and screen reader texts section. @exception default-path */
export function renderLabelAndScreenReaderTexts(host: WarTextAreaHost, state: TextAreaRenderState): TemplateResult<1> {
  const { extDescribedbyText, extLabelledbyText, a11ySummaryText, placement, labelTemplate } = state;
  return html`        ${extLabelledbyText
          ? html`<span id=${host.externalLabelId} class="sr-only"
            >${extLabelledbyText}</span
          >`
          : nothing}
        ${extDescribedbyText
          ? html`<span id=${host.externalDescId} class="sr-only"
            >${extDescribedbyText}</span
          >`
          : nothing}
        ${a11ySummaryText
          ? html`<span id=${host.a11ySummaryId} class="sr-only"
            >${a11ySummaryText}</span
          >`
          : nothing}
        ${placement === 'above' ? labelTemplate : nothing}`;
}

/** Render the container header section. @exception default-path */
export function renderContainerHeader(host: WarTextAreaHost, state: TextAreaRenderState): TemplateResult<1> {
  const { box, isInlineDisplay } = state;
  const view = host.feature<typeof Pattern>('pattern');
  return html`          ${view?.renderLanguageTabs(host) ?? nothing}
          ${view?.renderCommentTabs(host, box.isCommentPreview) ?? nothing}
          ${view?.renderTicketPrompts(host, box.isTicket) ?? nothing}
          ${view?.renderReviewControls(host) ?? nothing}
          ${view?.renderNotePreview(host) ?? nothing}
          ${renderDraftBanner(host)}
          ${renderCollaboratorsStrip(host)}
          ${renderToolbar(host, 'header')}
          ${renderFindBar(host)}
          ${ renderSpeechStatus(host)}
          ${view?.renderInlineDisplay(host, isInlineDisplay) ?? nothing}
          ${view?.renderCommentPreview(host, box.isCommentPreview) ?? nothing}`;
}

/** Render the auxiliary panels section. @exception default-path */
export function renderAuxiliaryPanels(host: WarTextAreaHost, state: TextAreaRenderState): TemplateResult<1> {
  const { isInlineEdit, dataSummary } = state;
  const view = host.feature<typeof Pattern>('pattern');
  return html`          ${view?.renderInlineActions(host, isInlineEdit) ?? nothing}
          ${view?.renderSmsStatus(host) ?? nothing}
          ${view?.renderEmailControls(host) ?? nothing}
          ${view?.renderBioPreview(host) ?? nothing}
          ${renderAttachments(host)}
          ${renderAnnotationsSection(host)}
          ${renderVersionsPanel(host)}
          ${renderTransformPreview(host)}
          ${renderRecentValuesMenu(host)}
          ${renderToolbar(host, 'footer')}
          ${host.container ? nothing : renderMentionList(host)}
          ${host.container ? nothing : renderEmojiPicker(host)}
          ${host.container ? nothing : renderSnippetsMenu(host)}
          ${renderLazyStatus(host)}
          ${renderErrorBoundary(host)}
          ${renderReliabilityStates(host, dataSummary)}
          ${renderDebugPanel(host)}
          ${renderDiagnosticsPanel(host)}
          ${renderResizeHandle(host, state)}`;
}

/** Render the tooltip section. @exception default-path */
export function renderTooltip(host: WarTextAreaHost, hasTooltip: boolean): TemplateResult<1> {
  return hasTooltip && !host.container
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
          </div>`;
}

/** Render the text alternative section. @exception default-path */
export function renderTextAlternative(host: WarTextAreaHost, textAltMode: WarTextAreaTextAlternativeMode): TemplateResult<1> | typeof nothing {
  return textAltMode !== 'hidden'
          ? html`<div
            part="text-alternative"
            id=${host.textAlternativeId}
            role="region"
            aria-label=${getMessage(host, 'textAreaTextAlternativeLabel')}
            class=${textAltMode === 'assistive'
              ? 'text-alternative sr-only'
              : 'text-alternative'}
          >
            ${host.describe()}
          </div>`
          : nothing;
}

/** Render the line items section. @exception default-path */
export function renderLineItems(host: WarTextAreaHost, windowedLineItems: readonly WarTextAreaLineItem[]): TemplateResult<1> | typeof nothing {
  return host.lineSemantics
          ? html`<div
            part="line-items"
            class="sr-only"
            role="list"
            aria-label=${getMessage(host, 'textAreaLinesLabel')}
          >
            ${windowedLineItems.map(
              (item) => html`<div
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
          : nothing;
}
