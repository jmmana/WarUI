import { diagramResyncPlan } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F11',
  title: 'Resync plan',
  description: 'diagramResyncPlan() picks delta or snapshot.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramResyncPlan(5, 5, 100), diagramResyncPlan(5, 20, 100), diagramResyncPlan(5, 500, 100)]);
  },
});
