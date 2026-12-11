import { diagramKeyConnectInitial, diagramKeyConnectStep } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F08',
  title: 'Connect by keyboard',
  description: 'diagramKeyConnectStep() builds an edge with C, navigation and Enter.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['c', 'ArrowRight', 'Enter'].reduce((s, k) => diagramKeyConnectStep(s, k, ['a', 'b', 'c']), diagramKeyConnectInitial('a')));
  },
});
