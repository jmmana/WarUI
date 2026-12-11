import { DiagramTypeRegistry } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A16-F11',
  title: 'Pools and lanes',
  description: 'Sequence flows must stay within one pool.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(new DiagramTypeRegistry().validate({ type: 'bpmn', nodes: [{ id: 'a', shape: 'task', text: 'A', parentId: 'p1' }, { id: 'b', shape: 'task', text: 'B', parentId: 'p2' }], edges: [{ id: 'f', from: 'a', to: 'b' }, { id: 'm', from: 'a', to: 'b', kind: 'message' }] }));
  },
});
