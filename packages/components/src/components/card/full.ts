/** WarCard with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarCard } from './war-card.js';
import * as unstyled from './features/unstyled.js';
import * as actions from './features/actions.js';

provideFeatures(WarCard, { unstyled, actions });
