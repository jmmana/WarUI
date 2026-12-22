/** WarInPlaceEditor with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarInPlaceEditor } from './war-in-place-editor.js';
import * as editor from './features/editor.js';
import * as mask from './features/mask.js';

provideFeatures(WarInPlaceEditor, { editor, mask });

export * from './war-in-place-editor.js';
