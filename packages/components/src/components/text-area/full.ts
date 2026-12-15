/** WarTextArea with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarTextArea } from './war-text-area.js';
import * as emoji from './features/emoji.js';

provideFeatures(WarTextArea, { emoji });

export * from './war-text-area.js';
