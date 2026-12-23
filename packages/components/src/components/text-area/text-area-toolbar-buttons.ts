import { html, nothing, type TemplateResult } from 'lit';

import { loadFeatureAndRun } from './text-area-lazy-features.js';
import { getMessage } from './text-area-i18n-messages.js';

import type { WarTextAreaHost } from './text-area-host.js';

/** Render the history buttons section. */
export function renderHistoryButtons(host: WarTextAreaHost, roOrDis: boolean): TemplateResult<1> | typeof nothing {
  return host.historyControls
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
            : nothing;
}

/** Render the emoji button section. */
export function renderEmojiButton(host: WarTextAreaHost, roOrDis: boolean): TemplateResult<1> | typeof nothing {
  return host.emojiPicker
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
                    void loadFeatureAndRun(host, 'editing', () => { host.emojiPickerOpen = !host.emojiPickerOpen; host.isSnippetsMenuOpen = false;
                    });
                  }}
                >
                  😀
                </button>`
            : nothing;
}

/** Render the snippets button section. */
export function renderSnippetsButton(host: WarTextAreaHost, hasSnippets: boolean, roOrDis: boolean): TemplateResult<1> | typeof nothing {
  return hasSnippets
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
                    void loadFeatureAndRun(host, 'editing', () => { host.isSnippetsMenuOpen = !host.isSnippetsMenuOpen; host.emojiPickerOpen = false;
                    });
                  }}
                >
                  ${getMessage(host, 'textAreaSnippetsButton')}
                </button>`
            : nothing;
}

/** Render the find button section. */
export function renderFindButton(host: WarTextAreaHost): TemplateResult<1> | typeof nothing {
  return host.findEnabled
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
            : nothing;
}

/** Render the annotation add button section. */
export function renderAnnotationAddButton(host: WarTextAreaHost, roOrDis: boolean): TemplateResult<1> | typeof nothing {
  return host.annotatable
            ? html`<button
                  type="button"
                  part="annotation-add-button"
                  class="tool-btn"
                  aria-label=${getMessage(host, 'textAreaAnnotationAddButton')}
                  aria-expanded=${host.annotationComposerOpen ? 'true' : 'false'}
                  ?disabled=${roOrDis}
                  @mousedown=${(e: MouseEvent) => e.preventDefault()}
                  @click=${() => { host.annotationComposerOpen = !host.annotationComposerOpen;
                  }}
                >
                  ${getMessage(host, 'textAreaAnnotationAddButton')}
                </button>`
            : nothing;
}

/** Render the versions button section. */
export function renderVersionsButton(host: WarTextAreaHost): TemplateResult<1> | typeof nothing {
  return host.versionHistory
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
            : nothing;
}

/** Render the transform button section. */
export function renderTransformButton(host: WarTextAreaHost, roOrDis: boolean): TemplateResult<1> | typeof nothing | TemplateResult<1>[] {
  return host.transform
            ? host.transformActions.length > 0
              ? host.transformActions.map(
                  (act) => html`<button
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
            : nothing;
}

/** Render the recent values button section. */
export function renderRecentValuesButton(host: WarTextAreaHost, hasRecentTool: boolean, roOrDis: boolean): TemplateResult<1> | typeof nothing {
  return hasRecentTool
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
            : nothing;
}

