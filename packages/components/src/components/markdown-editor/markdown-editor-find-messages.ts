/** The texts of find and replace, downloaded with them. */
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { getMessage } from './markdown-editor-messages.js';

const ENGLISH = {
  findLabel: 'Find and replace',
  findInput: 'Find',
  findReplaceInput: 'Replace with',
  findPrevious: 'Previous match',
  findNext: 'Next match',
  findClose: 'Close find',
  findToggleReplace: 'Show replace',
  findReplace: 'Replace',
  findReplaceAll: 'Replace all',
  findMatchCase: 'Match case',
  findWholeWord: 'Whole word',
  findIgnoreDiacritics: 'Ignore accents',
  findUseRegex: 'Regular expression',
  findCount: '{current} of {total}',
  findStatus: 'Match {current} of {total}',
  findNone: 'No matches',
  findInvalid: 'Invalid regular expression',
  findReplaced: 'Replaced {count} occurrences',
  findReplacedOne: 'Replaced 1 occurrence',
};

export type MarkdownEditorFindText = keyof typeof ENGLISH;

/** A find text in the editor's language, with its `{name}` places filled. */
export function getFindMessage(
  editor: MarkdownEditorHost,
  key: MarkdownEditorFindText,
  values: Record<string, number> = {},
): string {
  return getMessage(editor, key, ENGLISH[key]).replace(
    /\{(\w+)\}/g,
    (whole, name: string) => (name in values ? String(values[name]) : whole),
  );
}
