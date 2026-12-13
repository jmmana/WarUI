import { diagramWouldCreateCycle } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F10',
  title: 'Prevent cycles',
  description: 'diagramWouldCreateCycle() refuses a cycle-closing edge.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramWouldCreateCycle({ nodes: [{ id: 'a', type: 't' }, { id: 'b', type: 't' }], edges: [{ id: '1', from: 'a', to: 'b' }] }, 'b', 'a'), diagramWouldCreateCycle({ nodes: [{ id: 'a', type: 't' }, { id: 'b', type: 't' }], edges: [{ id: '1', from: 'a', to: 'b' }] }, 'a', 'b')]);
  },
});
