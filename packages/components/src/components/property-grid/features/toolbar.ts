/** Search box and the buttons above the rows. */
import { html, nothing, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { getState } from '../grid-state.js';
import {
  emitSortModeChanging,
  getSortModeName,
  setSortSource,
} from '../sort-mode.js';
import {
  applyReset,
  setAllExpanded,
  applyStep,
  type GridContext,
} from './grid.js';

export { toolbarStyles as styles } from '../toolbar-styles.js';

function setSearch(context: GridContext, event: Event): void {
  context.host.search = (event.target as HTMLInputElement).value;
}

/** Escape empties the box before it closes anything around the grid. */
function handleSearchKey(context: GridContext, event: KeyboardEvent): void {
  if (event.key !== 'Escape' || !context.host.search) return;
  event.preventDefault();
  event.stopPropagation();
  context.host.search = '';
}

function renderButton(
  context: GridContext,
  message: string,
  icon: string,
  run: () => void,
  off = false,
  pressed?: boolean,
): TemplateResult {
  const name = context.text(message);
  return html`<button
    type="button"
    aria-label=${name}
    title=${name}
    aria-pressed=${pressed === undefined ? 'false' : String(pressed)}
    data-toggle=${pressed !== undefined}
    ?disabled=${off}
    @click=${run}
  >
    <span dir="ltr" aria-hidden="true">${icon}</span>
  </button>`;
}

/** Turns the order round; declaration order has no direction. */
function renderDirection(context: GridContext): TemplateResult {
  const { host } = context;
  const down = host.sorting?.direction === 'desc';
  return renderButton(
    context,
    'propertyGridSortDescending',
    '↕',
    () => {
      setSortSource(host, 'toolbar');
      host.sorting = { ...host.sorting, direction: down ? 'asc' : 'desc' };
    },
    host.sortMode === 'declaration' && host.view !== 'alphabetical',
    down,
  );
}

/** The view and expansion buttons, then the history ones. */
function renderButtons(context: GridContext): TemplateResult {
  const { host } = context;
  const state = getState(host);
  const sorted = host.view === 'alphabetical';
  const locked = host.readOnly || context.isDisabled;
  return html`${renderButton(
    context,
    'propertyGridAlphabetical',
    'A↓',
    () => {
      const view = sorted ? 'categorized' : 'alphabetical';
      const next = getSortModeName(host, view);
      if (emitSortModeChanging(host, next, 'toolbar')) host.view = view;
    },
    false,
    sorted,
  )}
  ${host.sorting ? renderDirection(context) : nothing}
  ${renderButton(context, 'propertyGridExpandAll', '⊞', () =>
    setAllExpanded(context, true),
  )}
  ${renderButton(context, 'propertyGridCollapseAll', '⊟', () =>
    setAllExpanded(context, false),
  )}
  ${renderButton(
    context,
    'propertyGridUndo',
    '↶',
    () => applyStep(context, 'undo'),
    locked || !state.past.length,
  )}
  ${renderButton(
    context,
    'propertyGridRedo',
    '↷',
    () => applyStep(context, 'redo'),
    locked || !state.future.length,
  )}
  ${renderButton(
    context,
    'propertyGridResetAll',
    '↺',
    () => void applyReset(context),
    locked,
  )}`;
}

/** The search box, the buttons and the result count. */
export function renderToolbar(
  context: GridContext,
  found: number,
): TemplateResult {
  const { host, text } = context;
  return html`<div part="toolbar">
    <input
      part="search"
      type="search"
      aria-label=${text('propertyGridSearch')}
      placeholder=${text('propertyGridSearch')}
      .value=${live(host.search)}
      @input=${(e: Event) => setSearch(context, e)}
      @keydown=${(e: KeyboardEvent) => handleSearchKey(context, e)}
    />
    ${renderButtons(context)}
    <span class="hidden" role="status"
      >${
        host.search.trim() ? text('propertyGridFound', { count: found }) : ''
      }</span
    >
  </div>`;
}
