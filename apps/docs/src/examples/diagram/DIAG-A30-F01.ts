import { diagramJsonSync } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F01',
  title: 'Minimal diagram',
  description: 'A declarative model with two nodes and one edge.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramJsonSync(JSON.stringify({ nodes: [{ id: 'a', x: 40, y: 40 }, { id: 'b', x: 240, y: 40 }], edges: [{ from: 'a', to: 'b' }] })));
  },
});
