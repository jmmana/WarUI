/** Find in the current sheet. */
import { html } from 'lit';
import { cellKey } from '@warlockcode/warui-core/spreadsheet/address';
import { findCells } from '@warlockcode/warui-core/spreadsheet/find';
import type { SpreadsheetUi } from '../spreadsheet-ui.js';

interface Search {
  query: string;
  matchCase: boolean;
  at: number;
}

const searches = new WeakMap<SpreadsheetUi, Search>();

function getSearch(ui: SpreadsheetUi): Search {
  let state = searches.get(ui);
  if (!state)
    searches.set(ui, (state = { query: '', matchCase: false, at: -1 }));
  return state;
}

function getMatches(ui: SpreadsheetUi) {
  const { query, matchCase } = getSearch(ui);
  return findCells(ui.session.sheet, query, (r, c) => ui.session.text(r, c), {
    matchCase,
  });
}

/** Cells to mark while the find panel is open. */
export function getFoundKeys(ui: SpreadsheetUi): Set<number> {
  if (ui.tool !== 'find') return new Set();
  return new Set(getMatches(ui).map((p) => cellKey(p.row, p.column)));
}

/** Selects the next or previous match. */
export function focusMatch(ui: SpreadsheetUi, step: 1 | -1): boolean {
  const state = getSearch(ui);
  const found = getMatches(ui);
  if (!found.length) {
    ui.say(ui.text('noMatches'));
    return false;
  }
  state.at = (state.at + step + found.length) % found.length;
  if (state.at < 0) state.at = found.length - 1;
  const point = found[state.at]!;
  ui.session.select(point);
  ui.reveal(point);
  ui.say(`${state.at + 1} / ${found.length}`);
  return true;
}

/** Sets the text to find and moves to its first match. */
export function setQuery(ui: SpreadsheetUi, query: string): void {
  const state = getSearch(ui);
  state.query = query;
  state.at = -1;
  ui.refresh();
}

/** Renders the panel that finds text in the sheet. */
export function renderFindPanel(ui: SpreadsheetUi) {
  const state = getSearch(ui);
  return html`<form
    @submit=${(e: Event) => {
      e.preventDefault();
      focusMatch(ui, 1);
    }}
  >
    <input
      type="text"
      class="focus-me"
      aria-label=${ui.text('find')}
      .value=${state.query}
      @input=${(e: Event) => setQuery(ui, (e.target as HTMLInputElement).value)}
    />
    <label
      ><input
        type="checkbox"
        ?checked=${state.matchCase}
        @change=${(e: Event) => {
          state.matchCase = (e.target as HTMLInputElement).checked;
          setQuery(ui, state.query);
        }}
      />
      ${ui.text('matchCase')}</label
    >
    <button type="button" @click=${() => focusMatch(ui, -1)}>
      ${ui.text('previous')}
    </button>
    <button type="submit">${ui.text('next')}</button>
  </form>`;
}
