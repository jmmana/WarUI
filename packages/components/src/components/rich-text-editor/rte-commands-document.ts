/**
 * Edits over an "all" selection. It starts outside every text block, so the
 * usual commands find no place to act: the whole document is replaced instead.
 */
import { nodesToTokens, type RichTextCommand } from './rte-commands-marks.js';
import { selRange, textSel, type RichTextState, type RichTextTransaction } from './rte-state.js';

/** Puts one default block, holding `text`, in place of the whole document. */
export function createDocumentReplacement(
  state: RichTextState,
  text: string,
): RichTextTransaction {
  const content = text ? [{ type: 'text', text }] : [];
  const block = nodesToTokens([{ type: state.schema.defaultBlock, content }]);
  return state.tr
    .replace(0, selRange(state.selection, state.doc).to, block)
    .setSelection(textSel(1 + text.length));
}

/**
 * Wraps a command: over "all" the document is replaced by an empty block, or by
 * the typed text when the command takes text.
 */
export function handleDocumentSelection(
  command: RichTextCommand,
  takesText = false,
): RichTextCommand {
  return (state, ...args) => {
    if (state.selection.type !== 'all') return command(state, ...args);
    const text = takesText ? String(args[0] ?? '') : '';
    return takesText && !text ? null : createDocumentReplacement(state, text);
  };
}
