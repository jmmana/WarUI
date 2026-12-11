import { diagramNestedLayout } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A06-F19',
  title: 'Nested group layouts',
  description: 'diagramNestedLayout() lays out each group with its own options, fits the group, then lays out the groups.',
  expectedBehavior: 'The readout lists the fitted group sizes.',
  controls: [],
  async setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const nodes = [
      { id: 'g1', x: 0, y: 0, width: 10, height: 10 },
      { id: 'g2', x: 0, y: 0, width: 10, height: 10 },
      ...['a', 'b', 'c', 'd'].map((id, i) => ({ id, x: 0, y: 0, width: 100, height: 40, parentId: i < 3 ? 'g1' : 'g2' })),
    ];
    const r = diagramNestedLayout(nodes, [{ id: 'e', source: { nodeId: 'g1' }, target: { nodeId: 'g2' } }], { type: 'hierarchical', orientation: 'LR' }, { g1: { type: 'grid' } });
    out.textContent = [...r.sizes].map(([id, s]) => `${id}: ${Math.round(s.width)}x${Math.round(s.height)}`).join(', ');
  },
});
