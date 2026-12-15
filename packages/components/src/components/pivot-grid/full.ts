import { provideFeatures } from '../../base/features.js';
import { WarPivotGrid } from './war-pivot-grid.js';
import * as ruleEditor from './features/rule-editor.js';

provideFeatures(WarPivotGrid, { ruleEditor });

export * from './war-pivot-grid.js';
