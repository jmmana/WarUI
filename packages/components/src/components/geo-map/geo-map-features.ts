/* The parts that are on unless a property turns them off. */
import { loadFeature } from '../../base/features.js';
import type { GeoMapHost } from './geo-map-host.js';

/** The parts this map uses, although no property had to be set for them. */
export function getWantedFeatures(host: GeoMapHost): string[] {
  return [
    'keyboard',
    ...(host.noZoom ? [] : ['zoom']),
    ...(host.noTooltip ? [] : ['tooltip']),
    ...(host.legend === 'none' ? [] : ['legend']),
  ];
}

/** Asks for them; a server render has them from `full.ts`. */
export function loadWantedFeatures(host: GeoMapHost): void {
  if (typeof document === 'undefined') return;
  for (const name of getWantedFeatures(host)) void loadFeature(host, name);
}
