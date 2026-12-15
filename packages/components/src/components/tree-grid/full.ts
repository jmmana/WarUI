import { provideFeatures } from '../../base/features.js';
import { WarTreeGrid } from './war-tree-grid.js';
import * as toolbar from './features/toolbar.js';

provideFeatures(WarTreeGrid, { toolbar });

export * from './war-tree-grid.js';
