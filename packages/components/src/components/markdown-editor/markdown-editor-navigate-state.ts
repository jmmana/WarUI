/** What the outline and the go to line bar hold between renders. */
import type { MarkdownEditorHost } from './markdown-editor-host.js';

export interface MarkdownEditorNavigateState {
  isGotoOpen: boolean;
  gotoValue: string;
  /** The field holds no line of the document. */
  isGotoInvalid: boolean;
  /** The source line, from 1, that the reader is at: the caret's or the top one. */
  line: number;
  /** Until when scrolling is the editor's own, after a jump, and says nothing about the reader. */
  quietUntil: number;
  /** The outline entry the keyboard is on. */
  focused: string | undefined;
  returnFocus: HTMLElement | undefined;
  announcement: string;
}

const STATES = new WeakMap<object, MarkdownEditorNavigateState>();

/** Gets the navigation state of an editor, creating it on first use. */
export function getNavigateState(
  editor: MarkdownEditorHost,
): MarkdownEditorNavigateState {
  let state = STATES.get(editor);
  if (!state) {
    state = {
      isGotoOpen: false,
      gotoValue: '',
      isGotoInvalid: false,
      line: 1,
      focused: undefined,
      returnFocus: undefined,
      announcement: '',
      quietUntil: 0,
    };
    STATES.set(editor, state);
  }
  return state;
}
