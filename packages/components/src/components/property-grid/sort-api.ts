/** The sorting methods of `war-property-grid`, and those that add rows. */
import { featureModule } from '../../base/features.js';
import type * as Grid from './features/grid.js';
import { PropertyGridHistoryApi } from './history-api.js';
import type { WarPropertyDescriptor } from './property-descriptor-types.js';
import type {
  WarPropertySortModeName,
  WarPropertySortState,
} from './sort-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

export abstract class PropertyGridSortApi extends PropertyGridHistoryApi {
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

  /** Adds a property to the edited objects; rejects a name that exists. */
  async addProperty(
    key: string,
    value: unknown,
    descriptor?: WarPropertyDescriptor,
  ): Promise<boolean> {
    const grid =
      featureModule<typeof Grid>(this, 'grid') ?? (await this.loadGrid());
    const context = this.createContext();
    return grid ? grid.createProperty(context, key, value, descriptor) : false;
  }

  /** Takes a property away from the edited objects. */
  async removeProperty(key: string): Promise<boolean> {
    const grid =
      featureModule<typeof Grid>(this, 'grid') ?? (await this.loadGrid());
    return grid ? grid.applyPropertyRemoval(this.createContext(), key) : false;
  }

  /** The mode, direction, category order, pins and open headings. */
  getState(): WarPropertySortState {
    const grid = featureModule<typeof Grid>(this, 'grid');
    return grid?.getSortState(this.createContext()) ?? { version: 1 };
  }

  /** Takes what `getState` returned; false when it is not such a thing. */
  async setState(state: WarPropertySortState): Promise<boolean> {
    const grid =
      featureModule<typeof Grid>(this, 'grid') ?? (await this.loadGrid());
    return grid ? grid.applySortState(this.createContext(), state) : false;
  }

  /** Sorts again, for a comparator that reads something that changed. */
  refreshSort(): void {
    featureModule<typeof Grid>(this, 'grid')?.applySortRefresh(
      this as unknown as WarPropertyGrid,
    );
    this.requestUpdate();
  }
}
