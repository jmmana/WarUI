import { IMPORT_ALIASES, treeAliasPick } from '../../tree-aliases.js';
import type { TreeColumnDef } from '../../tree-columns.js';
import type { WarTreeGrid } from '../../war-tree-grid.js';
import type { TreeImportOptions } from './importing-types.js';

/** Merges the grid import options with the options of one call. */
export function resolveImportOptions(
  grid: WarTreeGrid,
  override?: TreeImportOptions,
): TreeImportOptions {
  return {
    ...{
      ...(grid as unknown as { importOptions?: TreeImportOptions })
        .importOptions,
      ...(treeAliasPick(grid, IMPORT_ALIASES) as TreeImportOptions),
    },
    ...override,
  };
}

/** Emits a grid event and returns false when a listener cancelled it. */
export function emitImportEvent(
  grid: WarTreeGrid,
  name: string,
  detail: unknown,
  cancelable = false,
): boolean {
  return (
    grid as unknown as {
      emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
    }
  ).emit(name, detail, { cancelable });
}

/** Resolves the leaf columns of the grid by field. */
export function resolveImportColumns(
  grid: WarTreeGrid,
): Map<string, TreeColumnDef> {
  const m = new Map<string, TreeColumnDef>();
  for (const l of grid.colsUi.cols.leaves(true)) m.set(l.field, l.def);
  return m;
}
