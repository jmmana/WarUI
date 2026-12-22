/* Invented regions: a row of squares, not any real place. */
import type { WarGeoFeatureCollection } from '@warlockcode/warui-core/geo/geo-types';
import type { WarGeoMap } from '../war-geo-map.js';

export function square(west: number, south: number, size = 10) {
  return [
    [
      [west, south],
      [west + size, south],
      [west + size, south + size],
      [west, south + size],
      [west, south],
    ],
  ];
}

export function regions(...ids: string[]): WarGeoFeatureCollection {
  return {
    type: 'FeatureCollection',
    features: ids.map((id, i) => ({
      type: 'Feature',
      id,
      properties: { name: `Zone ${id.toUpperCase()}` },
      geometry: { type: 'Polygon', coordinates: square(i * 10, 0) },
    })),
  };
}

export const data = [
  { key: 'a', value: 10 },
  { key: 'b', value: 30 },
];

export async function mount(props: Partial<WarGeoMap>): Promise<WarGeoMap> {
  const map = document.createElement('war-geo-map');
  Object.assign(map, props);
  document.body.append(map);
  await map.updateComplete;
  return map;
}

export const find = <T extends Element = SVGElement>(
  map: WarGeoMap,
  selector: string,
) => map.shadowRoot!.querySelector<T>(selector)!;

export const findAll = (map: WarGeoMap, selector: string) => [
  ...map.shadowRoot!.querySelectorAll<HTMLElement>(selector),
];

export const press = (node: Element, key: string) =>
  node.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
  );
