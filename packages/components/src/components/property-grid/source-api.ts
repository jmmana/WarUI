/** The methods of `war-property-grid` for data that changes outside. */
import { PropertyGridSortApi } from './sort-api.js';
import type {
  WarPropertySourceConflict,
  WarPropertyUpdateOptions,
} from './source-types.js';
import type { WarPropertyPath } from './property-grid-types.js';

export abstract class PropertyGridSourceApi extends PropertyGridSortApi {
  /** Takes new data from the source without losing the edits. */
  abstract updateSource(
    data: object,
    options?: WarPropertyUpdateOptions,
  ): Promise<boolean>;

  /** The conflicts nobody has resolved yet. */
  abstract getConflicts(): readonly WarPropertySourceConflict[];

  /** Keeps the value here (`local`) or takes the new one (`remote`). */
  abstract resolveConflict(
    path: string | WarPropertyPath,
    side: 'local' | 'remote',
  ): Promise<boolean>;
}
