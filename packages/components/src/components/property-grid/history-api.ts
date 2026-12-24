/** The history methods of `war-property-grid`. */
import { featureModule } from '../../base/features.js';
import type * as Grid from './features/grid.js';
import { PropertyGridApi } from './property-grid-api.js';
import type { WarPropertyGrid } from './war-property-grid.js';

export abstract class PropertyGridHistoryApi extends PropertyGridApi {
  /** The steps held, to undo and to redo. */
  getHistoryLength(): number {
    const grid = featureModule<typeof Grid>(this, 'grid');
    return grid?.getHistoryLength(this as unknown as WarPropertyGrid) ?? 0;
  }
}
