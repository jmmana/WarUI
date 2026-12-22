import type * as codeView from '@warlockcode/warui-core/code-view';

/** A marker the application puts on the text; lines and columns start at 1. */
export type WarCodeEditorDiagnostic = codeView.CodeDiagnostic;

/** One autocomplete suggestion. */
export interface WarCodeCompletion {
  /** Text shown in the list and matched against the typed word. */
  label: string;
  /** Text written into the editor; `label` when absent. */
  insertText?: string;
  /** Short kind shown beside the label, such as `table` or `column`. */
  kind?: string;
  /** Secondary text, such as the data type of a column. */
  detail?: string;
}

/** What a completion provider receives. */
export interface WarCodeCompletionContext {
  text: string;
  /** Caret offset in `text`. */
  offset: number;
  /** Caret line, starting at 1. */
  line: number;
  /** Caret column, starting at 1. */
  column: number;
  /** The part of a word left of the caret. */
  word: string;
  /** The text of the caret line left of the caret. */
  before: string;
  /** Aborted when a newer request replaces this one. */
  signal: AbortSignal;
}

/** A fixed list, or a function that answers from the server or from the text. */
export type WarCodeCompletions =
  | readonly WarCodeCompletion[]
  | ((
      context: WarCodeCompletionContext,
    ) =>
      | readonly WarCodeCompletion[]
      | Promise<readonly WarCodeCompletion[]>);

/** Detail of `war-run`. */
export interface WarCodeEditorRunDetail {
  value: string;
  /** The selected text; empty when nothing is selected. */
  selection: string;
}

/** Detail of `war-format`. */
export interface WarCodeEditorFormatDetail {
  ok: boolean;
  /** Why nothing changed, when `ok` is false. */
  reason?: string;
}
