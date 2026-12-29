/** The preview pane, the split divider and the preview's pointer handlers. */
import { html, nothing } from 'lit';
import { getMessage } from './markdown-editor-messages.js';
import {
  getRatioBounds,
  handleDividerDown,
  handleDividerKey,
  handleDividerMove,
  handleDividerUp,
} from './markdown-editor-divider.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import {
  handleLocateClick,
  handleLocateKey,
  applyLocate,
} from './markdown-editor-locate.js';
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
    aria-valuemin=${Math.round(getRatioBounds(editor)[0] * 100)}
    aria-valuemax=${Math.round(getRatioBounds(editor)[1] * 100)}
    aria-label=${getMessage(editor, editor.resizableSplit ? 'dividerPanes' : 'divider', editor.resizableSplit ? 'Resize source and preview panes' : 'Resize editor and preview')}
    aria-disabled=${editor.disabled || !editor.resizable ? 'true' : nothing}
    @keydown=${(e: KeyboardEvent) => handleDividerKey(editor, e)}
    @pointerdown=${(e: PointerEvent) => handleDividerDown(editor, e)}
    @pointermove=${(e: PointerEvent) => handleDividerMove(editor, e)}
    @pointerup=${() => handleDividerUp(editor)}
    @pointercancel=${() => handleDividerUp(editor)}
    @lostpointercapture=${() => handleDividerUp(editor)}
  ></div>`;
}

/** Renders the preview pane. */
export function renderPreviewPane(editor: MarkdownEditorHost, empty: boolean) {
  const internals = getMarkdownEditorInternals(editor);
  return html`<div part="preview-pane" class="pane" data-pane="preview">
    <div
      part="preview"
      class="preview ${editor.previewClassName}"
      role="document"
      tabindex="0"
      aria-label=${getMessage(editor, 'preview', 'Preview')}
      dir=${editor.dir || nothing}
      @click=${(e: MouseEvent) => {
        handlePreviewClick(editor, e);
        handleLocateClick(editor, e);
      }}
      @keydown=${(e: KeyboardEvent) => handleLocateKey(editor, e)}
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
    ${editor.isStale ? html`<span class="stale" role="status">${getMessage(editor, 'stale', 'Updating preview')}</span>` : nothing}
  </div>`;
}

/**
 * Follows a link to a place in the same document, such as a footnote and its way back:
 * the browser cannot find an id inside a shadow tree.
 */
function applyAnchorScroll(
  editor: MarkdownEditorHost,
  anchor: string,
  event: Event,
): void {
  let decoded = anchor;
  try {
    decoded = decodeURIComponent(anchor);
  } catch {
    // A malformed escape is looked for as it is written.
  }
  const target = [
    ...(editor.previewElement?.querySelectorAll<HTMLElement>('[id]') ?? []),
  ].find((element) => element.id === anchor || element.id === decoded);
  if (!target) return;
  event.preventDefault();
  if (!target.matches('a[href]')) target.tabIndex = -1;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'nearest' });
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
  else if (href.startsWith('#'))
    applyAnchorScroll(editor, href.slice(1), event);
}

/** Handle preview dbl click for the markdown editor. */
export function handlePreviewDblClick(
  editor: MarkdownEditorHost,
  event: MouseEvent,
): void {
  if (editor.jumpTrigger !== 'dblclick') return;
  // Without jump-to-source the event is still sent, and nothing moves.
  applyLocate(editor, event.target as Element, event, editor.jumpToSource);
}
