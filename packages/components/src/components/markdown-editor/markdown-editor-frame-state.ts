/** What the frame feature remembers about one editor, and small helpers for its parts. */
import type { MarkdownEditorHost } from './markdown-editor-host.js';

export interface FrameState {
  /** Height the user dragged to, in pixels. */
  userHeight?: number;
  isFull: boolean;
  /** An inner bar was open when Escape was pressed. */
  hasLayer: boolean;
  /** Where the last pointer drag of the grip started. */
  drag?: { y: number; height: number };
  /** Puts the page back as it was before fullscreen. */
  applyRestore?: () => void;
}

const states = new WeakMap<object, FrameState>();

/** The remembered state of one editor. */
export function getFrameState(editor: MarkdownEditorHost): FrameState {
  let state = states.get(editor);
  if (!state) states.set(editor, (state = { isFull: false, hasLayer: false }));
  return state;
}

/** One element of the editor's shadow root. */
export const getFramePart = <T extends HTMLElement = HTMLElement>(
  editor: MarkdownEditorHost,
  selector: string,
): T | null => editor.renderRoot.querySelector<T>(selector);

/** Whether the page asked for a view button. */
export const hasViewButton = (
  editor: MarkdownEditorHost,
  name: string,
): boolean => (editor.viewButtons ?? '').split(/\s+/).includes(name);

/** The line of the caret, from 0, and the pixel height of a line. */
export function getCaretLine(source: HTMLTextAreaElement): [number, number] {
  const line =
    source.value.slice(0, source.selectionStart).split('\n').length - 1;
  return [line, parseFloat(getComputedStyle(source).lineHeight) || 21];
}
