/**
 * WarMegaMenu with every feature loaded synchronously.
 */
import { provideFeatures } from '../../base/features.js';
import { WarMegaMenu } from './war-mega-menu.js';
import * as bottom from './features/bottom.js';
import * as mobile from './features/mobile.js';
import * as panel from './features/panel.js';

provideFeatures(WarMegaMenu, { bottom, mobile, panel });

export * from './war-mega-menu.js';
