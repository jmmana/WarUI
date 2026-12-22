/**
 * The editor itself (loaded with the first image): opening, the picture with
 * zoom and pan, history and the toolbar.
 */
import { nothing, type TemplateResult } from 'lit';
import { getFeatureController } from '../../../base/features.js';
import { EditorController } from '../editor-controller.js';
import { renderEditor } from '../editor-render.js';
import type { WarImageEditor } from '../war-image-editor.js';

export { editorStyles as styles } from '../editor-styles.js';

/** Creates the behaviour of one editor. */
export function createController(host: WarImageEditor): EditorController {
  return new EditorController(host);
}

/** Renders the editor of a host. */
export function render(host: WarImageEditor): TemplateResult | typeof nothing {
  const editor = getFeatureController<EditorController>(host, 'editor');
  return editor ? renderEditor(editor) : nothing;
}
