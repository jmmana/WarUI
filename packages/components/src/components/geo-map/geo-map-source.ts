/* Turns the `regions` property into shapes: GeoJSON at once, the rest on demand. */
import { readShapes } from '@warlockcode/warui-core/geo/geometry';
import type { WarTopology } from '@warlockcode/warui-core/geo/topology';
import type { GeoMapHost } from './geo-map-host.js';
import type { WarGeoMapSource } from './geo-map-types.js';

/** Shows new shapes and drops what belonged to the old ones. */
function applyShapes(host: GeoMapHost, input: WarGeoMapSource): void {
  host.shapes = readShapes(input, host.featureKey);
  host.sourceState = '';
  host.view = { k: 1, x: 0, y: 0 };
  host.tip = null;
  host.focusKey = '';
}

/** Reports a source that could not be read. */
function handleSourceError(host: GeoMapHost, error: unknown): void {
  host.shapes = [];
  host.sourceState = 'error';
  host.emit('data-error', { message: String(error) });
}

/** Waits for a provider or the TopoJSON converter. */
async function loadSource(host: GeoMapHost): Promise<void> {
  const source = host.regions;
  const abort = (host.abort = new AbortController());
  host.sourceState = 'loading';
  try {
    let input =
      typeof source === 'function'
        ? await source({ path: [...host.path], signal: abort.signal })
        : source!;
    if (input.type === 'Topology') {
      const { convertTopology } =
        await import('@warlockcode/warui-core/geo/topology');
      input = convertTopology(input as WarTopology, host.objectName);
    }
    if (abort.signal.aborted) return;
    applyShapes(host, input);
    host.emit('load', { count: host.shapes.length, path: [...host.path] });
  } catch (error) {
    if (!abort.signal.aborted) handleSourceError(host, error);
  }
}

/** Reads the current `regions`. A provider is never called on the server. */
export function loadRegions(host: GeoMapHost): void {
  host.abort?.abort();
  const source = host.regions;
  if (!source) {
    host.shapes = [];
    host.sourceState = '';
    return;
  }
  if (typeof source === 'function' || source.type === 'Topology') {
    // The server has no document: it draws the loading state.
    if (typeof document !== 'undefined') void loadSource(host);
    else host.sourceState = 'loading';
    return;
  }
  try {
    applyShapes(host, source);
  } catch (error) {
    handleSourceError(host, error);
  }
}
