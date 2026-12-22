/** WarBreadcrumb with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarBreadcrumb } from './war-breadcrumb.js';
import * as menu from './features/menu.js';
import * as tooltip from './features/tooltip.js';

provideFeatures(WarBreadcrumb, { menu, tooltip });
