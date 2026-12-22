/** WarNumericTextBox with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarNumericTextBox } from './war-numeric-text-box.js';
import * as assist from './features/assist.js';
import * as range from './features/range.js';

provideFeatures(WarNumericTextBox, { assist, range });
