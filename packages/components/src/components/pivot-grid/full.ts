import { provideFeatures } from '../../base/features.js';
import { WarPivotGrid } from './war-pivot-grid.js';
import * as breadcrumb from './features/breadcrumb.js';
import * as chartPicker from './features/chart-picker.js';
import * as drillThrough from './features/drill-through.js';
import * as exporting from './features/exporting.js';
import * as levelMenu from './features/level-menu.js';
import * as legend from './features/legend.js';
import * as selectionSummary from './features/selection-summary.js';
import * as tooltip from './features/tooltip.js';
import * as valueDialog from './features/value-dialog.js';
import * as print from './features/print.js';
import * as ruleEditor from './features/rule-editor.js';
import { setLayoutSurface } from './pivot-layout-surface-loader.js';
import * as layoutSurface from './pivot-layout-surface.js';

setLayoutSurface(layoutSurface);

provideFeatures(WarPivotGrid, {
  breadcrumb,
  chartPicker,
  drillThrough,
  exporting,
  levelMenu,
  legend,
  print,
  ruleEditor,
  selectionSummary,
  tooltip,
  valueDialog,
});

export * from './war-pivot-grid.js';
