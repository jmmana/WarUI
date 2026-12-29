/** The state of one editor's find bar: the query, its matches and the current one. */
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type {
  WarMarkdownEditorFindMatch,
  WarMarkdownEditorFindOptions,
} from './markdown-editor-types.js';
import { getTextMatches } from './markdown-editor-find-matches.js';
import { getSelection, setSelection } from './markdown-editor-value.js';

/** What the find bar holds between renders. */
export interface MarkdownEditorFindSession {
  isOpen: boolean;
  isReplaceShown: boolean;
  query: string;
  replacement: string;
  options: WarMarkdownEditorFindOptions;
  matches: WarMarkdownEditorFindMatch[];
  /** Index of the current match, or -1. */
  current: number;
  error: string | undefined;
  /** Where the search starts from: the caret, then the current match. */
  anchor: number;
  /** The text, query and options the matches were computed for. */
  searched: string;
  text: string;
  announcement: string;
  returnFocus: HTMLElement | undefined;
  emitted: string;
  /** Set when the current match moved and has to be brought into view. */
  isRevealPending: boolean;
}

const SESSIONS = new WeakMap<object, MarkdownEditorFindSession>();

/** Gets the find state of an editor, creating it on first use. */
export function getFindSession(
  editor: MarkdownEditorHost,
): MarkdownEditorFindSession {
  let session = SESSIONS.get(editor);
  if (!session) {
    session = {
      isOpen: false,
      isReplaceShown: false,
      query: '',
      replacement: '',
      options: {},
      matches: [],
      current: -1,
      error: undefined,
      anchor: 0,
      searched: '',
      text: '',
      announcement: '',
      returnFocus: undefined,
      emitted: '',
      isRevealPending: false,
    };
    SESSIONS.set(editor, session);
  }
  return session;
}

/** Emits `war-find-change` when the query, the options, the count or the current match changed. */
export function emitFindChange(editor: MarkdownEditorHost): void {
  const session = getFindSession(editor);
  const detail = {
    open: session.isOpen,
    query: session.query,
    options: { ...session.options },
    total: session.matches.length,
    current: session.current + 1,
    error: session.error,
    match: session.matches[session.current],
  };
  const key = JSON.stringify([
    detail.open,
    detail.query,
    detail.options,
    detail.total,
    detail.current,
    detail.match?.start,
  ]);
  if (key === session.emitted) return;
  session.emitted = key;
  editor.emit('find-change', detail);
}

/**
 * Searches again when the text, the query or the options changed, keeping the current
 * match near the anchor; returns whether it searched.
 */
export function syncFindMatches(editor: MarkdownEditorHost): boolean {
  const session = getFindSession(editor);
  const key = JSON.stringify([session.isOpen, session.query, session.options]);
  if (key === session.searched && session.text === editor.text) return false;
  const isNewSearch = key !== session.searched;
  session.searched = key;
  session.text = editor.text;
  const found = getTextMatches(
    editor.text,
    session.isOpen ? session.query : '',
    session.options,
  );
  session.matches = found.matches;
  session.error = found.error;
  const after = found.matches.findIndex(
    (match) => match.start >= session.anchor,
  );
  session.current = found.matches.length ? Math.max(0, after) : -1;
  session.announcement = '';
  if (isNewSearch) session.isRevealPending = true;
  emitFindChange(editor);
  return true;
}

/** Moves to the match `step` places away, wrapping around, and selects it in the source. */
export function applyMatchStep(editor: MarkdownEditorHost, step: number): void {
  const session = getFindSession(editor);
  syncFindMatches(editor);
  const total = session.matches.length;
  if (!total) return;
  session.current = (session.current + step + total) % total;
  const match = session.matches[session.current]!;
  session.anchor = match.start;
  session.announcement = '';
  session.isRevealPending = true;
  setSelection(editor, match.start, match.end);
  emitFindChange(editor);
  editor.requestUpdate();
}

/** Opens the bar, taking a selection of one line as the query, and focuses its input. */
export async function openFindBar(
  editor: MarkdownEditorHost,
  query?: string,
  isReplace = false,
): Promise<void> {
  const session = getFindSession(editor);
  const selection = getSelection(editor);
  const selected = editor.text.slice(selection.start, selection.end);
  if (!session.isOpen) {
    session.returnFocus =
      ((editor.renderRoot as ShadowRoot).activeElement as HTMLElement | null) ??
      undefined;
    session.anchor = selection.start;
  }
  session.isOpen = true;
  session.isReplaceShown ||= isReplace;
  if (query !== undefined) session.query = query;
  else if (selected && !selected.includes('\n')) session.query = selected;
  syncFindMatches(editor);
  editor.requestUpdate();
  await editor.updateComplete;
  const input =
    editor.renderRoot.querySelector<HTMLInputElement>('.find input');
  input?.focus();
  input?.select();
}

/** Closes the bar and gives the focus back to where it was. */
export async function closeFindBar(editor: MarkdownEditorHost): Promise<void> {
  const session = getFindSession(editor);
  if (!session.isOpen) return;
  session.isOpen = false;
  session.announcement = '';
  syncFindMatches(editor);
  editor.requestUpdate();
  await editor.updateComplete;
  const target = session.returnFocus;
  if (target?.isConnected) target.focus();
  else editor.focus();
}
