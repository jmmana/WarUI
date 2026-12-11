import { DiagramTypeRegistry } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A16-F13',
  title: 'Activity diagram',
  description: 'Fork and join bars are checked for balance.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(new DiagramTypeRegistry().validate({ type: 'activity', nodes: [{ id: 'f', shape: 'fork', text: 'F' }], edges: [] }));
  },
});
