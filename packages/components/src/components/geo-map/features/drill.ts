/* Going down into a region and back up. */
import { getRegionDetail, getRegionName } from '../geo-map-data.js';
import type { ModelRegion } from '../geo-map-model.js';
import type { GeoMapHost } from '../geo-map-host.js';

/** Moves to another drill level unless the application cancels it. */
export function applyDrill(
  host: GeoMapHost,
  path: string[],
  region?: ModelRegion,
): boolean {
  const detail = {
    path,
    key: region?.id,
    region: region && getRegionDetail(host, region),
    direction: path.length > host.path.length ? 'down' : 'up',
  };
  if (!host.emit('drill', detail, { cancelable: true })) return false;
  host.announcement = region ? getRegionName(host, region) : '';
  host.path = path;
  host.tip = null;
  return true;
}
