/* An invented country for the map examples: none of it is a real place. */
import type { WarGeoFeatureCollection } from '@warlockcode/warui-core/geo/geo-types';

const NAMES = [
  'Alder',
  'Birch',
  'Cedar',
  'Dune',
  'Elm',
  'Fern',
  'Grove',
  'Heath',
  'Iris',
  'Juniper',
  'Larch',
  'Moss',
];

/** A repeatable pseudo-random number in `[-0.5, 0.5)`. */
function jitter(seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x) - 0.5;
}

/** A corner shared by up to four regions, moved off the grid. */
function corner(column: number, row: number, seed: number): [number, number] {
  const n = column * 31 + row * 17 + seed;
  return [column * 3 + jitter(n) * 1.6, row * 2.4 + jitter(n + 7) * 1.3];
}

/** The wavy border between two corners, the same seen from both sides. */
function edge(a: [number, number], b: [number, number]): [number, number][] {
  const [from, to] = a[0] + a[1] * 100 < b[0] + b[1] * 100 ? [a, b] : [b, a];
  const points = [1, 2, 3].map((i): [number, number] => {
    const n = from[0] * 13 + to[1] * 29 + i;
    return [
      from[0] + ((to[0] - from[0]) * i) / 4 + jitter(n) * 0.35,
      from[1] + ((to[1] - from[1]) * i) / 4 + jitter(n + 3) * 0.35,
    ];
  });
  return [a, ...(from === a ? points : points.reverse())];
}

/** A grid of irregular regions with shared borders. */
export function inventRegions(
  columns = 4,
  rows = 3,
  seed = 1,
  prefix = '',
): WarGeoFeatureCollection {
  return {
    type: 'FeatureCollection',
    features: Array.from({ length: columns * rows }, (_, i) => {
      const x = i % columns;
      const y = Math.floor(i / columns);
      const corners = [
        corner(x, y, seed),
        corner(x + 1, y, seed),
        corner(x + 1, y + 1, seed),
        corner(x, y + 1, seed),
      ];
      const ring = corners.flatMap((c, k) => edge(c, corners[(k + 1) % 4]!));
      const name = `${NAMES[i % NAMES.length]}${i >= NAMES.length ? ` ${i}` : ''}`;
      return {
        type: 'Feature' as const,
        id: `${prefix}${name.toLowerCase().replace(' ', '-')}`,
        properties: { name: prefix ? `${name} district` : name },
        geometry: { type: 'Polygon', coordinates: [[...ring, ring[0]!]] },
      };
    }),
  };
}

/** Sales figures for the regions; the last one has none. */
export function inventData(regions: WarGeoFeatureCollection) {
  return regions.features.slice(0, -1).map((feature, i) => ({
    key: String(feature.id),
    value: Math.round(120 + (jitter(i + 5) + 0.5) * 880),
    sector: ['Coast', 'Plains', 'Highlands'][i % 3]!,
  }));
}

/** Invented depots inside the invented country. */
export function inventPoints(count = 14) {
  return Array.from({ length: count }, (_, i) => ({
    id: `depot-${i + 1}`,
    label: `Depot ${i + 1}`,
    lon: 1 + (jitter(i * 3 + 1) + 0.5) * 10,
    lat: 0.6 + (jitter(i * 3 + 2) + 0.5) * 6,
    value: Math.round(10 + (jitter(i + 40) + 0.5) * 90),
  }));
}
