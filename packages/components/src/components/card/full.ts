/** WarCard with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarCard } from './war-card.js';
import * as unstyled from './features/unstyled.js';

provideFeatures(WarCard, { unstyled });
