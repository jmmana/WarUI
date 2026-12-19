import { normalizeToolbarPosition, resolveToolbarItems } from './text-area-presentation-helpers.js';
import { html, nothing, type TemplateResult } from 'lit';

import { getMessage } from './text-area-i18n-messages.js';
import { getSpeechRecognitionCtor } from './text-area-speech-dictation.js';
import { getSpeechSynthesis, getSpeechSynthesisUtteranceCtor } from './text-area-speech-synthesis.js';
import { handleSlotChange, handleSlotHasLightChild } from './text-area-accessibility.js';
import { renderDataToolbarItems } from './text-area-toolbar-actions.js';
import type { WarTextAreaHost } from './text-area-host.js';
import { renderHistoryButtons, renderEmojiButton, renderSnippetsButton, renderFindButton, renderAnnotationAddButton, renderVersionsButton, renderTransformButton, renderRecentValuesButton } from './text-area-toolbar-buttons.js';
import { renderImportExportControls, renderFileButton, renderDictationButton, renderSpeakButton } from './text-area-toolbar-io-buttons.js';

/** Render toolbar for the text area. */
export function renderToolbar( host: WarTextAreaHost, position: 'header' | 'footer', ): TemplateResult<1> {
  const { canDictate, canSpeak, hasFileButton, hasSnippets, hasRecentTool, hasBuiltinTools } =
    resolveToolbarToolFlags(host);

  const resolvedPos = normalizeToolbarPosition(host.toolbarPosition);
  const { headerItems, footerItems } = resolveToolbarItems( host.toolbar,
    resolvedPos,
  );
  const dataItems = position === 'header' ? headerItems : footerItems;
  const includeBuiltins = shouldIncludeBuiltinTools(hasBuiltinTools, position, resolvedPos);
  const hasSlotContent = hasToolbarSlotContent(host, position);

  const slotEl = renderToolbarSlot(host, position);

  if (!includeBuiltins && dataItems.length === 0 && !hasSlotContent) {
    return html`<div hidden>${slotEl}</div>`;
  }

  const roOrDis = host.disabled || host.readOnly;

  return html`<div
      part=${position === 'header' ? 'toolbar' : 'footer-toolbar'}
      class=${position === 'header' ? 'toolbar' : 'toolbar toolbar-footer'}
      role="toolbar"
      aria-label=${position === 'header'
        ? getMessage(host, 'textAreaToolbarHeaderLabel')
        : getMessage(host, 'textAreaToolbarFooterLabel')}
      @keydown=${host.handleToolbarKeyDown}
    >
      ${includeBuiltins
        ? html`
          ${ renderHistoryButtons(host, roOrDis)}
          ${ renderEmojiButton(host, roOrDis)}
          ${renderSnippetsButton(host, hasSnippets, roOrDis)}
          ${ renderFindButton(host)}
          ${renderFileButton(host, hasFileButton, roOrDis)}
          ${renderDictationButton(host, canDictate, roOrDis)}
          ${renderSpeakButton(host, canSpeak)}
          ${ renderAnnotationAddButton(host, roOrDis)}
          ${ renderVersionsButton(host)}
          ${ renderTransformButton(host, roOrDis)}
          ${ renderImportExportControls(host, roOrDis)}
          ${renderRecentValuesButton(host, hasRecentTool, roOrDis)}
        `
        : nothing}
      ${renderDataToolbarItems(host, dataItems, position)}
      ${slotEl}
    </div>`;
}

/** Decide whether the built-in tools show in this toolbar position. */
function shouldIncludeBuiltinTools(hasBuiltinTools: boolean, position: 'header' | 'footer', resolvedPos: string): boolean {
  return (
    hasBuiltinTools &&
    ((position === 'header' &&
      (resolvedPos === 'header' || resolvedPos === 'both')) ||
      (position === 'footer' && resolvedPos === 'footer'))
  );
}

/** Check whether the toolbar slot has content for this position. */
function hasToolbarSlotContent(host: WarTextAreaHost, position: 'header' | 'footer'): boolean {
  return position === 'header'
    ? host.hasHeaderSlot || handleSlotHasLightChild(host, 'header')
    : host.hasFooterSlot || handleSlotHasLightChild(host, 'footer');
}

/** Render the header or footer slot of the toolbar. */
function renderToolbarSlot(host: WarTextAreaHost, position: 'header' | 'footer'): TemplateResult<1> {
  return position === 'header'
      ? html`<slot
            name="header"
            @slotchange=${(e: Event) => handleSlotChange(host, 'header', e)}
          ></slot>`
      : html`<slot
            name="footer"
            @slotchange=${(e: Event) => handleSlotChange(host, 'footer', e)}
          ></slot>`;
}

/** Resolve which built-in toolbar tools are available. */
function resolveToolbarToolFlags(host: WarTextAreaHost): {
  canDictate: boolean;
  canSpeak: boolean;
  hasFileButton: boolean;
  hasSnippets: boolean;
  hasRecentTool: boolean;
  hasBuiltinTools: boolean;
} {
  const canDictate = host.dictation && Boolean(getSpeechRecognitionCtor(host));
  const canSpeak = host.readAloud &&
    Boolean(getSpeechSynthesis(host) && getSpeechSynthesisUtteranceCtor(host));
  const isChat = host.pattern === 'chat';
  const hasFileButton =
    !isChat && !host.attachable && Boolean(host.acceptFiles.trim());
  const hasSnippets = Array.isArray(host.snippets) && host.snippets.length > 0;
  const hasRecentTool = host.recentValues === true ||
    (Array.isArray(host.recentValues) && host.recentValues.length > 0);
  const hasBuiltinTools = host.historyControls || host.emojiPicker ||
    hasSnippets || host.findEnabled ||
    hasFileButton ||
    canDictate ||
    canSpeak || host.annotatable || host.versionHistory ||
    Boolean(host.transform) || host.importExport ||
    hasRecentTool;
  return { canDictate, canSpeak, hasFileButton, hasSnippets, hasRecentTool, hasBuiltinTools };
}

