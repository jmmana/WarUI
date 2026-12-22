/** Search state, matching and replacing over the matcher of the code view. */
import { getBridge } from './code-editor-shared.js';
import {
  searchLines,
  type SearchMatch,
  type SearchOptions,
} from '@warlockcode/warui-core/code-view';
import type { CodeEditorHost } from './code-editor-bridge.js';
import { getOffset } from './code-editor-position.js';

/** What the find bar shows and searches. */
export interface SearchState {
  mode: '' | 'find' | 'replace' | 'goto';
  query: string;
  replacement: string;
  options: SearchOptions;
  matches: SearchMatch[];
  /** The current match, -1 when there is none. */
  index: number;
  isBadPattern: boolean;
  /** The text the matches were found in. */
  text: string | undefined;
}

/** The state of a closed find bar. */
export function createSearchState(): SearchState {
  return {
    mode: '',
    query: '',
    replacement: '',
    options: {},
    matches: [],
    index: -1,
    isBadPattern: false,
    text: undefined,
  };
}

/** Draws the matches, the current one outlined. */
export function syncSearchMarks(
  host: CodeEditorHost,
  state: SearchState,
): void {
  const isShown = state.mode === 'find' || state.mode === 'replace';
  getBridge(host).marks.set(
    'search',
    (isShown ? state.matches : []).map((match, i) => ({
      line: match.line - 1,
      start: match.start,
      end: match.end,
      cls: i === state.index ? 'm cur' : 'm',
    })),
  );
  getBridge(host).paint();
}

/** Searches the text again and picks the first match at or after `from`. */
export function updateMatches(
  host: CodeEditorHost,
  state: SearchState,
  from = getBridge(host).state().start,
): void {
  const { text } = getBridge(host).state();
  const outcome = searchLines(text.split('\n'), state.query, state.options);
  state.text = text;
  state.matches = outcome.matches;
  state.isBadPattern = outcome.error === 'invalid';
  const next = state.matches.findIndex(
    (m) => getOffset(text, m.line - 1, m.start) >= from,
  );
  state.index = state.matches.length ? Math.max(0, next) : -1;
}

/** Selects the current match and scrolls to it. */
export function focusMatch(host: CodeEditorHost, state: SearchState): void {
  const match = state.matches[state.index];
  const input = getBridge(host).input();
  if (!match || !input) return;
  const at = getOffset(input.value, match.line - 1, match.start);
  input.setSelectionRange(at, at + match.end - match.start);
  getBridge(host).reveal?.(match.line - 1, match.start);
}

/** The replacement of one match, with `$1` groups when searching by expression. */
function computeReplacement(
  state: SearchState,
  line: string,
  match: SearchMatch,
): string {
  if (!state.options.regex) return state.replacement;
  const flags = state.options.caseSensitive ? 'y' : 'iy';
  const sticky = new RegExp(state.query, flags);
  sticky.lastIndex = match.start;
  const result = line.replace(sticky, state.replacement);
  return result.slice(match.start, result.length - (line.length - match.end));
}

/** Replaces the current match, or all of them, as one undo step. */
export function applyReplacements(
  host: CodeEditorHost,
  state: SearchState,
  isAll: boolean,
): number {
  const current = state.matches[state.index];
  const list = isAll ? state.matches : current ? [current] : [];
  if (!list.length || host.readOnly) return 0;
  const lines = getBridge(host).state().text.split('\n');
  let caret = 0;
  for (const match of [...list].reverse()) {
    const line = lines[match.line - 1]!;
    const text = computeReplacement(state, line, match);
    lines[match.line - 1] =
      line.slice(0, match.start) + text + line.slice(match.end);
    caret = match.start + text.length;
  }
  const text = lines.join('\n');
  const at = getOffset(text, list[0]!.line - 1, caret);
  getBridge(host).applyEdit({ text, start: at, end: at });
  return list.length;
}
