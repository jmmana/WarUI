/** The view of the grid as plain data: what `getState` gives back. */
import type { WarPropertySortState } from './sort-types.js';

export interface WarPropertyGridState extends WarPropertySortState {
  /** Names of the open headings. */
  readonly expandedCategories?: readonly string[];
  /** Paths of the open objects and lists. */
  readonly expandedPaths?: readonly string[];
  /** The name column, in percent of the width. */
  readonly splitterWidth?: number;
  readonly searchText?: string;
  /** Where the rows are scrolled to, in pixels. */
  readonly scroll?: { readonly top: number };
}

export interface WarPropertySetStateOptions {
  /** `false` puts what is left out back to its default. */
  readonly merge?: boolean;
}
