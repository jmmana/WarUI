/** The touch formatting bar, docked above an on-screen keyboard. */
import { html, nothing } from 'lit';
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { getCaretLine, getFramePart } from './markdown-editor-frame-state.js';
import { getMessage } from './markdown-editor-messages.js';
import { isCoarsePointer } from './markdown-editor-touch-load.js';

type Action = (editor: MarkdownEditorHost) => unknown;
const getCommandAction =
  (id: string): Action =>
  (editor) =>
    editor.execute(id);
const getInsertAction =
  (text: string): Action =>
  (editor) =>
    editor.replaceSelection(text);

const BUTTONS: ReadonlyArray<readonly [string, string, string, Action]> = [
  ['heading', '#', 'Heading', getCommandAction('heading')],
  ['bold', '**', 'Bold', getCommandAction('bold')],
  ['italic', '*', 'Italic', getCommandAction('italic')],
  ['code', '`', 'Code', getCommandAction('code')],
  ['task', '- [ ]', 'Task', getInsertAction('- [ ] ')],
  ['link', '[ ]( )', 'Link', getCommandAction('link')],
  ['image', '![ ]', 'Image', getInsertAction('![]()')],
  ['tab', '⇥', 'Indent', getInsertAction('  ')],
  ['undo', '↶', 'Undo', (editor) => editor.undo()],
  ['redo', '↷', 'Redo', (editor) => editor.redo()],
];

const isShown = (editor: MarkdownEditorHost): boolean =>
  editor.mobileToolbar === 'bottom' ||
  editor.mobileToolbar === 'top' ||
  (editor.mobileToolbar === 'auto' && isCoarsePointer());

/** The bar at the place asked for: `top`, else under the panes. */
export function renderMobileBar(
  editor: MarkdownEditorHost,
  place: 'head' | 'foot',
) {
  const isTop = editor.mobileToolbar === 'top';
  if (!isShown(editor) || isTop !== (place === 'head')) return nothing;
  return html`<div
    class="mobilebar"
    part="mobile-toolbar"
    role="toolbar"
    aria-label=${getMessage(editor, 'mobileBar', 'Quick formatting')}
    @pointerdown=${(event: Event) => event.preventDefault()}
  >
    ${BUTTONS.map(
      ([id, face, english, action]) =>
        html`<button
          type="button"
          data-action=${id}
          aria-label=${getMessage(editor, `mobile_${id}`, english)}
          ?disabled=${editor.disabled || editor.readOnly}
          @click=${() => void action(editor)}
        >
          ${face}
        </button>`,
    )}
  </div>`;
}

/** Keeps the caret line above the docked bar. */
function applyCaretAbove(editor: MarkdownEditorHost, limit: number): void {
  const source = editor.sourceElement;
  if (!source) return;
  const [line, height] = getCaretLine(source);
  const bottom =
    source.getBoundingClientRect().top + (line + 1) * height - source.scrollTop;
  if (bottom <= limit) return;
  const before = source.scrollTop;
  source.scrollTop += bottom - limit;
  // A source that cannot scroll that far moves the page for the rest.
  const rest = bottom - limit - (source.scrollTop - before);
  if (rest > 1) source.ownerDocument.defaultView?.scrollBy?.(0, rest);
}

/** Fixes the bar above the keyboard while there is one, else lets it rest. */
export function applyDock(editor: MarkdownEditorHost): void {
  const bar = getFramePart(editor, '.mobilebar');
  const view = editor.ownerDocument.defaultView;
  if (!bar || !view || editor.mobileToolbar === 'top') return;
  const visual = view.visualViewport;
  const measured = visual
    ? view.innerHeight - visual.height - visual.offsetTop
    : 0;
  const inset = Math.max(0, editor.keyboardInset ?? measured);
  const isTyping =
    editor.keyboardInset !== undefined ||
    !!(editor.renderRoot as ShadowRoot).activeElement;
  const isDocked = inset > 0 && isTyping;
  bar.toggleAttribute('data-docked', isDocked);
  bar.style.insetBlockEnd = isDocked ? `${inset}px` : '';
  if (isDocked) applyCaretAbove(editor, bar.getBoundingClientRect().top);
}
