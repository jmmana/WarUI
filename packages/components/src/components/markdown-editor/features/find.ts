/** Find and replace: the bar, the marked matches and the methods behind them. */
import { renderFindBar } from '../markdown-editor-find-bar.js';
import type { MarkdownEditorHost } from '../markdown-editor-host.js';
import {
  closeFindHighlights,
  syncFindHighlights,
} from '../markdown-editor-find-highlight.js';
import { getTextMatches } from '../markdown-editor-find-matches.js';
import {
  getFindSession,
  applyMatchStep,
  openFindBar,
  syncFindMatches,
} from '../markdown-editor-find-session.js';
import type { WarMarkdownEditorFindOptions } from '../markdown-editor-types.js';

export { findStyles as styles } from '../markdown-editor-find-styles.js';
export { closeFindBar as closeFind } from '../markdown-editor-find-session.js';
export {
  applyAllReplacements,
  applyCurrentReplacement,
} from '../markdown-editor-find-replace.js';

/** Opens the find bar. */
export function openFind(
  editor: MarkdownEditorHost,
  query?: string,
): Promise<void> {
  return openFindBar(editor, query);
}

/** Opens the find bar with the replace row. */
export function openReplace(editor: MarkdownEditorHost): Promise<void> {
  return openFindBar(editor, undefined, true);
}

/** Selects the next match, opening the bar first when it is closed. */
export async function setNextMatch(editor: MarkdownEditorHost): Promise<void> {
  if (getFindSession(editor).isOpen) applyMatchStep(editor, 1);
  else await openFindBar(editor);
}

/** Selects the previous match, opening the bar first when it is closed. */
export async function setPreviousMatch(
  editor: MarkdownEditorHost,
): Promise<void> {
  if (getFindSession(editor).isOpen) applyMatchStep(editor, -1);
  else await openFindBar(editor);
}

/** Every match in the text, without opening the bar. An invalid pattern has none. */
export function getMatches(
  editor: MarkdownEditorHost,
  query: string,
  options?: WarMarkdownEditorFindOptions,
) {
  return getTextMatches(editor.text, String(query ?? ''), options).matches;
}

const watched = new WeakSet<object>();

/** Brings the matches and their marks up to date with what is on screen. */
function syncFind(editor: MarkdownEditorHost): void {
  if (!editor.isConnected) return;
  // A text the app set is searched after the draw, so the count needs one more.
  if (syncFindMatches(editor)) editor.requestUpdate();
  syncFindHighlights(editor);
}

/** The find bar; the matches follow once the editor has finished drawing. */
export function render(editor: MarkdownEditorHost) {
  if (!watched.has(editor)) {
    watched.add(editor);
    // The preview is drawn later than the text changes.
    editor.addEventListener('war-previewrender', () => syncFind(editor));
    // Ranges left in the document's highlights would hold the removed view.
    editor.addController({
      hostDisconnected: () => closeFindHighlights(editor),
    });
  }
  void editor.updateComplete.then(() => syncFind(editor));
  return renderFindBar(editor);
}
