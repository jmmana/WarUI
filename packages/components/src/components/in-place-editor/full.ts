/** WarInPlaceEditor with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarInPlaceEditor } from './war-in-place-editor.js';
import * as mask from './features/mask.js';
import * as units from './features/units.js';

provideFeatures(WarInPlaceEditor, { mask, units });

export * from './war-in-place-editor.js';
