/** The sorting methods of `war-property-grid`, and those that add rows. */
import { featureModule } from '../../base/features.js';
import type * as Grid from './features/grid.js';
import { PropertyGridHistoryApi } from './history-api.js';
import type { WarPropertyDescriptor } from './property-descriptor-types.js';
import type {
  WarPropertySortModeName,
} from './sort-types.js';
import type {
  WarPropertyGridState,
  WarPropertySetStateOptions,
} from './view-state-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

export abstract class PropertyGridSortApi extends PropertyGridHistoryApi {
  /** The layout and order in one name; `declaration` until drawn. */
  abstract getSortMode(): WarPropertySortModeName;

  /** Changes layout and order; false when `war-sort-mode-changing` is cancelled. */
  abstract setSortMode(mode: WarPropertySortModeName): Promise<boolean>;

  /** Adds a property to the edited objects; rejects a name that exists. */
  abstract addProperty(
    key: string,
    value: unknown,
    descriptor?: WarPropertyDescriptor,
  ): Promise<boolean>;

  /** Takes a property away from the edited objects. */
  abstract removeProperty(key: string): Promise<boolean>;

  /** The view: order, open rows, name width, search and scroll. */
  getState(): WarPropertyGridState {
    const grid = featureModule<typeof Grid>(this, 'grid');
    return grid?.getViewState(this.createContext()) ?? { version: 1 };
  }

  /** Takes what `getState` returned; false when it is not such a thing. */
  abstract setState(
    state: WarPropertyGridState,
    options?: WarPropertySetStateOptions,
  ): Promise<boolean>;

  /** Sorts again, for a comparator that reads something that changed. */
  refreshSort(): void {
    featureModule<typeof Grid>(this, 'grid')?.applySortRefresh(
      this as unknown as WarPropertyGrid,
    );
    this.requestUpdate();
  }
}
