/** WarSankeyDiagram with every feature loaded synchronously. */
import { provideFeatures } from '../../base/features.js';
import { WarSankeyDiagram } from './war-sankey-diagram.js';
import * as options from './features/options.js';

provideFeatures(WarSankeyDiagram, { options });

export * from './war-sankey-diagram.js';
