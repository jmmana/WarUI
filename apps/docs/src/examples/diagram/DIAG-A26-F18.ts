import { diagramThreads } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F18',
  title: 'Comment threads',
  description: 'diagramThreads.add() anchors a thread to an element or point.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramThreads.add([], { element: 'n1' }, 'ana', 'Is this limit right?'));
  },
});
