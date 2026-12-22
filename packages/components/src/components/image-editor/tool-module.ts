/** What the code of a tool can add to the editor. */
import type { TemplateResult } from 'lit';
import type { EditorController } from './editor-controller.js';

export interface ToolModule {
  /** Controls under the picture. */
  panel(editor: EditorController): TemplateResult;
  /** Marks and handles over the picture, placed in percentages of it. */
  overlay?(editor: EditorController): TemplateResult;
  /** A press on the picture; `true` when the tool takes it. */
  pointerDown?(editor: EditorController, event: PointerEvent): boolean;
  /** A key on the picture or its marks; `true` when the tool takes it. */
  keyDown?(editor: EditorController, event: KeyboardEvent): boolean;
}
