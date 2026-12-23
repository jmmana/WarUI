/** The preview pane, the split divider and the preview's pointer handlers. */
import { html, nothing } from 'lit';
import { getMessage } from './markdown-editor-messages.js';
import { focusPane } from './markdown-editor-layout.js';
import {
  getMinimumRatio,
  handleDividerDown,
  handleDividerKey,
  handleDividerMove,
  handleDividerUp,
} from './markdown-editor-divider.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { resolvePreviewToSource } from './markdown-editor-source-map.js';
import { setSelection } from './markdown-editor-value.js';
import { toggleTask } from './markdown-editor-task-toggle.js';
import type { MarkdownEditorHost } from './markdown-editor-host.js';

/** Renders the divider between the source and preview panes. */
export function renderDivider(editor: MarkdownEditorHost, ratio: number) {
  return html`<div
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
@keydown=${(e: KeyboardEvent) => handleDividerKey(editor, e)}
@pointerdown=${(e: PointerEvent) => handleDividerDown(editor, e)}
@pointermove=${(e: PointerEvent) => handleDividerMove(editor, e)}
@pointerup=${() => handleDividerUp(editor)}
></div>`;
}

/** Renders the preview pane. */
export function renderPreviewPane(editor: MarkdownEditorHost, empty: boolean) {
  const internals = getMarkdownEditorInternals(editor);
  return html`<div class="pane" data-pane="preview">
<div
part="preview"
class="preview ${editor.previewClassName}"
role="document"
tabindex="0"
aria-label=${getMessage(editor, 'preview')}
dir=${editor.dir || nothing}
@click=${(e: MouseEvent) => handlePreviewClick(editor, e)}
@dblclick=${(e: MouseEvent) => handlePreviewDblClick(editor, e)}
@scroll=${internals.onPreviewScroll}
></div>
${
                empty && editor.placeholder && editor.placeholderInPreview
                  ? html`<p class="placeholder" data-role="preview-placeholder">
${editor.placeholder}
</p>`
                  : nothing
              }
${editor.isStale ? html`<span class="stale" role="status">${getMessage(editor, 'stale')}</span>` : nothing}
</div>`;
}

/** Handle preview click for the markdown editor. */
export function handlePreviewClick(
  editor: MarkdownEditorHost,
  event: MouseEvent,
): void {
  const box = (event.target as Element | null)?.closest?.<HTMLInputElement>(
    'input[data-task-line]',
  );
  if (box) {
    const line = Number(box.getAttribute('data-task-line'));
    if (toggleTask(editor, line) === undefined) event.preventDefault();
    return;
  }
  const a = (event.target as Element | null)?.closest?.('a');
  if (!a) return;
  const href = a.getAttribute('href') ?? '';
  const proceed = editor.emit(
    'linkclick',
    { href, text: a.textContent ?? '', event },
    { cancelable: true },
  );
  if (!proceed) event.preventDefault();
}

/** Handle preview dbl click for the markdown editor. */
export function handlePreviewDblClick(
  editor: MarkdownEditorHost,
  event: MouseEvent,
): void {
  const range = resolvePreviewToSource(editor, event.target as Element | null);
  if (!range) return;
  const element = (event.target as Element).closest<HTMLElement>(
    '[data-line]',
  )!;
  const proceed = editor.emit(
    'previewactivate',
    { element, range, event },
    { cancelable: true },
  );
  if (proceed && editor.jumpToSource) {
    setSelection(editor, range.start.offset);
    focusPane(editor, 'source');
  }
}
