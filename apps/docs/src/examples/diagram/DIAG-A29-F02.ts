import { diagramTestId } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F02',
  title: 'Prefix and resolver',
  description: 'A prefix or resolver matches the team\'s conventions.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramTestId('node', 'a1', { prefix: 'qa' }), diagramTestId('node', 'a1', { resolver: (k, i) => `${k}_${i}` })]);
  },
});
