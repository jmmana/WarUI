/** The view buttons a page asks for with `viewButtons`. */
import { html, nothing } from 'lit';
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { hasViewButton } from './markdown-editor-frame-state.js';
import { getMessage } from './markdown-editor-messages.js';
import { isTabbedMode } from './markdown-editor-view-mode.js';

const MODES = [
  ['split', 'mode_split', 'Split'],
  ['edit', 'mode_edit', 'Edit'],
  ['preview', 'mode_preview', 'Preview'],
  ['tabbed', 'mode_tabbed', 'Tabbed'],
] as const;

function getPressed(editor: MarkdownEditorHost): string {
  if (isTabbedMode(editor)) return 'tabbed';
  return editor.currentMode === 'source' ? 'edit' : editor.currentMode;
}

function renderButton(
  editor: MarkdownEditorHost,
  name: string,
  label: string,
  state: { pressed?: boolean; expanded?: boolean },
  run: () => void,
) {
  return html`<button
    type="button"
    class="mode"
    data-view=${name}
    aria-pressed=${state.pressed ?? nothing}
    aria-expanded=${state.expanded ?? nothing}
    ?disabled=${editor.disabled}
    @click=${run}
  >
    ${label}
  </button>`;
}

/** The preview pane and outline toggles. */
function renderPaneButtons(editor: MarkdownEditorHost) {
  const preview = hasViewButton(editor, 'preview-pane')
    ? renderButton(
        editor,
        'preview-pane',
        getMessage(editor, 'previewToggle', 'Preview pane'),
        { pressed: editor.currentMode !== 'source' },
        () => editor.togglePreview(),
      )
    : nothing;
  const outline = hasViewButton(editor, 'outline')
    ? renderButton(
        editor,
        'outline',
        getMessage(editor, 'outlineToggle', 'Outline'),
        { expanded: editor.showOutline },
        () => editor.toggleOutline(),
      )
    : nothing;
  return [preview, outline];
}

function renderScreenButton(editor: MarkdownEditorHost) {
  if (!hasViewButton(editor, 'fullscreen')) return nothing;
  const isFull = editor.fullscreen;
  const label = isFull
    ? getMessage(editor, 'exitFullscreen', 'Exit fullscreen')
    : getMessage(editor, 'enterFullscreen', 'Enter fullscreen');
  return renderButton(editor, 'fullscreen', label, { pressed: isFull }, () =>
    editor.toggleFullscreen(),
  );
}

/** The row of view buttons, or nothing. */
export function renderViewBar(editor: MarkdownEditorHost) {
  if (!editor.viewButtons) return nothing;
  const pressed = getPressed(editor);
  return html`<div
    class="modes viewbar"
    part="view-buttons"
    role="group"
    aria-label=${getMessage(editor, 'viewBar', 'View')}
  >
    ${MODES.filter(([mode]) => hasViewButton(editor, mode)).map(
      ([mode, key, english]) =>
        renderButton(
          editor,
          mode,
          getMessage(editor, key, english),
          { pressed: pressed === mode },
          () => editor.setMode(mode),
        ),
    )}
    ${renderPaneButtons(editor)} ${renderScreenButton(editor)}
  </div>`;
}
