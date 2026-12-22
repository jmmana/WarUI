/** WarSankeyDiagram with every feature loaded synchronously. */
import { setAllChartParts } from '../chart-kit/chart-parts-all.js';
import { provideFeatures } from '../../base/features.js';
import { WarSankeyDiagram } from './war-sankey-diagram.js';
import * as options from './features/options.js';

provideFeatures(WarSankeyDiagram, { options });

setAllChartParts();

export * from './war-sankey-diagram.js';
