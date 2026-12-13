import { diagramLayoutAsync } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A06-F24',
  title: 'Worker layout with fallback',
  description: 'diagramLayoutAsync() runs a layout through a runner (a worker) and falls back to the main thread.',
  expectedBehavior: 'The readout reports the mode used; without a worker it is main.',
  controls: [],
  async setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const nodes = Array.from({ length: 200 }, (_, i) => ({ id: `n${i}`, x: 0, y: 0, width: 80, height: 30 }));
    const links = nodes.slice(1).map((nd, i) => ({ id: `e${i}`, source: { nodeId: `n${Math.floor(i / 2)}` }, target: { nodeId: nd.id } }));
    const r = await diagramLayoutAsync({ nodes, connectors: links }, undefined, 50);
    out.textContent = `${r.positions.size} nodes laid out on ${r.mode}, over budget: ${r.overBudget}`;
  },
});
