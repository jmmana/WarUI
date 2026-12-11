import { diagramFocusOrder } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F02',
  title: 'Sequential focus order',
  description: 'diagramFocusOrder() supports document, spatial and topological order.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['document', 'spatial', 'topological'] as const).map((o) => diagramFocusOrder([{ id: 'b', text: 'Beta', x: 200, y: 0, width: 10, height: 10 }, { id: 'a', text: 'Alpha', x: 0, y: 5, width: 10, height: 10 }, { id: 'c', text: 'Gamma', x: 0, y: 100, width: 10, height: 10, ports: [{ id: 'p1', name: 'in', type: 'number', direction: 'in' as const }, { id: 'p2', name: 'out', direction: 'out' as const }] }], [{ id: 'e1', from: 'a', to: 'b', label: 'yes' }, { id: 'e2', from: 'b', to: 'c' }, { id: 'e3', from: 'a', to: 'c' }], o)));
  },
});
