import { html, nothing, type TemplateResult } from 'lit';
import type { WarTextAreaFileEncoding, WarTextAreaLineEnding } from './text-area-collaboration-helpers.js';
import { loadFeatureAndRun } from './text-area-lazy-features.js';
import { getMessage } from './text-area-i18n-messages.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Render the import and export controls section. */
export function renderImportExportControls(host: WarTextAreaHost, roOrDis: boolean): TemplateResult<1> | typeof nothing {
  return host.importExport
    ? html`${renderImportControls(host, roOrDis)}${renderExportControls(host)}`
    : nothing;
}

/** Render the import button and file input. */
export function renderImportControls(host: WarTextAreaHost, roOrDis: boolean): TemplateResult<1> {
  return html`<button
                    type="button"
                    part="import-button"
                    class="tool-btn"
                    ?disabled=${roOrDis}
                    @click=${() => {
                      const input = host.shadowRoot?.querySelector<HTMLInputElement>(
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
                  />`;
}

/** Render the export button and the encoding and line ending selects. */
export function renderExportControls(host: WarTextAreaHost): TemplateResult<1> {
  return html`<button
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
                    @change=${(e: Event) => { host.selectedEncoding = (e.target as HTMLSelectElement)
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
                    @change=${(e: Event) => { host.selectedLineEnding = (e.target as HTMLSelectElement)
                        .value as WarTextAreaLineEnding;
                    }}
                  >
                    <option value="lf">LF</option>
                    <option value="crlf">CRLF</option>
                  </select>`;
}

/** Render the file button section. */
export function renderFileButton(host: WarTextAreaHost, hasFileButton: boolean, roOrDis: boolean): TemplateResult<1> | typeof nothing {
  return hasFileButton
            ? html`<button
                    type="button"
                    part="file-button"
                    class="tool-btn"
                    aria-label=${getMessage(host, 'textAreaDropFileButton')}
                    ?disabled=${roOrDis}
                    @click=${() => {
                      const input = host.shadowRoot?.querySelector<HTMLInputElement>(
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
            : nothing;
}

/** Render the dictation button section. */
export function renderDictationButton(host: WarTextAreaHost, canDictate: boolean, roOrDis: boolean): TemplateResult<1> | typeof nothing {
  return canDictate
            ? html`<button
                  type="button"
                  part="dictation-button"
                  class="tool-btn"
                  aria-label=${ host.dictationState === 'listening'
                    ? getMessage(host, 'textAreaDictationStop')
                    : getMessage(host, 'textAreaDictationStart')}
                  aria-pressed=${ host.dictationState === 'listening'
                    ? 'true'
                    : 'false'}
                  ?disabled=${roOrDis}
                  @click=${() => host.toggleDictation()}
                >
                  ${ host.dictationState === 'listening'
                    ? getMessage(host, 'textAreaDictationStop')
                    : getMessage(host, 'textAreaDictationStart')}
                </button>`
            : nothing;
}

/** Render the speak button section. */
export function renderSpeakButton(host: WarTextAreaHost, canSpeak: boolean): TemplateResult<1> | typeof nothing {
  return canSpeak
            ? html`<button
                  type="button"
                  part="speak-button"
                  class="tool-btn"
                  aria-label=${ host.speakingState === 'speaking'
                    ? getMessage(host, 'textAreaSpeakStop')
                    : getMessage(host, 'textAreaSpeakStart')}
                  aria-pressed=${ host.speakingState === 'speaking'
                    ? 'true'
                    : 'false'}
                  ?disabled=${host.disabled}
                  @click=${() => {
                    if (host.speakingState === 'speaking') host.stopSpeaking();
                    else host.speak();
                  }}
                >
                  ${ host.speakingState === 'speaking'
                    ? getMessage(host, 'textAreaSpeakStop')
                    : getMessage(host, 'textAreaSpeakStart')}
                </button>`
            : nothing;
}
