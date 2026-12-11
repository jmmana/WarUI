import { diagramReducedMotionPlan } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F21',
  title: 'Reduced motion plan',
  description: 'diagramReducedMotionPlan() replaces animated behaviours.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([false, true].map((r) => diagramReducedMotionPlan(r)));
  },
});
