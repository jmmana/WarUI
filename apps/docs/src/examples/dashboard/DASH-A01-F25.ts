import { createLayoutEngine } from '@warlockcode/warui-core';
import { dashboardExample, dense, geometryMap, lines, miniGeometry, sel, statusLine } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A01-F25',
  title: 'Batched transactions and single-pass resolution',
  description: 'batch applies several operations atomically: either all take effect or the engine is restored.',
  expectedBehavior: 'Operations run in order. If one throws (for example an unknown id) the layout is restored. Rejected moves are listed by index without aborting. columnsChange listeners fire once, after the commit.',
  controls: [sel('scenario', 'Scenario', ['valid batch', 'batch with unknown id', 'block mode rejection'])],
  api: [{ kind: 'Method', name: 'batch', type: '(operations) => { layout, rejected }', description: 'Atomic transaction.' }],
  code: `const { layout, rejected } = engine.batch([
  { type: 'move', id: 'A', x: 8, y: 0 },
  { type: 'resize', id: 'B', w: 2, h: 2 },
  { type: 'setColumns', columns: 6 },
]);`,
  render(target, v, doc) {
    const engine = createLayoutEngine({ columns: 12, collisionMode: v.scenario === 'block mode rejection' ? 'block' : 'push', layout: dense });
    const fired: string[] = [];
    engine.on('columnsChange', (c) => fired.push(`${c.from} -> ${c.to}`));
    const ops =
      v.scenario === 'batch with unknown id'
        ? ([{ type: 'move', id: 'A', x: 8, y: 0 }, { type: 'remove', id: 'ZZ' }] as const)
        : v.scenario === 'block mode rejection'
          ? ([{ type: 'move', id: 'A', x: 4, y: 0 }, { type: 'resize', id: 'B', w: 2, h: 1 }] as const)
          : ([{ type: 'move', id: 'A', x: 8, y: 0 }, { type: 'resize', id: 'B', w: 2, h: 2 }, { type: 'setColumns', columns: 6 }] as const);
    try {
      const r = engine.batch(ops);
      target.append(
        geometryMap(doc, miniGeometry(), r.layout, 'After batch'),
        lines(doc, 'Result', [`rejected: ${r.rejected.map((e) => `#${e.index}`).join(', ') || 'none'}`, `columnsChange events: ${fired.join(', ') || 'none'}`]),
      );
    } catch (error) {
      target.append(statusLine(doc, `Rolled back: ${(error as Error).message}`), geometryMap(doc, miniGeometry(), engine.getLayout(), 'Unchanged layout'));
    }
  },
});
