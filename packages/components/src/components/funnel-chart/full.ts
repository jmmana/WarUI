/** WarFunnelChart with its optional parts loaded synchronously. */
import { setAllChartParts } from '../chart-kit/chart-parts-all.js';
import { funnelExtras } from './funnel-extras.js';
import * as extras from './funnel-chart-extras.js';

funnelExtras.module = extras;

setAllChartParts();

export * from './war-funnel-chart.js';
