/** WarButtonGroup with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarButtonGroup } from './war-button-group.js';
import * as floating from './features/floating.js';
import * as separator from './features/separator.js';
import * as sticky from './features/sticky.js';

provideFeatures(WarButtonGroup, { floating, separator, sticky });

export * from './war-button-group.js';
