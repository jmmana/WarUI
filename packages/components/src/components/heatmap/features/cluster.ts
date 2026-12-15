import { cluster } from '../heatmap-data.js';

/** Orders the rows by agglomerative clustering; returns the leaf order and merges. */
export const run = cluster;
