import { diagramStyleUpdatePlan } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F15',
  title: 'Style-only updates',
  description: 'diagramStyleUpdatePlan() restyles without a layout pass.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramStyleUpdatePlan([{ id: 'a', fields: ['status'] }, { id: 'b', fields: ['status', 'cpu'] }, { id: 'c', fields: ['text'] }]));
  },
});
