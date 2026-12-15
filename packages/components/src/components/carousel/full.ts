/** WarCarousel with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarCarousel } from './war-carousel.js';
import * as lightbox from './features/lightbox.js';
import * as zoom from './features/zoom.js';

provideFeatures(WarCarousel, { lightbox, zoom });

export * from './war-carousel.js';
