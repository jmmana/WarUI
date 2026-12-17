import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { applyModeRequest, getMinimumRatio } from './markdown-editor-layout.js';
import { getAllowedModes } from './markdown-editor-dialect.js';
import { getLabelTexts, getMessage } from './markdown-editor-messages.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { handleTabKey, renderHelp } from './markdown-editor-keyboard.js';
import { html, nothing } from 'lit';
import { mdHighlight } from './md-highlight.js';
import { resolveEditGuard } from './markdown-editor-source.js';

/** Render for the markdown editor. */
export function render(editor: MarkdownEditorHost) {
  const internals = getMarkdownEditorInternals(editor);
  const mode = editor.currentMode;
  const labels = getLabelTexts(editor);
  const showSource =
    mode === 'source' ||
    (mode === 'split' &&
      (editor.layout !== 'tabs' || editor.activeTab === 'source'));
  const showRich = mode === 'wysiwyg';
  const showPreview =
    mode === 'preview' ||
    (mode === 'split' &&
      (editor.layout !== 'tabs' || editor.activeTab === 'preview'));
  const empty = editor.text === '';
  const ratio = editor.currentSplitRatio;
  const split = mode === 'split' && editor.layout !== 'tabs';
  const modes = getAllowedModes(editor);
  return html`<div
    part="base"
    class="base"
    data-mode=${mode}
    ?data-wrap=${editor.lineWrapping}
    ?data-highlight=${editor.sourceHighlighting && showSource}
    ?data-virtualized=${editor.virtualization}
    aria-disabled=${editor.disabled ? 'true' : nothing}
  >
    ${
      editor.showModeSwitcher
        ? html`<div
            part="modes"
            class="modes"
            role="tablist"
            aria-label=${getMessage(editor, 'modeSwitcher')}
          >
            ${modes.map(
              (m) =>
                html`<button
                  part="mode"
                  class="mode"
                  type="button"
                  role="tab"
                  data-mode=${m}
                  aria-selected=${m === mode ? 'true' : 'false'}
                  tabindex=${m === mode ? '0' : '-1'}
                  aria-label=${labels[m]}
                  ?disabled=${editor.disabled}
                  @click=${() => applyModeRequest(editor, m, 'user')}
                  @keydown=${(e: KeyboardEvent) => handleTabKey(editor, e, modes, m)}
                >
                  ${labels[m]}
                </button>`,
            )}
          </div>`
        : nothing
    }
    ${
      mode === 'split' && editor.layout === 'tabs'
        ? html`<div
            class="modes"
            role="tablist"
            aria-label=${getMessage(editor, 'panes')}
            data-role="pane-tabs"
          >
            ${(['source', 'preview'] as const).map(
              (t) =>
                html`<button
                  class="mode"
                  type="button"
                  role="tab"
                  data-tab=${t}
                  aria-selected=${editor.activeTab === t ? 'true' : 'false'}
                  @click=${() => {
                    editor.activeTab = t;
                  }}
                >
                  ${t === 'source' ? labels.source : labels.preview}
                </button>`,
            )}
          </div>`
        : nothing
    }
    <div
      class="panes"
      data-layout=${editor.layout}
      data-preview-position=${editor.previewPosition}
      @keydown=${internals.onKeyDown}
    >
      ${
        showSource
          ? html`<div class="pane" data-pane="source">
              <div class="stack">
                ${
                  editor.sourceHighlighting
                    ? html`<pre
                        class="hl"
                        aria-hidden="true"
                        part="highlight"
                        dir=${editor.dir || nothing}
                        .innerHTML=${mdHighlight(editor.text) + '\n'}
                      ></pre>`
                    : nothing
                }
                <textarea
                  part="source"
                  class="source"
                  spellcheck="false"
                  wrap=${editor.lineWrapping ? 'soft' : 'off'}
                  placeholder=${editor.placeholder}
                  aria-label=${editor.label || getMessage(editor, 'source')}
                  aria-multiline="true"
                  aria-placeholder=${editor.placeholder || nothing}
                  aria-readonly=${editor.readOnly ? 'true' : nothing}
                  aria-disabled=${editor.disabled ? 'true' : nothing}
                  aria-describedby="hint"
                  aria-required=${editor.required ? 'true' : nothing}
                  dir=${editor.dir || nothing}
                  lang=${editor.lang || nothing}
                  ?readonly=${editor.readOnly}
                  ?disabled=${editor.disabled}
                  @input=${internals.onInput}
                  @beforeinput=${internals.onBeforeInput}
                  @keydown=${internals.onSourceKey}
                  @keyup=${internals.syncSelection}
                  @select=${internals.syncSelection}
                  @pointerup=${internals.syncSelection}
                  @focus=${internals.syncSelection}
                  @scroll=${internals.onSourceScroll}
                  @paste=${(e: ClipboardEvent) => resolveEditGuard(editor, e, 'paste')}
                  @cut=${(e: ClipboardEvent) => resolveEditGuard(editor, e, 'cut')}
                  @drop=${(e: DragEvent) => resolveEditGuard(editor, e, 'drop')}
                  @compositionstart=${internals.onCompositionStart}
                  @compositionend=${internals.onCompositionEnd}
                ></textarea>
              </div>
              <span id="hint" class="sr-only"
                >${getMessage(editor, 'tabHint')}</span
              >
            </div>`
          : nothing
      }
      ${
        showRich
          ? html`<div class="pane" data-pane="rich">
              <div
                part="rich"
                class="rich"
                role="textbox"
                aria-multiline="true"
                aria-label=${editor.label || getMessage(editor, 'rich')}
                aria-placeholder=${editor.placeholder || nothing}
                aria-readonly=${editor.readOnly ? 'true' : nothing}
                aria-disabled=${editor.disabled ? 'true' : nothing}
                aria-describedby="rich-live"
                tabindex=${editor.disabled ? '-1' : '0'}
                contenteditable=${editor.readOnly || editor.disabled ? 'false' : 'true'}
                dir=${editor.dir || nothing}
                @input=${internals.onRichInput}
                @keydown=${internals.onRichKey}
                @beforeinput=${internals.onBeforeInput}
                @paste=${(e: ClipboardEvent) => resolveEditGuard(editor, e, 'paste')}
                @cut=${(e: ClipboardEvent) => resolveEditGuard(editor, e, 'cut')}
                @drop=${(e: DragEvent) => resolveEditGuard(editor, e, 'drop')}
              ></div>
              ${empty && editor.placeholder ? html`<p class="placeholder" data-role="placeholder">${editor.placeholder}</p>` : nothing}
              <span
                id="rich-live"
                class="sr-only"
                role="status"
                aria-live="polite"
                >${internals.richStatus}</span
              >
            </div>`
          : nothing
      }
      ${
        split && editor.resizable !== undefined
          ? html`<div
              part="divider"
              class="divider"
              role="separator"
              tabindex=${editor.disabled || !editor.resizable ? '-1' : '0'}
              aria-orientation=${editor.layout === 'stacked' ? 'horizontal' : 'vertical'}
              aria-valuenow=${Math.round(ratio * 100)}
              aria-valuemin=${Math.round(getMinimumRatio(editor) * 100)}
              aria-valuemax=${Math.round((1 - getMinimumRatio(editor)) * 100)}
              aria-label=${getMessage(editor, 'divider')}
              aria-disabled=${editor.disabled || !editor.resizable ? 'true' : nothing}
              @keydown=${internals.onDividerKey}
              @pointerdown=${internals.onDividerDown}
              @pointermove=${internals.onDividerMove}
              @pointerup=${internals.onDividerUp}
            ></div>`
          : nothing
      }
      ${
        showPreview
          ? html`<div class="pane" data-pane="preview">
              <div
                part="preview"
                class="preview ${editor.previewClassName}"
                role="document"
                tabindex="0"
                aria-label=${getMessage(editor, 'preview')}
                dir=${editor.dir || nothing}
                @click=${internals.onPreviewClick}
                @dblclick=${internals.onPreviewDblClick}
                @scroll=${internals.onPreviewScroll}
              ></div>
              ${
                empty && editor.placeholder && editor.placeholderInPreview
                  ? html`<p class="placeholder" data-role="preview-placeholder">
                      ${editor.placeholder}
                    </p>`
                  : nothing
              }
              ${editor.staleState ? html`<span class="stale" role="status">${getMessage(editor, 'stale')}</span>` : nothing}
            </div>`
          : nothing
      }
    </div>
    ${
      editor.showStatus
        ? html`<div class="status" role="status">
            ${editor.text.length} ${getMessage(editor, 'characters')}
          </div>`
        : nothing
    }
    <span
      class="sr-only"
      data-role="dialect-live"
      role="status"
      aria-live="polite"
      >${internals.dialectAnnouncement}</span
    >
    ${editor.helpOpen ? renderHelp(editor) : nothing}
  </div>`;
}
