/** Toolbar: the command buttons. Loaded when `toolbar` is set. */
import { MdToolbarController } from '../markdown-editor-toolbar-controller.js';
import type { WarMarkdownEditor } from '../war-markdown-editor.js';

export { markdownToolbarStyles as styles } from '../markdown-editor-toolbar-styles.js';

const controllers = new WeakMap<object, MdToolbarController>();

/** Makes the controller that draws and drives one toolbar. */
export function createController(editor: WarMarkdownEditor): MdToolbarController {
  const controller = new MdToolbarController(editor);
  controllers.set(editor, controller);
  return controller;
}

/** The toolbar of an editor; undefined before its controller exists. */
export function render(editor: WarMarkdownEditor): unknown {
  return controllers.get(editor)?.render();
}

/** Moves the focus to the toolbar. */
export function focusToolbar(editor: WarMarkdownEditor): void {
  controllers.get(editor)?.focusToolbar();
}
