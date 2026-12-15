/** WarSankeyDiagram with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarSankeyDiagram } from './war-sankey-diagram.js';
import * as drag from './features/drag.js';

provideFeatures(WarSankeyDiagram, { drag });

export * from './war-sankey-diagram.js';
