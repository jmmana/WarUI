import { diagramDragFeedback } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F22',
  title: 'Drag feedback',
  description: 'diagramDragFeedback() gives the lifted state and drop-target highlight.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramDragFeedback(false, null), diagramDragFeedback(true, { id: 'lane', accepts: true }), diagramDragFeedback(true, { id: 'locked', accepts: false })]);
  },
});
