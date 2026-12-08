import { InjectionToken, type Provider } from '@angular/core';
import type { WarGridColumn as WarGridElementColumn } from '@warlockcode/warui-core';

/** A column of the grid; `headerName` is accepted as an alias of `header`. */
export type WarGridColumn = WarGridElementColumn & {
  readonly headerName?: string;
};

/** Global defaults supplied through `provideWarGrid`. */
export interface WarGridOptions {
  readonly rowHeight?: number;
  readonly theme?: string;
  readonly selectionMode?: 'none' | 'single' | 'multiple';
  readonly config?: Readonly<Record<string, unknown>>;
}

/** Detail of the `war-cell-click` event. */
export interface WarGridCellClickDetail {
  readonly rowIndex: number;
  readonly columnId: string;
  readonly value: string;
}

/** Detail of the `war-selection-change` event. */
export interface WarGridSelectionChangeDetail {
  readonly rowIndices: readonly number[];
}

export const WAR_GRID_OPTIONS = new InjectionToken<WarGridOptions>(
  'WAR_GRID_OPTIONS',
);

/**
 * Provides global defaults. Use it in application providers, a route or the
 * `providers` of a component to give a subtree its own defaults.
 */
export function provideWarGrid(options: WarGridOptions = {}): Provider {
  return { provide: WAR_GRID_OPTIONS, useValue: Object.freeze({ ...options }) };
}

/**
 * Merges provider defaults under component inputs. A defined input wins and an
 * undefined input falls back to the default. `config` merges shallowly.
 */
export function mergeWarGridOptions(
  defaults: WarGridOptions | null | undefined,
  inputs: WarGridOptions,
): WarGridOptions {
  const base = defaults ?? {};
  const config =
    base.config || inputs.config
      ? { ...base.config, ...inputs.config }
      : undefined;
  const rowHeight = inputs.rowHeight ?? base.rowHeight;
  const theme = inputs.theme ?? base.theme;
  const selectionMode = inputs.selectionMode ?? base.selectionMode;
  return {
    ...(rowHeight !== undefined && { rowHeight }),
    ...(theme !== undefined && { theme }),
    ...(selectionMode !== undefined && { selectionMode }),
    ...(config && { config }),
  };
}
