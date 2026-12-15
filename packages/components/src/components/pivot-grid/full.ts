import { provideFeatures } from '../../base/features.js';
import { WarPivotGrid } from './war-pivot-grid.js';
import * as chartPicker from './features/chart-picker.js';
import * as legend from './features/legend.js';
import * as ruleEditor from './features/rule-editor.js';

provideFeatures(WarPivotGrid, { chartPicker, legend, ruleEditor });

export * from './war-pivot-grid.js';
