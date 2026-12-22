/** What the buttons and keys of the find bar do. */
import type { CodeEditorHost } from './code-editor-bridge.js';
import {
  replaceMatches,
  revealMatch,
  syncSearchMarks,
  updateMatches,
  type SearchState,
} from './code-editor-search-model.js';
import type { SearchActions } from './code-editor-search-render.js';
import { getOffset } from './code-editor-position.js';

/** Redraws the bar and the matches after a change of the search. */
function refresh(host: CodeEditorHost, state: SearchState): void {
  syncSearchMarks(host, state);
  host.requestUpdate();
}

/** Closes the bar and gives the focus back to the text. */
function close(host: CodeEditorHost, state: SearchState): void {
  state.mode = '';
  refresh(host, state);
  host.bridge.input()?.focus();
}

/** Puts the caret on a 1-based line and closes the bar. */
function goTo(host: CodeEditorHost, state: SearchState, line: number): void {
  const input = host.bridge.input();
  if (!input || !Number.isFinite(line) || line < 1) return;
  const total = input.value.split('\n').length;
  const target = Math.min(total, Math.floor(line)) - 1;
  const at = getOffset(input.value, target);
  close(host, state);
  input.setSelectionRange(at, at);
  host.bridge.reveal?.(target, 0);
}

/** Moves to the next (1) or previous (-1) match, around the ends. */
function step(host: CodeEditorHost, state: SearchState, by: number): void {
  const total = state.matches.length;
  if (!total) return;
  state.index = (state.index + by + total) % total;
  revealMatch(host, state);
  refresh(host, state);
}

/** Replaces and searches again from the replaced place. */
function replace(
  host: CodeEditorHost,
  state: SearchState,
  isAll: boolean,
): void {
  const count = replaceMatches(host, state, isAll);
  if (!count) return;
  updateMatches(host, state);
  if (!isAll) revealMatch(host, state);
  refresh(host, state);
  host.bridge.announce(host.bridge.text('codeEditorReplaced', { count }));
}

/** Enter moves between matches and Escape closes. */
function handleKey(
  host: CodeEditorHost,
  state: SearchState,
  event: KeyboardEvent,
): void {
  if (event.key === 'Escape') close(host, state);
  else if (event.key === 'Enter' && state.mode !== 'goto') {
    const field = event.composedPath()[0] as HTMLElement;
    if (field.tagName !== 'INPUT') return;
    if (field.classList.contains('replacement')) replace(host, state, false);
    else step(host, state, event.shiftKey ? -1 : 1);
  } else return;
  event.preventDefault();
  event.stopPropagation();
}

export function createSearchActions(
  host: CodeEditorHost,
  state: SearchState,
): SearchActions {
  const search = (): void => {
    updateMatches(host, state);
    revealMatch(host, state);
    refresh(host, state);
  };
  return {
    setQuery: (query) => {
      state.query = query;
      search();
    },
    setReplacement: (text) => {
      state.replacement = text;
    },
    toggleOption: (name) => {
      state.options = { ...state.options, [name]: !state.options[name] };
      search();
    },
    step: (by) => step(host, state, by),
    replace: (isAll) => replace(host, state, isAll),
    goTo: (line) => goTo(host, state, line),
    close: () => close(host, state),
    handleKey: (event) => handleKey(host, state, event),
  };
}
