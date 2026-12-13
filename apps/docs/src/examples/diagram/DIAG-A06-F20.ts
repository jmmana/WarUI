import { diagramSubtreeLayout } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A06-F20',
  title: 'Subtree layout override',
  description: 'diagramSubtreeLayout() lays a subtree out as a grid block under its root.',
  expectedBehavior: 'The readout shows how many rows the grid block uses.',
  controls: [],
  async setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const nodes = ['boss', 'vp', 's0', 's1', 's2', 's3'].map((id) => ({ id, x: 0, y: 0, width: 100, height: 40 }));
    const links = [['boss', 'vp'], ['vp', 's0'], ['vp', 's1'], ['vp', 's2'], ['vp', 's3']].map(([a, b]) => ({ id: `${a}-${b}`, source: { nodeId: a! }, target: { nodeId: b! } }));
    const pos = diagramSubtreeLayout(nodes, links, { type: 'hierarchical' }, { vp: { type: 'grid' } });
    const rows = new Set(['s0', 's1', 's2', 's3'].map((id) => pos.get(id)!.y)).size;
    out.textContent = `support block uses ${rows} rows`;
  },
});
