/** Search box and the buttons above the rows. */
import { html, nothing, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import {
  applySortMode,
  emitSortModeChanging,
  getSortModeName,
  setSortSource,
} from '../sort-mode.js';
import { applyGridReset, getResetPlan } from '../grid-reset.js';
import { applyModifiedFilter, isFiltering } from '../modified-filter.js';
import { handleToolbarKey, updateTabStop } from '../toolbar-roving.js';
import {
  setAllExpanded,
  applyStep,
  hasStep,
  type GridContext,
} from './grid.js';

export { toolbarStyles as styles } from '../toolbar-styles.js';

function setSearch(context: GridContext, event: Event): void {
  // While an input method composes, the text is not there yet.
  if ((event as InputEvent).isComposing) return;
  const search = (event.target as HTMLInputElement).value;
  if (context.host.search === search) return;
  context.host.search = search;
  context.emit('filter-change', { search });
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

/** Undo or redo; with no step it is marked, not taken out of the bar. */
function renderStep(
  context: GridContext,
  direction: 'undo' | 'redo',
): TemplateResult {
  const { host } = context;
  const off = host.readOnly || context.isDisabled || !hasStep(host, direction);
  const name = context.text(
    direction === 'undo' ? 'propertyGridUndo' : 'propertyGridRedo',
  );
  return html`<button
    type="button"
    aria-label=${name}
    title=${name}
    aria-disabled=${off}
    @click=${() =>
      host.readOnly || context.isDisabled || applyStep(context, direction)}
  >
    <span dir="ltr" aria-hidden="true"
      >${direction === 'undo' ? '↶' : '↷'}</span
    >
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

/** What each button of `sorting.toolbarModes` says and shows. */
const MODE_BUTTONS = {
  declaration: ['propertyGridByDeclaration', '≡'],
  ordered: ['propertyGridByOrder', '1↓'],
  alphabetical: ['propertyGridAlphabetical', 'A↓'],
  custom: ['propertyGridByRule', '✱'],
  categorized: ['propertyGridCategorized', '▤'],
  categorizedAlphabetical: ['propertyGridCategorizedAlphabetical', '▤A'],
  categorizedCustom: ['propertyGridCategorizedCustom', '▤✱'],
} as const;

/** One button per mode; the pressed one is what `getSortMode` answers. */
function renderModes(
  context: GridContext,
  modes: readonly (keyof typeof MODE_BUTTONS)[],
): TemplateResult[] {
  const current = getSortModeName(context.host);
  return modes.map((name) =>
    renderButton(
      context,
      MODE_BUTTONS[name][0],
      MODE_BUTTONS[name][1],
      () => void applySortMode(context, name, 'toolbar'),
      modes.length === 1 && name === current,
      name === current,
    ),
  );
}

/** The one button that turns the alphabetical view on and off. */
function renderView(context: GridContext): TemplateResult {
  const { host } = context;
  const sorted = host.view === 'alphabetical';
  return renderButton(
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
  );
}

/** Only asked with `confirmReset`: it reads every row. */
const isNothingToReset = (context: GridContext): boolean =>
  context.host.confirmReset !== undefined &&
  !getResetPlan(context, undefined).rows.length;

/** Turns "show changed only" on and off. */
function renderFilter(context: GridContext): TemplateResult {
  const on = isFiltering(context.host);
  return renderButton(
    context,
    'propertyGridShowModified',
    '≠',
    () => applyModifiedFilter(context, on ? 'off' : 'any'),
    false,
    on,
  );
}

/** The view and expansion buttons, then the history ones. */
function renderButtons(context: GridContext): TemplateResult {
  const { host } = context;
  const locked = host.readOnly || context.isDisabled;
  const modes = host.sorting?.toolbarModes;
  return html`${modes ? renderModes(context, modes) : renderView(context)}
  ${host.sorting ? renderDirection(context) : nothing}
  ${renderButton(context, 'propertyGridExpandAll', '⊞', () =>
    setAllExpanded(context, true),
  )}
  ${renderButton(context, 'propertyGridCollapseAll', '⊟', () =>
    setAllExpanded(context, false),
  )}
  ${renderStep(context, 'undo')} ${renderStep(context, 'redo')}
  ${renderButton(
    context,
    'propertyGridResetAll',
    '↺',
    () => void applyGridReset(context),
    locked || isNothingToReset(context),
  )}
  ${host.modifiedFilter === undefined ? nothing : renderFilter(context)}`;
}

/** The buttons, as one tab stop. */
function renderBar(context: GridContext): TemplateResult {
  const { host, text } = context;
  void host.updateComplete.then(() => {
    const bar = host.shadowRoot?.querySelector('.buttons');
    if (bar) updateTabStop(bar);
  });
  return html`<div
    class="buttons"
    role="toolbar"
    aria-label=${text('propertyGridToolbar')}
    @keydown=${(e: KeyboardEvent) => handleToolbarKey(e, context.isRtl())}
    @focusin=${(e: FocusEvent) =>
      updateTabStop(e.currentTarget as Element, e.target as HTMLButtonElement)}
  >
    ${
      context.host.toolbar
        ? renderButtons(context)
        : [renderStep(context, 'undo'), renderStep(context, 'redo')]
    }
  </div>`;
}

/** The search box, the buttons and the result count. */
export function renderToolbar(
  context: GridContext,
  found: number,
): TemplateResult {
  const { host, text } = context;
  // `history.showToolbar` alone: only undo and redo.
  if (!host.toolbar)
    return html`<div part="toolbar">${renderBar(context)}</div>`;
  return html`<div part="toolbar">
    <input
      part="search"
      type="search"
      aria-label=${text('propertyGridSearch')}
      placeholder=${text('propertyGridSearch')}
      .value=${live(host.search)}
      @input=${(e: Event) => setSearch(context, e)}
      @compositionend=${(e: Event) => setSearch(context, e)}
      @keydown=${(e: KeyboardEvent) => handleSearchKey(context, e)}
    />
    ${renderBar(context)}
    <span class="hidden" role="status"
      >${
        host.search.trim() ? text('propertyGridFound', { count: found }) : ''
      }</span
    >
  </div>`;
}
