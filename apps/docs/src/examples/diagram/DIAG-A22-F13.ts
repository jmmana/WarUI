import { diagramFlowOffset } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F13',
  title: 'Flowing edges',
  description: 'diagramFlowOffset() animates dashes along an edge.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([0, 250, 500].map((t) => diagramFlowOffset(t, { speed: 40 })).concat([diagramFlowOffset(0, { reducedMotion: true })]));
  },
});
