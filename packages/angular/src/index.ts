export const VERSION = '0.0.0';
export { WarButton } from './generated/WarButton.js';
export { WarGridComponent } from './war-grid.js';
export {
  mergeWarGridOptions,
  provideWarGrid,
  WAR_GRID_OPTIONS,
  type WarGridCellClickDetail,
  type WarGridColumn,
  type WarGridOptions,
  type WarGridSelectionChangeDetail,
} from './war-grid-options.js';
export {
  createSelectionBridge,
  createWarGridState,
  injectWarGrid,
  WarGridState,
} from './war-grid-state.js';
