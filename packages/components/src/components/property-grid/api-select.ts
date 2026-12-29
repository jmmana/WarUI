/** `selectionChange`, `getSelection` and `setSelection` (F24). */
import type { Core } from './api-core.js';
import type { WarPropertySelectionDescriptor } from './api-event-types.js';
import { getState } from './grid-state.js';
import { isFiltering } from './modified-filter.js';

export function createSelection(core: Core) {
  const { grid, emitter } = core;
  let last: string | null = grid.selectedProperty ?? null;

  const getId = (path: string | null) => {
    const keys = path === null ? undefined : core.getKeys(path);
    return keys && JSON.stringify(keys);
  };

  function getDescriptor(
    path: string | null,
  ): WarPropertySelectionDescriptor | null {
    const id = getId(path);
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
  function check(source: string, isQuiet = false): void {
    const path = grid.selectedProperty ?? null;
    if (path === last) return;
    const previousPath = last;
    last = path;
    if (isQuiet) return;
    emitter.emit('selectionChange', {
      path: path ?? '',
      previousPath,
      descriptor: getDescriptor(path),
      source,
    });
  }

  function markSelected(): void {
    const id = getId(grid.selectedProperty ?? null);
    for (const row of grid.renderRoot.querySelectorAll<HTMLElement>(
      '[data-row]',
    ))
      row.setAttribute('aria-selected', String(row.dataset.row === id));
  }

  /** A row that the search or the filter took away is not selected. */
  function dropHidden(): void {
    const id = getId(grid.selectedProperty ?? null);
    const filtered = grid.search.trim() || isFiltering(grid);
    if (core.options.keepFilteredSelection || !id || !filtered) return;
    if (getState(grid).drawn?.some((row) => row.id === id)) return;
    grid.selectedProperty = undefined;
  }

  const { descriptionTarget } = core.options;
  if (descriptionTarget)
    grid.setAttribute('aria-describedby', descriptionTarget);
  grid.addEventListener('war-selection-change', () => check('user'));
  core.add({
    drawn: () => {
      dropHidden();
      check('api');
      markSelected();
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
      check('api', silent);
      await core.draw();
    },
  };
}
