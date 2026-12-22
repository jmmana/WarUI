/** The editor on screen: toolbar, stage and the panel of the open tool. */
import { html, nothing, type TemplateResult } from 'lit';
import { nextRovingIndex } from '../../controllers/roving-tabindex.js';
import type { EditorController } from './editor-controller.js';
import {
  handleKeyDown,
  handlePointerDown,
  handleWheel,
} from './editor-input.js';

const TOOL_TEXTS = {
  crop: 'imageEditorCrop',
  adjust: 'imageEditorAdjust',
  annotate: 'imageEditorAnnotate',
  export: 'imageEditorExport',
} as const;

/** Arrow keys move between the buttons of the toolbar, which is one tab stop. */
function handleToolbarKey(event: KeyboardEvent): void {
  const toolbar = event.currentTarget as HTMLElement;
  const buttons = [...toolbar.querySelectorAll('button')];
  const index = buttons.indexOf(event.target as HTMLButtonElement);
  const next = nextRovingIndex(index, event.key, {
    count: buttons.length,
    columns: buttons.length,
    wrap: true,
    rtl: getComputedStyle(toolbar).direction === 'rtl',
    isEnabled: (i) => !buttons[i]!.disabled,
  });
  if (next === index) return;
  event.preventDefault();
  buttons.forEach((button, i) => (button.tabIndex = i === next ? 0 : -1));
  buttons[next]!.focus();
}

function renderToolButton(
  label: string,
  run: () => void,
  options: { pressed?: boolean; disabled?: boolean; first?: boolean } = {},
): TemplateResult {
  return html`<button
    part="tool"
    type="button"
    tabindex=${options.first ? 0 : -1}
    aria-pressed=${options.pressed ?? nothing}
    ?disabled=${options.disabled}
    @click=${run}
  >
    ${label}
  </button>`;
}

function renderToolbar(editor: EditorController): TemplateResult {
  const { host, history, stage } = editor;
  const text = (key: string) => editor.text(key);
  const off = !editor.image;
  return html`<div
    class="toolbar"
    part="toolbar"
    role="toolbar"
    aria-label=${text('imageEditorToolbar')}
    @keydown=${handleToolbarKey}
  >
    ${host.tools.map((tool, i) =>
      renderToolButton(text(TOOL_TEXTS[tool]), () => editor.chooseTool(tool), {
        pressed: host.tool === tool,
        first: i === 0,
      }),
    )}
    <span class="gap"></span>
    ${renderToolButton(text('imageEditorUndo'), () => editor.undo(), {
      disabled: off || !history.canUndo,
    })}
    ${renderToolButton(text('imageEditorRedo'), () => editor.redo(), {
      disabled: off || !history.canRedo,
    })}
    ${renderToolButton(text('imageEditorReset'), () => editor.reset(), {
      disabled: off || !history.canUndo,
    })}
    ${renderToolButton(text('imageEditorZoomOut'), () => stage.zoomBy(0.8), {
      disabled: off,
    })}
    ${renderToolButton(
      text('imageEditorFit'),
      () => (stage.reset(), host.requestUpdate()),
      {
        disabled: off,
      },
    )}
    ${renderToolButton(text('imageEditorZoomIn'), () => stage.zoomBy(1.25), {
      disabled: off,
    })}
    <slot name="toolbar-end"></slot>
  </div>`;
}

function renderStageContent(editor: EditorController): TemplateResult {
  if (editor.image)
    return html`<div class="sheet">
      <canvas part="canvas" aria-hidden="true"></canvas>
      ${editor.toolModule?.overlay?.(editor) ?? nothing}
    </div>`;
  if (editor.error)
    return html`<div class="message" part="error" role="alert">
      ${editor.errorText(editor.error)}<br /><slot name="empty"></slot>
    </div>`;
  return html`<div class="message" part="status" role="status">
    ${
      editor.loading
        ? editor.text('imageEditorLoading')
        : html`<slot name="empty">${editor.text('imageEditorEmpty')}</slot>`
    }
  </div>`;
}

function renderPanel(
  editor: EditorController,
): TemplateResult | typeof nothing {
  const { host } = editor;
  if (!host.tool || !editor.image) return nothing;
  if (editor.failedTool === host.tool)
    return html`<div class="panel" part="panel" role="alert">
      ${editor.text('imageEditorToolFailed')}
      <button type="button" @click=${() => editor.retryTool()}>
        ${editor.text('imageEditorRetry')}
      </button>
    </div>`;
  const module = editor.toolModule;
  return html`<div
    class="panel"
    part="panel"
    role="group"
    aria-label=${editor.text(TOOL_TEXTS[host.tool])}
  >
    ${module ? module.panel(editor) : editor.text('imageEditorLoading')}
  </div>`;
}

/** Renders the whole editor. */
export function renderEditor(editor: EditorController): TemplateResult {
  const label = editor.host.label || editor.text('imageEditorLabel');
  return html`<div
    class="editor"
    role="group"
    aria-label=${label}
    @keydown=${(event: KeyboardEvent) => handleKeyDown(editor, event)}
  >
    ${renderToolbar(editor)}
    <div
      class="stage"
      part="stage"
      dir="ltr"
      tabindex=${editor.image ? 0 : nothing}
      role=${editor.image ? 'group' : nothing}
      aria-label=${editor.image ? editor.text('imageEditorStage') : nothing}
      @pointerdown=${(event: PointerEvent) => handlePointerDown(editor, event)}
      @wheel=${(event: WheelEvent) => handleWheel(editor, event)}
    >
      ${renderStageContent(editor)}
    </div>
    ${renderPanel(editor)}
  </div>`;
}
