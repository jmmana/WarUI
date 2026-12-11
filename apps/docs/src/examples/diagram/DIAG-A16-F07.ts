import { DiagramTypeRegistry } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A16-F07',
  title: 'State machine',
  description: 'Final states cannot have outgoing transitions.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(new DiagramTypeRegistry().validate({ type: 'state', nodes: [{ id: 'f', shape: 'final', text: 'F' }, { id: 's', shape: 'state', text: 'S' }], edges: [{ id: 'e', from: 'f', to: 's' }] }));
  },
});
