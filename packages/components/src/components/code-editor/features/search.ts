/** Find, replace and go to line. */
import { getBridge } from '../code-editor-shared.js';
import { css, type TemplateResult } from 'lit';
import type { WarFeatureController } from '../../../base/features.js';
import type { CodeEditorHost } from '../code-editor-bridge.js';
import { codeEditorControlStyles } from '../code-editor-panel-styles.js';
import { createSearchActions } from '../code-editor-search-actions.js';
import {
  createSearchState,
  syncSearchMarks,
  updateMatches,
  type SearchState,
} from '../code-editor-search-model.js';
import {
  codeEditorSearchStyles,
  renderSearchPanel,
  type SearchActions,
} from '../code-editor-search-render.js';

export const styles = css`
  ${codeEditorControlStyles}
  ${codeEditorSearchStyles}
`;

const SEARCHES = new WeakMap<
  CodeEditorHost,
  { state: SearchState; actions: SearchActions }
>();

/** The bar over the text. */
export function render(host: CodeEditorHost): TemplateResult | '' {
  const search = SEARCHES.get(host);
  return search
    ? renderSearchPanel(getBridge(host), search.state, search.actions)
    : '';
}

/** Shows the bar and puts the focus in its first field. */
function openPanel(host: CodeEditorHost): void {
  host.requestUpdate();
  void host.updateComplete.then(() => {
    const field = host.renderRoot.querySelector<HTMLInputElement>('.find input');
    field?.focus();
    field?.select();
  });
}

/** Opens find, or find and replace; the selected word becomes the query. */
export function openFind(host: CodeEditorHost, isReplace: boolean): void {
  const search = SEARCHES.get(host);
  if (!search) return;
  const { state } = search;
  const selected = getBridge(host).state();
  const word = selected.text.slice(selected.start, selected.end);
  if (word && !word.includes('\n')) state.query = word;
  state.mode = isReplace && !host.readOnly ? 'replace' : 'find';
  updateMatches(host, state);
  syncSearchMarks(host, state);
  openPanel(host);
}

/** Opens the line number field. */
export function openGoToLine(host: CodeEditorHost): void {
  const search = SEARCHES.get(host);
  if (!search) return;
  search.state.mode = 'goto';
  syncSearchMarks(host, search.state);
  openPanel(host);
}

/** Keeps the matches right while the text changes and closes on Escape. */
export function createController(host: CodeEditorHost): WarFeatureController {
  const state = createSearchState();
  const actions = createSearchActions(host, state);
  SEARCHES.set(host, { state, actions });
  getBridge(host).keys.set('search', (event) => {
    if (event.key !== 'Escape' || !state.mode) return false;
    actions.close();
    return true;
  });
  return {
    hostUpdated: () => {
      if (state.mode !== 'find' && state.mode !== 'replace') return;
      if (getBridge(host).state().text === state.text) return;
      updateMatches(host, state);
      syncSearchMarks(host, state);
      host.requestUpdate();
    },
  };
}
