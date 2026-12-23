/** WarCascadingSelect with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarCascadingSelect } from './war-cascading-select.js';
import * as variant from './features/variant.js';
import * as popup from './features/popup.js';
import * as loadData from './features/load-data.js';

provideFeatures(WarCascadingSelect, { variant, popup, loadData });
