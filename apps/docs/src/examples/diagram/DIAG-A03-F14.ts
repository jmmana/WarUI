import { diagramKeyConnectInitial, diagramKeyConnectStep } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A03-F14',
  title: 'Keyboard connect mode',
  description: 'diagramKeyConnectStep() builds a connection with the keyboard only.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['c', 'Tab', 'Enter'].reduce((s, k) => diagramKeyConnectStep(s, k, ['a', 'b', 'c']), diagramKeyConnectInitial('a')));
  },
});
