import { diagramThreads } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F20',
  title: 'Orphaned threads',
  description: 'Threads of a deleted element keep their last position.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramThreads.orphan(diagramThreads.add([], { element: 'n1' }, 'ana', 'Note'), 'n1', { x: 120, y: 80 }));
  },
});
