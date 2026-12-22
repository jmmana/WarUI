/** WarFunnelChart with its optional parts loaded synchronously. */
import { funnelExtras } from './funnel-extras.js';
import * as extras from './features/extras.js';

funnelExtras.module = extras;

export * from './war-funnel-chart.js';
