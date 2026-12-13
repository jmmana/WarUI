import { normalizeGridLayout, type LayoutItem, type OverflowStrategy } from '@warlockcode/warui-core';
import { dashboardExample, lines, sel, statusLine, toggle } from '../../lib/dashboard-demo.js';

const raw = `[
  { "id": "a", "x": -2, "y": 0, "w": 3, "h": 1 },
  { "id": "b", "x": 0, "y": 1, "w": 20, "h": 1 },
  { "id": "c", "x": 10.5, "y": 2, "w": 4, "h": 1 },
  { "id": "d", "x": 2, "y": -1, "w": 2, "h": 1 }
]`;

export default dashboardExample({
  featureId: 'DASH-A01-F06',
  title: 'Out-of-bounds normalization',
  description: 'Invalid geometry is corrected deterministically before collisions are resolved.',
  expectedBehavior:
    'Negatives clamp to 0 and fractions are floored. shift moves overflowing items left, shrink reduces w, wrap moves them to the next free row at x=0. The log lists every correction and normalization is idempotent.',
  controls: [sel('strategy', 'overflowStrategy', ['shift', 'shrink', 'wrap']), { name: 'json', label: 'Raw layout JSON', type: 'text', default: raw.replace(/\s+/g, ' ') }, toggle('log', 'Show normalization log', true)],
  api: [
    { kind: 'Function', name: 'normalizeGridLayout', type: '(layout, columns, strategy) => { layout, corrections, changed }', description: 'Pure normalization.' },
    { kind: 'Option', name: 'overflowStrategy', type: "'shift' | 'shrink' | 'wrap'", description: 'Right-edge overflow rule.' },
    { kind: 'Event', name: 'layoutNormalized', type: '{ corrections }', description: 'Fires only when a correction occurred.' },
  ],
  code: `const { layout, corrections, changed } = normalizeGridLayout(raw, 12, 'shift');
if (changed) emit('layoutNormalized', { corrections });`,
  render(target, v, doc) {
    let parsed: LayoutItem[];
    try {
      parsed = JSON.parse(String(v.json)) as LayoutItem[];
      if (!Array.isArray(parsed)) throw new Error('Expected an array');
    } catch (error) {
      target.append(statusLine(doc, `Invalid JSON: ${(error as Error).message}`));
      return;
    }
    const strategy = (['shift', 'shrink', 'wrap'] as const).find((s) => s === v.strategy) as OverflowStrategy;
    const r = normalizeGridLayout(parsed, 12, strategy);
    target.append(
      statusLine(doc, r.changed ? `layoutNormalized fired with ${r.corrections.length} corrections` : 'No corrections: layoutNormalized did not fire'),
      lines(doc, 'Normalized', r.layout.map((i) => `${i.id}: x ${i.x}, y ${i.y}, w ${i.w}, h ${i.h}`)),
    );
    if (v.log) target.append(lines(doc, 'Corrections', r.corrections.map((c) => `${c.id}.${c.field}: ${c.from} -> ${c.to} (${c.rule})`)));
  },
});
