/** The sorting methods of `war-property-grid`. */
import { featureModule } from '../../base/features.js';
import type * as Grid from './features/grid.js';
import { PropertyGridApi } from './property-grid-api.js';
import type { WarPropertySortModeName } from './sort-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

export abstract class PropertyGridSortApi extends PropertyGridApi {
  /** The layout and order in one name; `declaration` until drawn. */
  getSortMode(): WarPropertySortModeName {
    const grid = featureModule<typeof Grid>(this, 'grid');
    return (
      grid?.getSortModeName(this as unknown as WarPropertyGrid) ?? 'declaration'
    );
  }

  /** Changes layout and order; false when `war-sort-mode-changing` is cancelled. */
  async setSortMode(mode: WarPropertySortModeName): Promise<boolean> {
    const grid =
      featureModule<typeof Grid>(this, 'grid') ?? (await this.loadGrid());
    return grid ? grid.applySortMode(this.createContext(), mode) : false;
  }

  /** Sorts again, for a comparator that reads something that changed. */
  refreshSort(): void {
    this.requestUpdate();
  }
}
