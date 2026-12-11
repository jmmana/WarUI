import { DiagramKeymap } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A12-F22',
  title: 'Key sequences',
  description: 'A two-step sequence such as \'g l\' times out.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const k = new DiagramKeymap(); k.bind({ command: 'goLayer', key: 'g l' }); const first = k.resolve('g'); return { first, second: k.resolve('l') }; })());
  },
});
