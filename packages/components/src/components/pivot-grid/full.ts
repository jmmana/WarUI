import { provideFeatures } from '../../base/features.js';
import { WarPivotGrid } from './war-pivot-grid.js';
import * as chartPicker from './features/chart-picker.js';
import * as drillThrough from './features/drill-through.js';
import * as legend from './features/legend.js';
import * as valueDialog from './features/value-dialog.js';
import * as ruleEditor from './features/rule-editor.js';

provideFeatures(WarPivotGrid, {
  chartPicker,
  drillThrough,
  legend,
  ruleEditor,
  valueDialog,
});

export * from './war-pivot-grid.js';
