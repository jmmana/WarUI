/** WarCascadingSelect with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarCascadingSelect } from './war-cascading-select.js';
import * as variant from './features/variant.js';

provideFeatures(WarCascadingSelect, { variant });
