import { provideFeatures } from '../../base/features.js';
import { WarPivotGrid } from './war-pivot-grid.js';
import * as chartPicker from './features/chart-picker.js';
import * as ruleEditor from './features/rule-editor.js';

provideFeatures(WarPivotGrid, { chartPicker, ruleEditor });

export * from './war-pivot-grid.js';
