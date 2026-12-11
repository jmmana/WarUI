import { autoPlace, occupancy } from '@warlockcode/warui-core';
import { dashboardExample, geometryMap, lines, miniGeometry, num, sel } from '../../lib/dashboard-demo.js';

function sizes(seed: number) {
  let s = seed >>> 0;
  const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  return Array.from({ length: 12 }, (_, i) => ({ id: `T${i + 1}`, w: 2 + Math.floor(rnd() * 5), h: 1 + Math.floor(rnd() * 2) }));
}

export default dashboardExample({
  featureId: 'DASH-A01-F20',
  title: 'Dense packing (gap filling)',
  description: 'Items without coordinates are auto-placed; dense mode fills earlier holes with later items that fit.',
  expectedBehavior: 'Items are placed in input order. Dense scans (y, x) from the top-left and takes the first fit. Sequential mode never goes back. The same input always yields the same output and dense occupancy is at least as high.',
  controls: [sel('packing', 'packing', ['dense', 'none']), num('seed', 'Shuffle seed', 1, 1, 99)],
  api: [
    { kind: 'Option', name: 'packing', type: "'none' | 'dense'", description: 'Placement strategy.' },
    { kind: 'Function', name: 'autoPlace', type: '(items, columns, packing) => LayoutItem[]', description: 'Assigns x and y.' },
  ],
  code: `autoPlace(tiles, 12, 'dense');`,
  render(target, v, doc) {
    const tiles = sizes(Number(v.seed));
    const dense = autoPlace(tiles, 12, 'dense');
    const seq = autoPlace(tiles, 12, 'none');
    const chosen = v.packing === 'none' ? seq : dense;
    target.append(
      geometryMap(doc, miniGeometry(), chosen, `Packing: ${v.packing}`),
      lines(doc, 'Occupancy', [`dense ${(occupancy(dense, 12) * 100).toFixed(1)} %`, `sequential ${(occupancy(seq, 12) * 100).toFixed(1)} %`]),
    );
  },
});
