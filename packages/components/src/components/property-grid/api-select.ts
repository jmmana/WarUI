/** `selectionChange`, `getSelection` and `setSelection` (F24). */
import type { Core } from './api-core.js';
import type { WarPropertySelectionDescriptor } from './api-event-types.js';
import { getState } from './grid-state.js';
import { isFiltering } from './modified-filter.js';

interface Selection {
  readonly core: Core;
  /** The path told last. */
  last: string | null;
}

const getId = (core: Core, path: string | null | undefined) => {
  const keys = path ? core.getKeys(path) : undefined;
  return keys && JSON.stringify(keys);
};

function getDescriptor(
  core: Core,
  path: string | null,
): WarPropertySelectionDescriptor | null {
  const id = getId(core, path);
  const row = id ? core.rows().find((one) => one.id === id) : undefined;
  if (row?.kind !== 'property') return null;
  return {
    name: row.path.at(-1)!,
    displayName: row.label,
    description: row.descriptor.description ?? '',
    type: row.type,
    readOnly: row.readOnly,
  };
}

/** Tells a change once; the same row again says nothing. */
function emitSelection(
  selection: Selection,
  source: string,
  isQuiet = false,
): void {
  const { core } = selection;
  const path = core.grid.selectedProperty ?? null;
  if (path === selection.last) return;
  const previousPath = selection.last;
  selection.last = path;
  if (isQuiet) return;
  core.emitter.emit('selectionChange', {
    path: path ?? '',
    previousPath,
    descriptor: getDescriptor(core, path),
    source,
  });
}

function setSelected(core: Core): void {
  const id = getId(core, core.grid.selectedProperty);
  const rows = core.grid.renderRoot.querySelectorAll<HTMLElement>('[data-row]');
  for (const row of rows)
    row.setAttribute('aria-selected', String(row.dataset.row === id));
}

/** A row that the search or the filter took away is not selected. */
function updateHidden(core: Core): void {
  const { grid, options } = core;
  const id = getId(core, grid.selectedProperty);
  const filtered = grid.search.trim() || isFiltering(grid);
  if (options.keepFilteredSelection || !id || !filtered) return;
  if (getState(grid).drawn?.some((row) => row.id === id)) return;
  grid.selectedProperty = undefined;
}

/** The selection methods and their event. */
export function createSelection(core: Core) {
  const { grid } = core;
  const selection: Selection = { core, last: grid.selectedProperty ?? null };
  const { descriptionTarget } = core.options;
  if (descriptionTarget)
    grid.setAttribute('aria-describedby', descriptionTarget);
  grid.addEventListener('war-selection-change', () =>
    emitSelection(selection, 'user'),
  );
  core.add({
    drawn: () => {
      updateHidden(core);
      emitSelection(selection, 'api');
      setSelected(core);
    },
  });
  return {
    getSelection: (): string | null => grid.selectedProperty ?? null,
    /** `silent` selects with no event. */
    async setSelection(
      path: string | null,
      { silent = false } = {},
    ): Promise<void> {
      grid.selectedProperty = path ?? undefined;
      emitSelection(selection, 'api', silent);
      await core.draw();
    },
  };
}
