import { PivotLayoutPanelBase } from './pivot-layout-ui-base-panel.js';


export class PivotLayoutController extends PivotLayoutPanelBase {

  protected asController(): PivotLayoutController {
    return this;
  }

  dispose(): void {
    clearTimeout(this.searchTimer);
    clearTimeout(this.announceTimer);
    clearTimeout(this.saveTimer);
    clearTimeout(this.touchTimer);
  }
}

export type { WarPivotGridFieldListOptions, WarPivotGridGroupingBarOptions, WarPivotGridLayoutPreset, WarPivotGridLayoutHistoryOptions, WarPivotGridPersistenceAdapter, WarPivotGridLayoutPersistenceOptions, WarPivotGridA11yOptions, WarPivotGridMessages, WarPivotGridFieldFilter } from './pivot-layout-options.js';

export { PIVOT_MESSAGES } from './pivot-layout-messages.js';

export type { ControllerHost } from './pivot-layout-controller-host.js';
