/* Choosing one or several regions. */
import { getRegionDetail } from '../geo-map-data.js';
import type { GeoMapHost } from '../geo-map-host.js';

/** Changes the selection and reports it. */
export function setSelected(host: GeoMapHost, keys: string[]): void {
  host.selected = keys;
  host.emit('selection-change', {
    selected: keys,
    items: host.model.regions
      .filter((r) => keys.includes(r.id))
      .map((r) => getRegionDetail(host, r)),
  });
}

/** Adds or removes a region according to the selection mode. */
export function toggleSelected(host: GeoMapHost, key: string): void {
  if (host.selectionMode === 'none') return;
  const chosen = host.selected.includes(key);
  setSelected(
    host,
    chosen
      ? host.selected.filter((k) => k !== key)
      : host.selectionMode === 'multiple'
        ? [...host.selected, key]
        : [key],
  );
}
