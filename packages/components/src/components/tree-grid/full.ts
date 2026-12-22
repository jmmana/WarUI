import { provideFeatures } from '../../base/features.js';
import { WarTreeGrid } from './war-tree-grid.js';
import * as columnFilter from './features/column-filter.js';
import * as drag from './features/drag.js';
import * as editing from './features/editing.js';
import * as exporting from './features/exporting.js';
import * as importing from './features/importing.js';
import * as menu from './features/menu.js';
import * as print from './features/print.js';
import * as renderers from './features/renderers.js';
import * as server from './features/server.js';
import * as status from './features/status.js';
import * as toolbar from './features/toolbar.js';

provideFeatures(WarTreeGrid, {
  columnFilter,
  drag,
  editing,
  exporting,
  importing,
  menu,
  print,
  renderers,
  server,
  status,
  toolbar,
});

export * from './war-tree-grid.js';
