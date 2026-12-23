/** WarNumericTextBox with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarNumericTextBox } from './war-numeric-text-box.js';
import * as assist from './features/assist.js';
import * as range from './features/range.js';
import * as pseudo from './features/pseudo-locale.js';

provideFeatures(WarNumericTextBox, { assist, pseudo, range });
