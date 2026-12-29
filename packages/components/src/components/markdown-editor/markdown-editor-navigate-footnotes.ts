/** Jumping between a footnote reference and its definition, and finding the broken ones. */
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { applyCaret } from './markdown-editor-locate.js';
import { getNavigateMessage } from './markdown-editor-navigate-messages.js';
import { getNavigateState } from './markdown-editor-navigate-state.js';
import { getSelection } from './markdown-editor-value.js';

/** One `[^label]` in the source. */
export interface MarkdownEditorFootnoteMark {
  label: string;
  offset: number;
  end: number;
  line: number;
  isDefinition: boolean;
}

/** A reference with no definition, or a definition nothing refers to. */
export interface MarkdownEditorFootnoteProblem extends MarkdownEditorFootnoteMark {
  kind: 'missing' | 'unused';
}

/** Every footnote mark of a document, leaving out code blocks and code spans. */
export function getFootnoteMarks(text: string): MarkdownEditorFootnoteMark[] {
  const marks: MarkdownEditorFootnoteMark[] = [];
  let fence = '';
  let offset = 0;
  text.split('\n').forEach((line, index) => {
    const edge = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    // A fence is closed by one at least as long, with nothing after it.
    const isEdge = fence
      ? edge?.startsWith(fence) && line.trim() === edge
      : edge;
    if (isEdge) fence = fence ? '' : edge!;
    else if (!fence) {
      const visible = line.replace(/(`+)(?:(?!\1)[\s\S])+\1/g, (code) =>
        ' '.repeat(code.length),
      );
      for (const found of visible.matchAll(/\[\^([^\]\s]+)\](:?)/g))
        marks.push({
          label: found[1]!.toLowerCase(),
          offset: offset + found.index,
          end: offset + found.index + found[1]!.length + 3,
          line: index + 1,
          isDefinition:
            found[2] === ':' && !visible.slice(0, found.index).trim(),
        });
    }
    offset += line.length + 1;
  });
  return marks;
}

/** The references without a definition and the definitions nothing uses. */
export function getFootnoteProblems(
  text: string,
): MarkdownEditorFootnoteProblem[] {
  const marks = getFootnoteMarks(text);
  const getKey = (label: string, isDefinition: boolean) =>
    `${isDefinition} ${label}`;
  const present = new Set(
    marks.map((mark) => getKey(mark.label, mark.isDefinition)),
  );
  return marks
    .filter((mark) => !present.has(getKey(mark.label, !mark.isDefinition)))
    .map((mark) => ({
      ...mark,
      kind: mark.isDefinition ? ('unused' as const) : ('missing' as const),
    }));
}

/** Whether the caret is inside a footnote reference or on a definition's line. */
export function isCaretOnFootnote(editor: MarkdownEditorHost): boolean {
  const { start } = getSelection(editor);
  const line = editor.text.slice(0, start).split('\n').length;
  return getFootnoteMarks(editor.text).some(
    (mark) =>
      (mark.isDefinition && mark.line === line) ||
      (start >= mark.offset && start <= mark.end),
  );
}

/** The mark under the caret, else the first one on the caret's line. */
function getCaretMark(
  editor: MarkdownEditorHost,
  marks: MarkdownEditorFootnoteMark[],
) {
  const { start } = getSelection(editor);
  const line = editor.text.slice(0, start).split('\n').length;
  return (
    marks.find((mark) => start >= mark.offset && start <= mark.end) ??
    marks.find((mark) => mark.line === line)
  );
}

/** Moves the caret to the definition, or to the next reference, of a label or of the one at the caret. */
export function applyFootnoteJump(
  editor: MarkdownEditorHost,
  target: 'definition' | 'reference' | 'other',
  label?: string,
): boolean {
  const marks = getFootnoteMarks(editor.text);
  const here = getCaretMark(editor, marks);
  const wanted = label?.toLowerCase() ?? here?.label;
  if (!wanted) return false;
  const isDefinition =
    target === 'other' ? !here?.isDefinition : target === 'definition';
  const same = marks.filter(
    (mark) => mark.label === wanted && mark.isDefinition === isDefinition,
  );
  const { start } = getSelection(editor);
  // Several references: the one after the caret, then around to the first.
  const found = same.find((mark) => mark.offset > start) ?? same[0];
  if (!found) {
    const key = isDefinition ? 'footnoteMissing' : 'footnoteUnused';
    getNavigateState(editor).announcement = getNavigateMessage(editor, key, {
      label: wanted,
    });
    editor.requestUpdate();
    return false;
  }
  applyCaret(editor, found.offset);
  return true;
}
