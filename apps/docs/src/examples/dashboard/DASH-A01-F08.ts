import { computeGeometry, type LayoutItem } from '@warlockcode/warui-core';
import { dashboardExample, geometryMap, lines, sel } from '../../lib/dashboard-demo.js';

const presets: Record<string, string[]> = {
  equal: ['1fr', '1fr', '1fr'],
  sidebar: ['1fr', '3fr', '1fr'],
  golden: ['1.618fr', '1fr', '1fr'],
  wide: ['2fr', '1fr', '1fr'],
};
const items: LayoutItem[] = [
  { id: 'map', label: 'Map', x: 0, y: 0, w: 1, h: 3 },
  { id: 's1', label: 'Stat 1', x: 1, y: 0, w: 1, h: 1 },
  { id: 's2', label: 'Stat 2', x: 2, y: 0, w: 1, h: 1 },
  { id: 'wide', label: 'Spans 2', x: 1, y: 1, w: 2, h: 2 },
];

export default dashboardExample({
  featureId: 'DASH-A01-F08',
  title: 'Fractional column tracks (fr units)',
  description: 'Columns can have weighted widths such as 2fr 1fr 1fr, while items still use integer track indices.',
  expectedBehavior:
    'Track width = available width x fr / sum(fr), after gutters. An item spanning several tracks sums their widths plus internal gutters. columns equals the track count and a conflicting explicit columns value logs a warning.',
  controls: [sel('preset', 'Preset', Object.keys(presets), 'wide'), { name: 'tracks', label: 'Custom tracks (comma separated, blank = preset)', type: 'text', default: '' }],
  api: [
    { kind: 'Option', name: 'columnTracks', type: "(string | number | TrackSpec)[]", description: "Track list such as ['2fr', '1fr']." },
    { kind: 'Function', name: 'parseTracks', type: '(input) => TrackSpec[]', description: 'Parses the track grammar: Nfr, Npx or a bare number (fr).' },
  ],
  code: `const g = computeGeometry({ width: 960, columnTracks: ['2fr', '1fr', '1fr'], gap: 16, rowHeight: 80 });
g.columnWidths; // [ 464, 232, 232 ] (sum + gaps = 960)`,
  render(target, v, doc) {
    const custom = String(v.tracks).split(',').map((s) => s.trim()).filter(Boolean);
    const tracks = custom.length ? custom : (presets[String(v.preset)] ?? presets.equal as string[]);
    try {
      const g = computeGeometry({ width: 960, columnTracks: tracks, gap: 16, rowHeight: 80 });
      const fitted = items.map((i) => ({ ...i, x: Math.min(i.x, g.columns - 1), w: Math.min(i.w, g.columns - Math.min(i.x, g.columns - 1)) }));
      target.append(
        geometryMap(doc, g, fitted, `Tracks ${tracks.join(' ')}`, { overlay: true }),
        lines(doc, 'Track widths', g.columnWidths.map((w, i) => `Track ${i}: ${w.toFixed(2)}px`)),
      );
    } catch (error) {
      const p = doc.createElement('p');
      p.setAttribute('role', 'alert');
      p.textContent = (error as Error).message;
      target.append(p);
    }
  },
});
