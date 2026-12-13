import { DiagramTypeRegistry } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A16-F05',
  title: 'Org chart',
  description: 'Person cards with a single manager are enforced.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(new DiagramTypeRegistry().validate({ type: 'orgchart', nodes: [{ id: 'a', shape: 'person', text: 'A' }, { id: 'b', shape: 'person', text: 'B' }, { id: 'c', shape: 'person', text: 'C' }], edges: [{ id: '1', from: 'a', to: 'c' }, { id: '2', from: 'b', to: 'c' }] }));
  },
});
