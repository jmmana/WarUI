/** WarListBox with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarListBox } from './war-list-box.js';
import * as size from './features/size.js';
import * as tools from './features/tools.js';

provideFeatures(WarListBox, { size, tools });
