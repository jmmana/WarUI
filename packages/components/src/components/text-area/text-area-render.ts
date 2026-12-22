

import { html, nothing, type TemplateResult } from 'lit';

import { getMessage } from './text-area-i18n-messages.js';

import type { WarTextAreaHost } from './text-area-host.js';
import { computeLayoutModes, computeInputHints, computeFooterState, computeTypographyMetrics, computeStyleStrings } from './text-area-render-state.js';
import { computeLabelState, computeAriaLabels, computeSummaryText, computeLineAndLanguageItems, computeDescribedByIds, computeOverlayState } from './text-area-render-summary.js';
import { renderFieldRow } from './text-area-render-field.js';
import { renderFooterSection } from './text-area-render-messages.js';
import { computeBaseClasses, computeContainerClasses, renderLabelAndScreenReaderTexts, renderContainerHeader, renderAuxiliaryPanels, renderTrailingSections } from './text-area-render-chrome.js';

/** Accumulated render state shared by the extracted template sections. */
export type TextAreaRenderState = Parameters<typeof renderTextAreaBody>[1];

/** Render for the text area. */
export function render(host: WarTextAreaHost): TemplateResult<1> {
  const state0 = computeLayoutModes(host);
  const state1 = { ...state0, ...computeInputHints(host, state0) };
  const state2 = { ...state1, ...computeFooterState(host, state1) };
  const state3 = { ...state2, ...computeTypographyMetrics(host, state2) };
  const state4 = { ...state3, ...computeStyleStrings(host, state3) };
  const state5 = { ...state4, ...computeLabelState(host, state4) };
  const state6 = { ...state5, ...computeAriaLabels(host, state5) };
  const state7 = { ...state6, ...computeSummaryText(host, state6) };
  const state8 = { ...state7, ...computeLineAndLanguageItems(host, state7) };
  const state9 = { ...state8, ...computeDescribedByIds(host, state8) };
  const state10 = { ...state9, ...computeOverlayState(host, state9) };
  return renderTextAreaBody(host, state10);
}

/** Render the text area body markup of render. @exception default-path */
function renderTextAreaBody(host: WarTextAreaHost, state: ReturnType<typeof computeLayoutModes> & ReturnType<typeof computeInputHints> & ReturnType<typeof computeFooterState> & ReturnType<typeof computeTypographyMetrics> & ReturnType<typeof computeStyleStrings> & ReturnType<typeof computeLabelState> & ReturnType<typeof computeAriaLabels> & ReturnType<typeof computeSummaryText> & ReturnType<typeof computeLineAndLanguageItems> & ReturnType<typeof computeDescribedByIds> & ReturnType<typeof computeOverlayState>) {
  const { hasLabelContent, resolvedDir, activeLocaleStr, activeWritingMode, placement, labelTemplate, strictCsp, containerStyles } = state;

  return html`
      <div
        part="base"
        dir=${resolvedDir}
        lang=${activeLocaleStr}
        data-writing-mode=${activeWritingMode}
        class=${computeBaseClasses(host, state)}
        role=${host.fullscreenOpen ? 'dialog' : nothing}
        aria-modal=${host.fullscreenOpen ? 'true' : nothing}
        aria-label=${ host.fullscreenOpen
          ? host.label || getMessage(host, 'textAreaFullscreenDialog')
          : nothing}
        @keydown=${host.fullscreenOpen ? host.handleFullscreenDialogKeyDown : nothing}
        @click=${(e: MouseEvent) => {
          if (host.fullscreenOpen && e.target === e.currentTarget) { host.closeFullscreen();
          }
        }}
      >
        ${renderLabelAndScreenReaderTexts(host, state)}
        ${placement !== 'above' && !hasLabelContent ? labelTemplate : nothing}
        <div
          part="container"
          class=${computeContainerClasses(host, state)}
          style=${strictCsp ? nothing : containerStyles || nothing}
          @pointerenter=${host.handleHostPointerEnter}
          @pointerleave=${host.handleHostPointerLeave}
          @dragenter=${host.handleDragEnter}
          @dragover=${host.handleDragOver}
          @dragleave=${host.handleDragLeave}
          @drop=${host.handleDrop}
        >
          ${placement === 'inside' ? labelTemplate : nothing}
          ${renderContainerHeader(host, state)}
          ${renderFieldRow(host, state)}
          ${renderAuxiliaryPanels(host, state)}
        </div>
        ${renderFooterSection(host, state)}
        ${renderTrailingSections(host, state)}
      </div>
    `;
}

