import {
  normalizeToolbarPosition,
  resolveToolbarItems,
} from './text-area-presentation-helpers.js';
import { html, nothing, type TemplateResult } from 'lit';
import type {
  WarTextAreaFileEncoding,
  WarTextAreaLineEnding,
} from './text-area-collaboration-helpers.js';
import { loadFeatureAndRun } from './text-area-lazy-features.js';
import { getMessage } from './text-area-i18n-messages.js';
import { getSpeechRecognitionCtor } from './text-area-speech-dictation.js';
import {
  getSpeechSynthesis,
  getSpeechSynthesisUtteranceCtor,
} from './text-area-speech-synthesis.js';
import {
  handleSlotChange,
  handleSlotHasLightChild,
} from './text-area-accessibility.js';
import { renderDataToolbarItems } from './text-area-toolbar-actions.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Render toolbar for the text area. */
export function renderToolbar(
  host: WarTextAreaHost,
  position: 'header' | 'footer',
): TemplateResult<1> {
  const canDictate = host.dictation && Boolean(getSpeechRecognitionCtor(host));
  const canSpeak =
    host.readAloud &&
    Boolean(getSpeechSynthesis(host) && getSpeechSynthesisUtteranceCtor(host));
  const isChat = host.pattern === 'chat';
  const hasFileButton =
    !isChat && !host.attachable && Boolean(host.acceptFiles.trim());
  const hasSnippets = Array.isArray(host.snippets) && host.snippets.length > 0;
  const hasRecentTool =
    host.recentValues === true ||
    (Array.isArray(host.recentValues) && host.recentValues.length > 0);
  const hasBuiltinTools =
    host.historyControls ||
    host.emojiPicker ||
    hasSnippets ||
    host.findEnabled ||
    hasFileButton ||
    canDictate ||
    canSpeak ||
    host.annotatable ||
    host.versionHistory ||
    Boolean(host.transform) ||
    host.importExport ||
    hasRecentTool;

  const resolvedPos = normalizeToolbarPosition(host.toolbarPosition);
  const { headerItems, footerItems } = resolveToolbarItems(
    host.toolbar,
    resolvedPos,
  );
  const dataItems = position === 'header' ? headerItems : footerItems;
  const includeBuiltins =
    hasBuiltinTools &&
    ((position === 'header' &&
      (resolvedPos === 'header' || resolvedPos === 'both')) ||
      (position === 'footer' && resolvedPos === 'footer'));
  const hasSlotContent =
    position === 'header'
      ? host.hasHeaderSlot || handleSlotHasLightChild(host, 'header')
      : host.hasFooterSlot || handleSlotHasLightChild(host, 'footer');

  const slotEl =
    position === 'header'
      ? html`<slot
          name="header"
          @slotchange=${(e: Event) => handleSlotChange(host, 'header', e)}
        ></slot>`
      : html`<slot
          name="footer"
          @slotchange=${(e: Event) => handleSlotChange(host, 'footer', e)}
        ></slot>`;

  if (!includeBuiltins && dataItems.length === 0 && !hasSlotContent) {
    return html`<div hidden>${slotEl}</div>`;
  }

  const roOrDis = host.disabled || host.readOnly;

  return html`<div
    part=${position === 'header' ? 'toolbar' : 'footer-toolbar'}
    class=${position === 'header' ? 'toolbar' : 'toolbar toolbar-footer'}
    role="toolbar"
    aria-label=${
      position === 'header'
        ? getMessage(host, 'textAreaToolbarHeaderLabel')
        : getMessage(host, 'textAreaToolbarFooterLabel')
    }
    @keydown=${host.handleToolbarKeyDown}
  >
    ${
      includeBuiltins
        ? html`
            ${
              host.historyControls
                ? html`<button
                      type="button"
                      part="undo-button"
                      class="tool-btn"
                      aria-label=${getMessage(host, 'textAreaUndo')}
                      ?disabled=${roOrDis || !host.canUndo}
                      @mousedown=${(e: MouseEvent) => e.preventDefault()}
                      @click=${() => host.undo()}
                    >
                      ↶ ${getMessage(host, 'textAreaUndo')}
                    </button>
                    <button
                      type="button"
                      part="redo-button"
                      class="tool-btn"
                      aria-label=${getMessage(host, 'textAreaRedo')}
                      ?disabled=${roOrDis || !host.canRedo}
                      @mousedown=${(e: MouseEvent) => e.preventDefault()}
                      @click=${() => host.redo()}
                    >
                      ↷ ${getMessage(host, 'textAreaRedo')}
                    </button>`
                : nothing
            }
            ${
              host.emojiPicker
                ? html`<button
                    type="button"
                    part="emoji-button"
                    class="tool-btn"
                    aria-label=${getMessage(host, 'textAreaEmojiButton')}
                    aria-expanded=${host.emojiPickerOpen ? 'true' : 'false'}
                    aria-haspopup="dialog"
                    ?disabled=${roOrDis}
                    @mousedown=${(e: MouseEvent) => e.preventDefault()}
                    @click=${() => {
                      void loadFeatureAndRun(host, 'editing', () => {
                        host.emojiPickerOpen = !host.emojiPickerOpen;
                        host.isSnippetsMenuOpen = false;
                      });
                    }}
                  >
                    😀
                  </button>`
                : nothing
            }
            ${
              hasSnippets
                ? html`<button
                    type="button"
                    part="snippets-button"
                    class="tool-btn"
                    aria-label=${getMessage(host, 'textAreaSnippetsButton')}
                    aria-expanded=${host.isSnippetsMenuOpen ? 'true' : 'false'}
                    aria-haspopup="menu"
                    ?disabled=${roOrDis}
                    @mousedown=${(e: MouseEvent) => e.preventDefault()}
                    @click=${() => {
                      void loadFeatureAndRun(host, 'editing', () => {
                        host.isSnippetsMenuOpen = !host.isSnippetsMenuOpen;
                        host.emojiPickerOpen = false;
                      });
                    }}
                  >
                    ${getMessage(host, 'textAreaSnippetsButton')}
                  </button>`
                : nothing
            }
            ${
              host.findEnabled
                ? html`<button
                    type="button"
                    part="find-button"
                    class="tool-btn"
                    aria-label=${getMessage(host, 'textAreaFindButton')}
                    aria-expanded=${host.findOpen ? 'true' : 'false'}
                    ?disabled=${host.disabled}
                    @click=${() => {
                      if (host.findOpen) host.closeFind();
                      else host.openFind(true);
                    }}
                  >
                    ${getMessage(host, 'textAreaFindButton')}
                  </button>`
                : nothing
            }
            ${
              hasFileButton
                ? html`<button
                      type="button"
                      part="file-button"
                      class="tool-btn"
                      aria-label=${getMessage(host, 'textAreaDropFileButton')}
                      ?disabled=${roOrDis}
                      @click=${() => {
                        const input =
                          host.shadowRoot?.querySelector<HTMLInputElement>(
                            'input.hidden-file-input',
                          );
                        input?.click();
                      }}
                    >
                      ${getMessage(host, 'textAreaDropFileButton')}
                    </button>
                    <input
                      type="file"
                      class="hidden-file-input"
                      accept=${host.acceptFiles}
                      tabindex="-1"
                      aria-hidden="true"
                      ?disabled=${roOrDis}
                      @change=${host.handleFileInputChange}
                    />`
                : nothing
            }
            ${
              canDictate
                ? html`<button
                    type="button"
                    part="dictation-button"
                    class="tool-btn"
                    aria-label=${
                      host.dictationState === 'listening'
                        ? getMessage(host, 'textAreaDictationStop')
                        : getMessage(host, 'textAreaDictationStart')
                    }
                    aria-pressed=${
                      host.dictationState === 'listening' ? 'true' : 'false'
                    }
                    ?disabled=${roOrDis}
                    @click=${() => host.toggleDictation()}
                  >
                    ${
                      host.dictationState === 'listening'
                        ? getMessage(host, 'textAreaDictationStop')
                        : getMessage(host, 'textAreaDictationStart')
                    }
                  </button>`
                : nothing
            }
            ${
              canSpeak
                ? html`<button
                    type="button"
                    part="speak-button"
                    class="tool-btn"
                    aria-label=${
                      host.speakingState === 'speaking'
                        ? getMessage(host, 'textAreaSpeakStop')
                        : getMessage(host, 'textAreaSpeakStart')
                    }
                    aria-pressed=${
                      host.speakingState === 'speaking' ? 'true' : 'false'
                    }
                    ?disabled=${host.disabled}
                    @click=${() => {
                      if (host.speakingState === 'speaking')
                        host.stopSpeaking();
                      else host.speak();
                    }}
                  >
                    ${
                      host.speakingState === 'speaking'
                        ? getMessage(host, 'textAreaSpeakStop')
                        : getMessage(host, 'textAreaSpeakStart')
                    }
                  </button>`
                : nothing
            }
            ${
              host.annotatable
                ? html`<button
                    type="button"
                    part="annotation-add-button"
                    class="tool-btn"
                    aria-label=${getMessage(host, 'textAreaAnnotationAddButton')}
                    aria-expanded=${host.annotationComposerOpen ? 'true' : 'false'}
                    ?disabled=${roOrDis}
                    @mousedown=${(e: MouseEvent) => e.preventDefault()}
                    @click=${() => {
                      host.annotationComposerOpen =
                        !host.annotationComposerOpen;
                    }}
                  >
                    ${getMessage(host, 'textAreaAnnotationAddButton')}
                  </button>`
                : nothing
            }
            ${
              host.versionHistory
                ? html`<button
                    type="button"
                    part="versions-button"
                    class="tool-btn"
                    aria-label=${getMessage(host, 'textAreaVersionsButton')}
                    aria-expanded=${host.versionsOpen ? 'true' : 'false'}
                    ?disabled=${host.disabled}
                    @click=${() => {
                      void loadFeatureAndRun(host, 'collaboration', () => {
                        if (host.versionsOpen) host.closeVersions();
                        else host.openVersions();
                      });
                    }}
                  >
                    ${getMessage(host, 'textAreaVersionsButton')}
                  </button>`
                : nothing
            }
            ${
              host.transform
                ? host.transformActions.length > 0
                  ? host.transformActions.map(
                      (act) =>
                        html`<button
                          type="button"
                          part="transform-button"
                          class="tool-btn"
                          ?disabled=${roOrDis || host.isTransformLoading}
                          @click=${() =>
                            void host.runTransform({
                              action: act.id,
                              targetLanguage: act.targetLanguage,
                            })}
                        >
                          ${act.label}
                        </button>`,
                    )
                  : html`<button
                      type="button"
                      part="transform-button"
                      class="tool-btn"
                      ?disabled=${roOrDis || host.isTransformLoading}
                      @click=${() => void host.runTransform()}
                    >
                      ${getMessage(host, 'textAreaTransformButton')}
                    </button>`
                : nothing
            }
            ${
              host.importExport
                ? html`<button
                      type="button"
                      part="import-button"
                      class="tool-btn"
                      ?disabled=${roOrDis}
                      @click=${() => {
                        const input =
                          host.shadowRoot?.querySelector<HTMLInputElement>(
                            'input.import-file-input',
                          );
                        input?.click();
                      }}
                    >
                      ${getMessage(host, 'textAreaImportButton')}
                    </button>
                    <input
                      type="file"
                      class="hidden-file-input import-file-input"
                      accept=${host.acceptFiles || '.txt,.md,.json,.csv,text/*'}
                      tabindex="-1"
                      aria-hidden="true"
                      ?disabled=${roOrDis}
                      @change=${(e: Event) => {
                        const input = e.target as HTMLInputElement;
                        const file = input.files?.[0];
                        input.value = '';
                        if (file) void host.importFile(file);
                      }}
                    />
                    <button
                      type="button"
                      part="export-button"
                      class="tool-btn"
                      ?disabled=${host.disabled}
                      @click=${() => {
                        void loadFeatureAndRun(host, 'import-export', () => {
                          void host.exportFile();
                        });
                      }}
                    >
                      ${getMessage(host, 'textAreaExportButton')}
                    </button>
                    <select
                      part="encoding-select"
                      class="tool-select"
                      aria-label=${getMessage(host, 'textAreaEncodingLabel')}
                      .value=${host.selectedEncoding}
                      ?disabled=${host.disabled}
                      @change=${(e: Event) => {
                        host.selectedEncoding = (e.target as HTMLSelectElement)
                          .value as WarTextAreaFileEncoding;
                      }}
                    >
                      <option value="utf-8">UTF-8</option>
                      <option value="utf-16le">UTF-16LE</option>
                      <option value="iso-8859-1">ISO-8859-1</option>
                    </select>
                    <select
                      part="line-ending-select"
                      class="tool-select"
                      aria-label=${getMessage(host, 'textAreaLineEndingLabel')}
                      .value=${host.selectedLineEnding}
                      ?disabled=${host.disabled}
                      @change=${(e: Event) => {
                        host.selectedLineEnding = (
                          e.target as HTMLSelectElement
                        ).value as WarTextAreaLineEnding;
                      }}
                    >
                      <option value="lf">LF</option>
                      <option value="crlf">CRLF</option>
                    </select>`
                : nothing
            }
            ${
              hasRecentTool
                ? html`<button
                    type="button"
                    part="recent-values-button"
                    class="tool-btn"
                    aria-label=${getMessage(host, 'textAreaRecentValuesButton')}
                    aria-haspopup="menu"
                    aria-expanded=${host.recentValuesOpen ? 'true' : 'false'}
                    ?disabled=${roOrDis}
                    @click=${() => {
                      if (host.recentValuesOpen) host.closeRecentValuesMenu();
                      else host.openRecentValuesMenu();
                    }}
                  >
                    ${getMessage(host, 'textAreaRecentValuesButton')}
                  </button>`
                : nothing
            }
          `
        : nothing
    }
    ${renderDataToolbarItems(host, dataItems, position)} ${slotEl}
  </div>`;
}
